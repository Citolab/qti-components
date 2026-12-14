import { ContextConsumer, consume, provide } from '@lit/context';
import { html, LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';

import { computedContext } from '@qti-components/base';
import {
  buildTestModel,
  closedByTimeUp,
  endItemAttempt,
  followItemSession,
  showItemSolution,
  followTiming,
  itemRefsInOrder,
  readItemFacts,
  seedItemLifecycle,
  sectionsInOrder,
  submitTestPart,
  timeLimitRules,
  timeUps
} from '@qti-components/delivery';
import { configContext } from '@qti-components/base';
import { testContext } from '@qti-components/base';
import { sessionContext } from '@qti-components/base';
import { listenPublic as listenItemPublic } from '@qti-components/elements/public-events';

import { assessOptimality, deriveComputedContext } from '../../internal/derive-computed-context';
import { itemFactsContext } from '../../internal/item-facts.context';
import { attemptsOf, itemSessionFacts } from '../../internal/item-session-facts';
import { renderedMarkup } from '../../internal/rendered-markup';
import { emptyTiming, qtiTestTiming } from '../../internal/test-timing';
import { testHostContext } from '../../internal/test-host.context';
import { dispatchPublic, listenPublic } from '../../public-events';
import { itemsInOrder } from '../../computed-tree';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiContext } from '@qti-components/base';
import type { OutcomeVariable } from '@qti-components/base';
import type { ComputedContext, ComputedItem } from '@qti-components/base';
import type { PropertyValues } from 'lit';
import type { QtiAssessmentItemRef } from '../qti-assessment-item-ref/qti-assessment-item-ref';
import type { QtiAssessmentTest } from '../qti-assessment-test/qti-assessment-test';
import type {
  ItemSession,
  ItemSessionFacts,
  TestModel,
  TimeLimitAnswers,
  TimeUp,
  TimingState
} from '@qti-components/delivery';
import type { ItemOptimality } from '../../internal/derive-computed-context';
import type { ItemFactsByRef } from '../../internal/item-facts.context';
import type { LinearNextRefusal, TestHost } from '../../internal/test-host.context';
import type { ConfigContext } from '@qti-components/base';
import type { SessionContext } from '@qti-components/base';
import type { TestContext } from '@qti-components/base';
import type { ItemContext } from '@qti-components/base';

/** A new object each time: a host that mutates the one it read must not change anyone else's. */
const newQtiContext = (): QtiContext => ({
  QTI_CONTEXT: { testIdentifier: '', candidateIdentifier: '', environmentIdentifier: 'default' }
});

/** Whether any level of the test declares `qti-time-limits`: only then is time kept (impl. guide §4.3). */
const hasTimeLimits = (model: TestModel): boolean =>
  Boolean(model.timeLimits) ||
  model.testParts.some(
    part =>
      part.timeLimits ||
      sectionsInOrder(part.sections).some(section => section.timeLimits) ||
      itemRefsInOrder(part.sections).some(item => item.timeLimits)
  );

/** How often the time left is updated; `config.timingSaveInterval` counts in these ticks. */
const TICK_MS = 1000;
/** Every how many seconds the time spent is saved when `config.timingSaveInterval` is not set. */
const DEFAULT_SAVE_INTERVAL = 10;

/** @public */
export class TestNavigation extends LitElement {
  @property({ type: String }) identifier: string | undefined = undefined;

  /**
   * @deprecated Set `itemData` on `qti-test`. This is an alias for it: reading returns the test's,
   * assigning replaces it and warns once. Removed in 11.
   *
   * Written before the navigation is inside a test, it waits and is handed over on connect.
   */
  public get initContext(): { identifier: string; [key: string]: any }[] {
    return this.#owner()?.itemData ?? this.#pendingItemData ?? [];
  }

  public set initContext(value: { identifier: string; [key: string]: any }[]) {
    if (!this.#warnedInitContext) {
      this.#warnedInitContext = true;
      console.warn(
        '[qti-components] `test-navigation.initContext` is deprecated and will be removed in 11. ' +
          'Set `itemData` on `<qti-test>` instead; it is the same array.'
      );
    }
    const owner = this.#owner();
    if (owner) owner.itemData = value;
    else {
      this.#pendingItemData = value;
      this.requestUpdate();
    }
  }

  #pendingItemData?: { identifier: string; [key: string]: any }[];
  #warnedInitContext = false;

  /**
   * @deprecated Set `qtiContext` on `qti-test`, which provides it. This is an alias for the
   * enclosing test's: reading returns it, writing replaces it, so a host that has always set the
   * shuffle seed here keeps working. Removed in the next major.
   *
   * Written before the navigation is inside a test, it waits and is handed over on connect.
   */
  public get qtiContext(): QtiContext {
    return this.#owner()?.qtiContext ?? (this.#pendingQtiContext ??= newQtiContext());
  }

  public set qtiContext(value: QtiContext) {
    if (!this.#warnedQtiContext) {
      this.#warnedQtiContext = true;
      console.warn(
        '[qti-components] `test-navigation.qtiContext` is deprecated and will be removed in the next major ' +
          'release. Set `qtiContext` on `<qti-test>` instead; it is the same value.'
      );
    }
    this.#writeQtiContext(value);
  }

  #pendingQtiContext?: QtiContext;
  #warnedQtiContext = false;

  /** The write the library itself makes. Not the deprecated setter, so it never warns about itself. */
  #writeQtiContext(value: QtiContext): void {
    const owner = this.#owner();
    if (owner) owner.qtiContext = value;
    else this.#pendingQtiContext = value;
  }

  /**
   * The `qti-test` this navigation is in, found through context so it works across shadow roots.
   * A write made before it is known waits in `#pendingQtiContext` and is handed over on arrival.
   */
  #testHost = new ContextConsumer(this, {
    context: testHostContext,
    subscribe: true,
    callback: host => {
      if (host && this.#pendingQtiContext) {
        host.qtiContext = this.#pendingQtiContext;
        this.#pendingQtiContext = undefined;
      }
      if (host && this.#pendingItemData) {
        host.itemData = this.#pendingItemData;
        this.#pendingItemData = undefined;
      }
      if (host && this.#pendingConfig) {
        host.configContext = this.#pendingConfig;
        this.#pendingConfig = undefined;
      }
      if (host) this.#registerLinearNext(host);
    }
  });

  /** The `qti-test` this navigation answers Next for in a linear part. */
  #linearNextHost?: TestHost;

  #registerLinearNext(host: TestHost): void {
    if (this.#linearNextHost && this.#linearNextHost !== host) {
      this.#linearNextHost.beforeLinearNext = null;
      this.#linearNextHost.submitTestParts = null;
      this.#linearNextHost.currentComputedContext = null;
      this.#linearNextHost.setSolutionState = null;
    }
    this.#linearNextHost = host;
    host.beforeLinearNext = this.#beforeLinearNext;
    host.submitTestParts = this.#submitTestParts;
    host.currentComputedContext = this.#currentComputedContext;
    host.setSolutionState = this.#setSolutionState;
  }

  /** `TestHost.currentComputedContext`: one function for the life of this element. */
  #currentComputedContext = (): ComputedContext | undefined => this.computedContext;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.#linearNextHost) {
      this.#linearNextHost.beforeLinearNext = this.#beforeLinearNext;
      this.#linearNextHost.submitTestParts = this.#submitTestParts;
      this.#linearNextHost.currentComputedContext = this.#currentComputedContext;
      this.#linearNextHost.setSolutionState = this.#setSolutionState;
    }
    if (this.#model && hasTimeLimits(this.#model)) this.#startTicking();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.#linearNextHost?.beforeLinearNext === this.#beforeLinearNext) this.#linearNextHost.beforeLinearNext = null;
    if (this.#linearNextHost?.submitTestParts === this.#submitTestParts) this.#linearNextHost.submitTestParts = null;
    if (this.#linearNextHost?.currentComputedContext === this.#currentComputedContext) {
      this.#linearNextHost.currentComputedContext = null;
    }
    if (this.#linearNextHost?.setSolutionState === this.#setSolutionState) this.#linearNextHost.setSolutionState = null;
    this.#stopTicking();
  }

  /**
   * While a time limit is in force: the time left is updated every second, and the time spent is
   * saved (`qc-test-state-changed`) every `config.timingSaveInterval` seconds (10 by default; 0:
   * never on the tick) and when the page is hidden. With `config.pauseWhenHidden` the time stops
   * while the page is hidden. The tick only checks and
   * repaints: the time itself is read from the clock (roadmap 1 T5), so a tick the browser delays
   * in a background tab loses nothing; the check runs again as soon as the page is visible.
   */
  #ticker: ReturnType<typeof setInterval> | null = null;
  #ticks = 0;

  #startTicking(): void {
    if (this.#ticker !== null) return;
    this.#ticks = 0;
    this.#ticker = setInterval(this.#tick, TICK_MS);
    addEventListener('pagehide', this.#save);
    document.addEventListener('visibilitychange', this.#onVisibilityChange);
  }

  #stopTicking(): void {
    if (this.#ticker === null) return;
    clearInterval(this.#ticker);
    this.#ticker = null;
    removeEventListener('pagehide', this.#save);
    document.removeEventListener('visibilitychange', this.#onVisibilityChange);
  }

  #tick = (): void => {
    this.requestUpdate();
    const every = this.#options.timingSaveInterval ?? DEFAULT_SAVE_INTERVAL;
    if (every > 0 && ++this.#ticks >= every) {
      this.#ticks = 0;
      this.#save();
    }
  };

  #save = (): void => this.#testHost.value?.saveTiming();

  #onVisibilityChange = (): void => {
    if (document.visibilityState === 'hidden') {
      // Stop the stopwatches now, not at the next render, which a hidden page may never get.
      if (this.#options.pauseWhenHidden) this.#followTiming();
      this.#save();
    } else this.requestUpdate();
  };

  /** The candidate session runs: always while the page is open, unless hidden with `pauseWhenHidden`. */
  #running(): boolean {
    return !(this.#options.pauseWhenHidden && document.visibilityState === 'hidden');
  }

  /** The `submission-mode` of the test part that holds the item-ref; undefined before the model is known. */
  #submissionModeOf(itemRefId: string | undefined): 'individual' | 'simultaneous' | undefined {
    if (!itemRefId) return undefined;
    return this.#model?.testParts.find(testPart =>
      itemRefsInOrder(testPart.sections).some(item => item.identifier === itemRefId)
    )?.submissionMode;
  }

  /**
   * Submits every test part with simultaneous submission that is not submitted yet, as a paper exam
   * is handed in (QTI 3 info model §2.8.2; decided 2026-12-01, `plans/host-api.md`): each item the
   * candidate opened gets its one attempt (`numAttempts` 1), the outcomes held for it and, when it is
   * not adaptive, `completionStatus` `completed`; every session closes (`submitTestPart`). The
   * responses were scored in the background as they changed and the results held, so nothing is
   * processed again here. The caller runs the test's outcome processing after it (`submit()`).
   * Sends `qc-test-part-submitted` per part.
   */
  #submitTestParts = (): void => {
    if (!this.#model) return;
    for (const testPart of this.#model.testParts) {
      if (testPart.submissionMode !== 'simultaneous') continue;
      const items = itemRefsInOrder(testPart.sections).map(item => item.identifier);
      this.#submitSimultaneous(testPart.identifier, items, true);
    }
    this.requestUpdate();
  };

  /**
   * Submits `itemRefIds` of one simultaneous part (`submitTestPart`): the whole part when the
   * candidate hands it in, or the items whose time ran out (QTI 3 info model §7.40). Sends
   * `qc-test-part-submitted` only for the whole part.
   */
  #submitSimultaneous(testPart: string, itemRefIds: readonly string[], wholePart: boolean): string[] {
    const host = this.#testHost.value;
    if (!host) return [];
    // A part already handed in is over: a second hand-in, or a limit on it, changes nothing.
    if (host.partSubmitted(testPart)) return [];
    const facts = this.#sessionFacts();
    const items = itemRefIds.flatMap(identifier => {
      const itemFacts = facts.get(identifier);
      return itemFacts
        ? [{ item: identifier, previous: this.#sessions.get(identifier) ?? null, facts: itemFacts }]
        : [];
    });
    const submission = submitTestPart(items);
    if (!submission) return [];
    const submitted: string[] = [];
    for (const { item, session } of submission.sessions) {
      const before = facts.get(item)!;
      this.#sessions.set(item, session);
      if (session.numAttempts === before.numAttempts) continue;
      submitted.push(item);
      // The results held since the background runs become the item's outcomes now, as QTI has
      // response processing take place when the part is complete (info model §2.8.2).
      host.updateItemVariables(item, [
        ...host.takeHeldOutcomes(item),
        { identifier: 'numAttempts', value: String(session.numAttempts) },
        ...(session.adaptive ? [] : [{ identifier: 'completionStatus', value: 'completed' }])
      ]);
    }
    // Submitted together (§7.47): expressions read these responses from now on.
    if (submitted.length > 0) host.submitItems(submitted);
    // The attempts end with the outcomes just applied: each rendered item announces its own.
    for (const item of submitted) this.#assessmentItemFor(item)?.reportAttemptEnded();
    if (wholePart) {
      host.submitPart(testPart);
      dispatchPublic(host, 'qc-test-part-submitted', { testPart, items: submitted });
    }
    return submitted;
  }

  /**
   * Enters (`show` true) or leaves the solution state of one item session through the lifecycle
   * table (`showItemSolution`): only a closed session whose `show-solution` is true enters it
   * (QTI 3 info model §2.2.1, §7.19). The state is the session's, so it holds while the candidate
   * goes to other items and back. Answers why it refused, or null.
   */
  #setSolutionState = (show: boolean, itemRefId: string): string | null => {
    this.#followSessions();
    const previous = this.#sessions.get(itemRefId);
    const facts = this.#sessionFacts().get(itemRefId);
    if (!previous || !facts) return `${itemRefId} is not an item of this test.`;
    const next = showItemSolution(previous, facts, show);
    if (!next) {
      return show
        ? `${itemRefId} is ${previous.state}: only a closed item whose show-solution is true enters the solution state.`
        : `${itemRefId} is ${previous.state}, not in the solution state.`;
    }
    this.#sessions.set(itemRefId, next);
    this.requestUpdate();
    return null;
  };

  /**
   * Next in a linear individual part leaves the item for good (implementation guide §4.1), so it
   * submits what the candidate gave (decided 2026-11-27): refused while the session control refuses
   * those responses (`rules.maySubmit`), else the attempt is ended when one is open: none ended yet,
   * or the responses changed since the last. Called by the navigation mixin while the item is still
   * rendered; the item is closed when the navigation moves past it.
   */
  #beforeLinearNext = (itemRefId: string): LinearNextRefusal | null => {
    const part = this.#model?.testParts.find(testPart =>
      itemRefsInOrder(testPart.sections).some(item => item.identifier === itemRefId)
    );
    if (part?.navigationMode !== 'linear' || part.submissionMode !== 'individual') return null;
    const session = this.#sessions.get(itemRefId);
    const rules = this.computedItemFor(itemRefId)?.rules;
    if (session?.state !== 'interacting' || !rules) return null;
    if (!rules.maySubmit) {
      return { reason: rules.maySkip ? 'validate-responses' : 'allow-skipping', itemId: itemRefId };
    }
    if (session.numAttempts === 0 || this.#changed.has(itemRefId)) {
      this.#assessmentItemFor(itemRefId)?.processResponse(true, this.#reportsValidityOnAttemptEnd);
    }
    return null;
  };

  /** The item-refs whose responses changed since their last ended attempt. */
  #changed = new Set<string>();

  #itemRefIdOf(element: EventTarget | undefined): string | undefined {
    const item = (element as HTMLElement | undefined)?.closest?.('qti-assessment-item');
    if (!item) return undefined;
    return [...(this.#testElement?.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref') ?? [])].find(
      itemRef => itemRef.assessmentItem === item
    )?.identifier;
  }

  #owner(): TestHost | null {
    return this.#testHost.value ?? null;
  }

  /** The delivery options `qti-test` provides; what this navigation reads. */
  #config = new ContextConsumer(this, { context: configContext, subscribe: true });

  get #options(): Readonly<ConfigContext> {
    return this.#config.value ?? {};
  }

  /**
   * Whether an attempt the candidate ends (End Attempt, Next in a linear individual part) reports
   * validity: yes, so a too-few message shows then (`plans/qti-decisions.md` Q-26). The deprecated
   * `reportValidityAfterScoring: false` is honoured until 11. A response change scored in the
   * background and a time-up report only with `reportValidityAfterScoring: true`, as before.
   */
  get #reportsValidityOnAttemptEnd(): boolean {
    return this.#options.reportValidityAfterScoring !== false;
  }

  /**
   * @deprecated Set the options on `qti-test` (attributes, or its `configContext`). This is an
   * alias for the enclosing test's: reading returns it, assigning merges into it, so options set
   * here now reach the interactions, which they never did before. Removed in 11.
   *
   * Written before the navigation is inside a test, it waits and is handed over on connect.
   */
  public get configContext(): Readonly<ConfigContext> {
    return this.#owner()?.configContext ?? { ...this.#pendingConfig };
  }

  public set configContext(value: Readonly<ConfigContext> | null | undefined) {
    if (!this.#warnedConfigContext) {
      this.#warnedConfigContext = true;
      console.warn(
        '[qti-components] `test-navigation.configContext` is deprecated and will be removed in 11. ' +
          'Set the delivery options on `<qti-test>` instead: as attributes, or through its `configContext`.'
      );
    }
    const owner = this.#owner();
    if (owner) owner.configContext = value;
    else this.#pendingConfig = { ...this.#pendingConfig, ...value };
  }

  #pendingConfig?: ConfigContext;
  #warnedConfigContext = false;

  @state()
  @consume({ context: testContext, subscribe: true })
  protected _testContext?: TestContext;

  @state()
  @consume({ context: sessionContext, subscribe: true })
  protected _sessionContext?: SessionContext;

  /** Read from each item's XML when `qti-test` fetches it; see `itemFactsContext`. */
  @state()
  @consume({ context: itemFactsContext, subscribe: true })
  protected _itemFacts?: ItemFactsByRef;

  @state()
  @provide({ context: computedContext })
  protected computedContext: ComputedContext;

  /**
   * @deprecated Scoring follows `submission-mode` (roadmap 1, T6). Honoured until 11; in a part
   * with simultaneous submission it adds nothing. Warns once when switched on.
   */
  @property({ type: Boolean, attribute: 'auto-score-items' }) autoScoreItems = false;

  #warnedAutoScoreItems = false;

  #testElement: QtiAssessmentTest;

  /**
   * Whether each item's last *ended attempt* reached the optimal outcome, keyed
   * by item-ref id. Written from #handleItemContextUpdated when processResponse
   * ends an attempt — never on a plain selection. Mirrors how inline feedback
   * only re-evaluates when an attempt is processed, so a freshly-picked answer
   * doesn't flip `done` until the candidate ends the attempt.
   */
  #optimality = new Map<string, ItemOptimality>();

  /**
   * Each item session's lifecycle state, by item-ref identifier, changed only through the lifecycle
   * table (`followItemSession` as the candidate moves, `endItemAttempt` when an attempt ends). It
   * lives here until `DeliveryState` holds it (roadmap 1, T3d); a session whose attempts change
   * outside an ended attempt (a restored or assigned state) is seeded again.
   */
  #sessions = new Map<string, ItemSession>();

  constructor() {
    super();
    listenPublic(this, 'qc-test-loaded', this.#handleTestConnected.bind(this));

    listenItemPublic(this, 'qc-item-response-changed', this.#handleInteractionChanged.bind(this));
    this.addEventListener('qti-item-context-updated', this.#handleItemContextUpdated.bind(this));

    listenPublic(this, 'qc-test-end-attempt', this.#handleTestEndAttempt.bind(this));
    listenPublic(this, 'qc-test-update-outcome', this.#handleTestUpdateOutcomeVariable.bind(this));
    listenPublic(this, 'qc-test-update-comment', this.#handleUpdateComment.bind(this));
  }

  /**
   * Sets the candidate's comment on an item when its session allows it (`rules.mayComment`:
   * `allow-comment`, while interacting; decided 2026-11-27, carried, not rendered).
   */
  #handleUpdateComment(event: CustomEvent<{ itemId: string; comment: string | null }>) {
    const { itemId, comment = null } = event.detail ?? ({} as { itemId?: string; comment?: string | null });
    const host = this.#testHost.value;
    if (!itemId || !host) return;
    if (comment !== null && typeof comment !== 'string') {
      console.warn(`[qti-test] Ignoring a comment for "${itemId}" that is not a string.`);
      return;
    }
    if (!this.computedItemFor(itemId)?.rules?.mayComment) {
      console.warn(
        `[qti-test] Ignoring a comment for "${itemId}": its allow-comment is false, or it is not interacting.`
      );
      return;
    }
    host.updateItemComment(itemId, comment);
  }

  /**
   * Latch whether an item reached its optimal outcome whenever it has just ended
   * an attempt. processResponse — fired by test-end-attempt, autoscore, or an
   * in-item end-attempt interaction — flags its context update with
   * `responseProcessed`; a plain selection updates the context without it, so
   * `done` can't flip until the candidate actually ends the attempt.
   */
  #handleItemContextUpdated(event: CustomEvent<{ itemContext: ItemContext; responseProcessed?: boolean }>) {
    if (!event.detail?.responseProcessed) return;
    const itemContext = event.detail.itemContext;
    if (!itemContext?.identifier) return;
    this.#optimality.set(itemContext.identifier, assessOptimality(itemContext));
    this.#changed.delete(itemContext.identifier);
    this.#endAttempt(itemContext);

    const computedItem = this.computedItemFor(itemContext.identifier);
    this.afterAttemptEnded(
      (event.composedPath()[0] as HTMLElement)?.closest<QtiAssessmentItem>('qti-assessment-item'),
      computedItem,
      this.#doneAfterAttempt(itemContext, computedItem)
    );
  }

  /**
   * Moves the item's session on for its ended attempt. With `auto-score-items` every change is
   * scored as an attempt, so the count is not the candidate's: it is taken, and the state stays.
   */
  #endAttempt(itemContext: ItemContext): void {
    const facts = this.#sessionFacts().get(itemContext.identifier);
    if (!facts) return;
    const ended: ItemSessionFacts = { ...facts, ...attemptsOf(itemContext) };
    const previous = this.#sessions.get(itemContext.identifier);
    this.#sessions.set(
      itemContext.identifier,
      this.autoScoreItems
        ? {
            state: previous?.state ?? followItemSession(undefined, ended).state,
            numAttempts: ended.numAttempts,
            adaptive: ended.adaptive
          }
        : endItemAttempt(previous, ended)
    );
  }

  /**
   * Whether the item session is over after the attempt that just ended: its new state, or, before
   * the test model is known, the state an item on screen with these attempts is in.
   */
  #doneAfterAttempt(itemContext: ItemContext, computedItem: ComputedItem | undefined): boolean {
    const state =
      this.#sessions.get(itemContext.identifier)?.state ??
      (computedItem?.sessionControl
        ? seedItemLifecycle({
            sessionControl: computedItem.sessionControl,
            adaptive: computedItem.adaptive ?? false,
            ...attemptsOf(itemContext),
            presented: true,
            passed: false
          })
        : 'interacting');
    return state === 'closed' || state === 'review' || state === 'solution';
  }

  /** The facts of every item session now: the model, the item facts, the contexts and the items on screen. */
  #sessionFacts(): Map<string, ItemSessionFacts> {
    if (!this.#model) return new Map();
    const presented = new Set(
      [...(this.#testElement?.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref') ?? [])]
        .filter(itemRef => itemRef.assessmentItem)
        .map(itemRef => itemRef.identifier)
    );
    return itemSessionFacts(this.#model, this.#itemFacts(), this._testContext?.items, {
      current: this._sessionContext?.navItemRefId,
      presented,
      timeUp: this.#timedUp
    });
  }

  /**
   * The item facts `qti-test` read from each fetched item, and, for an item rendered without them
   * (handed to its ref directly), the facts read from the rendered item.
   */
  #itemFacts(): ItemFactsByRef | undefined {
    const missing = [
      ...(this.#testElement?.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref') ?? [])
    ].filter(
      itemRef =>
        itemRef.assessmentItem?.localName === 'qti-assessment-item' && !this._itemFacts?.has(itemRef.identifier)
    );
    if (!missing.length) return this._itemFacts;
    const facts = new Map(this._itemFacts ?? []);
    for (const itemRef of missing) facts.set(itemRef.identifier, readItemFacts(renderedMarkup(itemRef.assessmentItem)));
    return facts;
  }

  /** Moves every item session on for where the candidate is now. */
  #followSessions(): void {
    for (const [identifier, facts] of this.#sessionFacts()) {
      this.#sessions.set(identifier, followItemSession(this.#sessions.get(identifier), facts));
    }
  }

  /**
   * Extension point for presentation packages reacting to an ended attempt. `done` is the item
   * session's after this attempt (closed: its attempts used, whatever the score), settled here
   * because the computed context only catches up on the next update.
   */
  protected afterAttemptEnded(
    _assessmentItem: QtiAssessmentItem | undefined,
    _computedItem: ComputedItem | undefined,
    _done: boolean
  ): void {}

  /** The computed-context entry for an item, from the session-control cascade. */
  protected computedItemFor(identifier: string): ComputedItem | undefined {
    return this.computedContext?.testParts.flatMap(itemsInOrder).find(i => i.instance === identifier);
  }

  /** The assessment item for an item-ref id, if it has been rendered. */
  #assessmentItemFor(identifier: string | undefined): QtiAssessmentItem | undefined {
    if (!identifier) return undefined;
    const itemRef = this.#testElement?.querySelector<QtiAssessmentItemRef>(
      `qti-assessment-item-ref[identifier="${CSS.escape(identifier)}"]`
    );
    return itemRef?.assessmentItem ?? undefined;
  }

  /** `computedContext.itemElement`: one function for the life of this element, carried along by every update. */
  #itemElement = (identifier: string): HTMLElement | null => this.#assessmentItemFor(identifier) ?? null;

  /** The currently active assessment item, exposed for optional presentation extensions. */
  protected get activeAssessmentItem(): QtiAssessmentItem | undefined {
    if (!this.#testElement || !this._sessionContext?.navItemRefId) return undefined;
    return this.#testElement.querySelector<QtiAssessmentItemRef>(
      `qti-assessment-item-ref[identifier="${this._sessionContext.navItemRefId}"]`
    )?.assessmentItem;
  }

  /**
   * Ends an attempt: the item named by `detail.itemId` (a `test-end-attempt` stamped into an item, or
   * given an `item`), or else the item on screen.
   */
  #handleTestEndAttempt(event: CustomEvent<{ itemId?: string } | undefined>) {
    const itemId = event.detail?.itemId;
    const itemRefId = itemId ?? this._sessionContext?.navItemRefId ?? undefined;
    if (itemRefId && this.#timedUp.has(itemRefId)) {
      // Its time is up: a response given now is not accepted (QTI 3 info model §7.40).
      console.warn(`qc-test-end-attempt refused: the time of ${itemRefId} is up.`);
      return;
    }
    const qtiAssessmentItemEl = itemId ? this.#assessmentItemFor(itemId) : this.activeAssessmentItem;
    if (!qtiAssessmentItemEl) return;
    if (this.#submissionModeOf(itemRefId) === 'simultaneous') {
      console.warn(
        `[qti-test] Ignoring an end attempt for "${itemRefId}": its test part has simultaneous submission, so its attempt ends when the part is submitted.`
      );
      return;
    }
    qtiAssessmentItemEl.processResponse(true, this.#reportsValidityOnAttemptEnd);
  }

  /** The deprecated `qc-test-update-outcome`: `qc-test-set-outcomes` with one outcome. Warns once. */
  #handleTestUpdateOutcomeVariable(event: CustomEvent) {
    if (!this.#warnedUpdateOutcome) {
      this.#warnedUpdateOutcome = true;
      console.warn(
        '[qti-components] The `qc-test-update-outcome` request is deprecated and will be removed in 11. ' +
          'Send `qc-test-set-outcomes` with `{ outcomes: [{ identifier, value }], itemId }` instead.'
      );
    }
    const { assessmentItemRefId, outcomeVariableId, value } = event.detail ?? {};
    if (!assessmentItemRefId || !outcomeVariableId) return;
    // 9.x sent numbers (the scoring buttons did); an outcome value is a string.
    const outcome = { identifier: outcomeVariableId, value: typeof value === 'number' ? String(value) : value };
    this.#owner()?.setOutcomes([outcome], assessmentItemRefId);
  }

  #warnedUpdateOutcome = false;

  #handleInteractionChanged(_event: CustomEvent) {
    const itemRefId = this.#itemRefIdOf(_event.composedPath()[0]);
    if (itemRefId) this.#changed.add(itemRefId);
    // A part with simultaneous submission is a paper exam (decided 2026-12-01): every change is
    // scored in the background, without ending the attempt, and the results are held in the state
    // until the part is submitted (Q-3), so a saved state always has them. `auto-score-items` adds
    // nothing there. An item whose `SCORE` is `external-scored` is left alone, as
    // `auto-score-items` left it: a run would reset the score a scorer gave.
    if (this.#submissionModeOf(itemRefId) === 'simultaneous') {
      const computedItem = this.computedItemFor(itemRefId!);
      if (computedItem?.rules?.done || computedItem?.externalScored) return;
      this.#holdScore(itemRefId!, this.#assessmentItemFor(itemRefId));
      return;
    }
    // Its time is up: a change is not scored (QTI 3 info model §7.40).
    if (this.autoScoreItems && !(itemRefId && this.#timedUp.has(itemRefId))) {
      const assessmentItem = (_event.composedPath()[0] as HTMLElement).closest<QtiAssessmentItem>(
        'qti-assessment-item'
      );
      // Autoscoring resolves the item from the event's own path, so a change
      // raised outside an assessment item has nothing to score.
      if (!assessmentItem) return;
      const scoreOutcomeIdentifier = assessmentItem.variables.find(v => v.identifier === 'SCORE') as OutcomeVariable;
      if (
        scoreOutcomeIdentifier &&
        scoreOutcomeIdentifier.externalScored === null &&
        assessmentItem.adaptive === 'false'
      ) {
        const reportValidityAfterScoring = this.#options.reportValidityAfterScoring === true ? true : false;
        assessmentItem.processResponse(true, reportValidityAfterScoring);
      }
    }
  }

  override render() {
    return html`<slot></slot>`;
  }

  /* PK: on test connected we can build the computed context */
  #handleTestConnected(event: CustomEvent) {
    this.#testElement = event.detail as QtiAssessmentTest;
    // A fresh test invalidates the per-test optimality latches and item sessions.
    this.#optimality.clear();
    this.#sessions.clear();
    this.#changed.clear();
    this.#timedUp.clear();
    this.#timeUpsSent.clear();
    this.#pendingTimeUp = null;
    // Set the testIdentifier in qtiContext if not already set
    if (!this.qtiContext.QTI_CONTEXT?.testIdentifier) {
      const currentContext = this.qtiContext.QTI_CONTEXT || {
        testIdentifier: '',
        candidateIdentifier: 'not set',
        environmentIdentifier: 'default'
      };
      this.#writeQtiContext({
        QTI_CONTEXT: {
          ...currentContext,
          testIdentifier: this.#testElement.identifier,
          environmentIdentifier: currentContext.environmentIdentifier || 'default'
        }
      });
    }

    // Process qti-context-declaration elements to get default values
    const contextDeclarations = this.#testElement.querySelectorAll('qti-context-declaration[identifier="QTI_CONTEXT"]');

    contextDeclarations.forEach(declaration => {
      const defaultValues = this.#extractDefaultValues(declaration);
      if (Object.keys(defaultValues).length > 0) {
        // Merge default values with current context, but don't override existing runtime values
        this.#writeQtiContext({
          QTI_CONTEXT: {
            ...defaultValues, // Default values first
            ...this.qtiContext.QTI_CONTEXT // Runtime values override defaults
          }
        });
      }
    });

    // The structure and the session-control cascade come from the test's markup, not from upgraded
    // properties, so they do not depend on registration or render timing.
    this.#model = buildTestModel(renderedMarkup(this.#testElement));
    this.#stopTicking();
    const host = this.#testHost.value;
    if (hasTimeLimits(this.#model)) {
      // A restored state brought its timing; a first start begins with none spent.
      if (host && !host.timing) host.updateTiming(emptyTiming());
      this.#startTicking();
    } else {
      host?.updateTiming(null);
    }
    this.computedContext = this.#derive();
  }

  /** The test's structure and resolved session control, read from its markup when it is connected. */
  #model?: TestModel;

  /** `computedContext`, derived anew from its inputs (`deriveComputedContext`), never from the previous one. */
  #derive(): ComputedContext {
    this.#seedOptimality();
    this.#followSessions();
    const timeLimits = this.#followTiming();
    return deriveComputedContext({
      model: this.#model,
      itemFacts: this.#itemFacts(),
      testContext: this._testContext,
      sessionContext: this._sessionContext,
      infoItemCategory: this.#options.infoItemCategory,
      itemData: this.initContext,
      partSubmitted: testPartIdentifier => this.#testHost.value?.partSubmitted(testPartIdentifier) ?? false,
      optimality: this.#optimality,
      lifecycle: new Map([...this.#sessions].map(([identifier, session]) => [identifier, session.state])),
      itemElement: this.#itemElement,
      timeLimits
    });
  }

  /**
   * The test's timing after following the candidate, at the clock's time now: the test, the
   * current item's part and sections run, and each item's duration while it is interacting
   * (`followTiming`). Written back to the test for its state when a stopwatch started or stopped.
   * Returns the time limits against it (`timeLimitRules`), or nothing for a test without limits.
   */
  #followTiming(): TimeLimitAnswers | undefined {
    const host = this.#testHost.value;
    const model = this.#model;
    if (!host?.timing || !model) return undefined;
    const now = host.clock.now();
    const order = model.testParts.flatMap(part => itemRefsInOrder(part.sections).map(item => item.identifier));
    const record: TimingState = {
      current: this._sessionContext?.navItemRefId ?? null,
      timing: { test: host.timing.test, testParts: host.timing.testParts, sections: host.timing.sections },
      items: Object.fromEntries(
        order.map(id => [
          id,
          {
            // The model names a with-replacement clone by its instance, so the instance is its item-ref here.
            itemRefIdentifier: id,
            lifecycle: this.#sessions.get(id)?.state ?? 'initial',
            duration: host.timing!.items[id] ?? { spent: 0, since: null }
          }
        ])
      )
    };
    const followed = followTiming(record, model, { now, running: this.#running() });
    const timing = qtiTestTiming(followed);
    if (JSON.stringify(timing) !== JSON.stringify(host.timing)) host.updateTiming(timing);
    const answers = timeLimitRules(model, { ...followed, order }, now);
    this.#noteTimeUp(closedByTimeUp(model, { order, items: followed.items }, answers), timeUps(model, answers));
    return answers;
  }

  /** The item-refs whose time is up: their sessions are closed (`ItemSessionFacts.timeUp`) and never open again. */
  #timedUp = new Set<string>();
  /** The levels `qc-test-time-up` was sent for while this page lives, as `scope:identifier`. */
  #timeUpsSent = new Set<string>();
  /** A time-up found by the last derive, acted on once the update is through (`#applyTimeUp`). */
  #pendingTimeUp: { closed: string[]; timeUps: TimeUp[] } | null = null;

  #noteTimeUp(closed: string[], ups: TimeUp[]): void {
    const newlyClosed = closed.filter(id => !this.#timedUp.has(id));
    const unsent = ups.filter(up => !this.#timeUpsSent.has(`${up.scope}:${up.identifier}`));
    if (newlyClosed.length || unsent.length) this.#pendingTimeUp = { closed: newlyClosed, timeUps: unsent };
  }

  /**
   * Ends what a time-up ends (QTI 3 info model §7.40, §2.2.2.2 "running out of time"), after the update
   * that found it: the attempt of an item on screen in an individual part is scored as it stands (as
   * Next does in a linear part: when none was scored yet or the responses changed since), then every
   * session under the level closes (the next derive follows `#timedUp`), and `qc-test-time-up` is sent
   * once per level. A stored state whose time was up scores nothing again: its attempt was counted.
   */
  #applyTimeUp(): void {
    const pending = this.#pendingTimeUp;
    if (!pending) return;
    this.#pendingTimeUp = null;
    const toScore = pending.closed.filter(id => this.#scoresAtTimeUp(id));
    this.#submitTimedUpSimultaneous(pending.closed, pending.timeUps);
    for (const id of pending.closed) this.#timedUp.add(id);
    const reportValidityAfterScoring = this.#options.reportValidityAfterScoring === true;
    for (const id of toScore) this.#assessmentItemFor(id)?.processResponse(true, reportValidityAfterScoring);
    for (const up of pending.timeUps) {
      this.#timeUpsSent.add(`${up.scope}:${up.identifier}`);
      dispatchPublic(this, 'qc-test-time-up', up);
    }
    if (pending.closed.length) this.requestUpdate();
  }

  /**
   * In a part with simultaneous submission the responses were scored as they changed, so time-up
   * scores nothing: the items whose time ran out are submitted, each opened one with its one attempt
   * counted, before their sessions close (`submitTestPart` leaves a closed session as it is). A
   * limit on the test or the part submits the part (`qc-test-part-submitted`); one on a section or
   * an item submits only its items, and the rest of the part goes on. The test's outcome processing
   * runs after it, as after every submission (info model §2.9: "each time the candidate submits").
   */
  #submitTimedUpSimultaneous(closed: readonly string[], ups: readonly TimeUp[]): void {
    // A limit on the test or a part hands the part in even when no session closed (nothing was opened).
    const wholeLevel = ups.some(up => up.scope === 'test' || up.scope === 'testPart');
    if (!this.#model || (closed.length === 0 && !wholeLevel)) return;
    const ending = new Set(closed);
    let submitted = 0;
    let handedIn = false;
    for (const testPart of this.#model.testParts) {
      if (testPart.submissionMode !== 'simultaneous') continue;
      const wholePart = ups.some(
        up => up.scope === 'test' || (up.scope === 'testPart' && up.identifier === testPart.identifier)
      );
      // A limit on the part hands it in: every item under it, the ones never opened too.
      const items = itemRefsInOrder(testPart.sections)
        .map(item => item.identifier)
        .filter(id => wholePart || ending.has(id));
      if (items.length === 0 && !wholePart) continue;
      const alreadyHanded = this.#testHost.value?.partSubmitted(testPart.identifier) ?? true;
      submitted += this.#submitSimultaneous(testPart.identifier, items, wholePart).length;
      handedIn ||= wholePart && !alreadyHanded;
    }
    if (submitted > 0 || handedIn) this.#testHost.value?.outcomeProcessing();
  }

  /** Whether the attempt of an item whose time ran out is scored: on screen, interacting, in an individual part, not scored as it stands. */
  #scoresAtTimeUp(itemRefId: string): boolean {
    const part = this.#model?.testParts.find(testPart =>
      itemRefsInOrder(testPart.sections).some(item => item.identifier === itemRefId)
    );
    const session = this.#sessions.get(itemRefId);
    return (
      part?.submissionMode === 'individual' &&
      session?.state === 'interacting' &&
      Boolean(this.#assessmentItemFor(itemRefId)) &&
      (session.numAttempts === 0 || this.#changed.has(itemRefId))
    );
  }

  /**
   * On a restored session no attempt is ended this run, so the latch is seeded once from the
   * persisted context, which still holds the submitted response. A later change of the answer
   * leaves the seeded value alone.
   */
  #seedOptimality(): void {
    for (const itemContext of this._testContext?.items ?? []) {
      if (!itemContext.identifier || this.#optimality.has(itemContext.identifier)) continue;
      const numAttempts = Number(itemContext.variables?.find(v => v.identifier === 'numAttempts')?.value) || 0;
      if (numAttempts > 0) this.#optimality.set(itemContext.identifier, assessOptimality(itemContext));
    }
  }

  /**
   * Extract default values from a qti-context-declaration element
   */
  #extractDefaultValues(declaration: Element): Record<string, any> {
    const defaultValues: Record<string, any> = {};

    const defaultValueElement = declaration.querySelector('qti-default-value');
    if (!defaultValueElement) {
      return defaultValues;
    }

    const valueElements = defaultValueElement.querySelectorAll('qti-value[field-identifier]');
    valueElements.forEach(valueElement => {
      const fieldIdentifier = valueElement.getAttribute('field-identifier');
      const baseType = valueElement.getAttribute('base-type') || 'string';
      const textContent = valueElement.textContent?.trim() || '';

      if (fieldIdentifier) {
        // Convert value based on base-type
        let value: any = textContent;
        switch (baseType) {
          case 'integer':
            value = parseInt(textContent, 10);
            break;
          case 'float':
          case 'duration':
            value = parseFloat(textContent);
            break;
          case 'boolean':
            value = textContent.toLowerCase() === 'true';
            break;
          case 'string':
          default:
            value = textContent;
            break;
        }

        defaultValues[fieldIdentifier] = value;
      }
    });

    return defaultValues;
  }

  /* On every change of the candidate's state, the context is derived again. */
  protected override willUpdate(_changedProperties: PropertyValues): void {
    if (_changedProperties.has('autoScoreItems') && this.autoScoreItems && !this.#warnedAutoScoreItems) {
      this.#warnedAutoScoreItems = true;
      console.warn(
        '[qti-components] `auto-score-items` on `<test-navigation>` is deprecated and will be removed in 11. ' +
          "Scoring follows each test part's `submission-mode`; in a part with simultaneous submission it adds nothing."
      );
    }
    if (!this.#model) return;
    this.computedContext = this.#derive();
    this.dispatchEvent(
      new CustomEvent('qti-computed-context-updated', {
        detail: this.computedContext,
        bubbles: true
      })
    );
  }

  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#applyTimeUp();
    this.#lockUsedItems();
    this.#scoreOnFirstPresentation();
  }

  /** The rendered items already scored on arrival, so each is scored once per rendering. */
  #scoredOnArrival = new WeakSet<QtiAssessmentItem>();

  /**
   * In a part with simultaneous submission, scores every item once in the background when it is
   * first shown (decided 2026-12-03). An item the candidate opens and leaves blank gets the outcomes
   * its response processing gives no answer, as it would on paper, not only their defaults; a
   * restored item is scored again from its restored responses, which gives the same scores. Skipped,
   * like every background score, for a closed item and one whose `SCORE` is `external-scored`.
   */
  #scoreOnFirstPresentation(): void {
    if (!this.#testElement || !this.computedContext) return;
    for (const itemRef of this.#testElement.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref')) {
      const element = itemRef.assessmentItem;
      if (!element || this.#scoredOnArrival.has(element)) continue;
      if (this.#submissionModeOf(itemRef.identifier) !== 'simultaneous') continue;
      const computedItem = this.computedItemFor(itemRef.identifier);
      if (!computedItem || computedItem.rules?.done || computedItem.externalScored) continue;
      if (this.#holdScore(itemRef.identifier, element)) this.#scoredOnArrival.add(element);
    }
  }

  /** Scores the item in the background and holds the outcomes until its part is submitted; false without response processing. */
  #holdScore(itemRefId: string, element: QtiAssessmentItem | null | undefined): boolean {
    const outcomes = element?.scoreResponse();
    if (!outcomes) return false;
    this.#testHost.value?.holdOutcomes(itemRefId, outcomes);
    return true;
  }

  /** The items this navigation disabled because their attempts are used, so it releases only those. */
  #lockedItems = new WeakSet<QtiAssessmentItem>();

  /**
   * Disables every rendered item whose session is over (`rules.done`: closed, its attempts used or
   * a completed adaptive item), so the candidate cannot change the answer once the last attempt is
   * ended (QTI info model §2.2.1). Runs after every update: an item rendered later (another item, a
   * section on screen, a restored state) is locked as it arrives, and one whose attempts are back to
   * zero (a new state) is released. In a part with simultaneous submission every session closes
   * when the part is submitted, so its items lock then.
   *
   * Only `disabled = true` is ever set here, and only on an item that was not disabled already; a
   * host or view that disables or makes an item read-only itself keeps it so.
   */
  #lockUsedItems(): void {
    if (!this.#testElement || !this.computedContext) return;
    const items = new Map(
      this.computedContext.testParts.flatMap(part =>
        itemsInOrder(part).map(
          item => [item.instance, { item, simultaneous: part.submissionMode === 'simultaneous' }] as const
        )
      )
    );
    for (const itemRef of this.#testElement.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref')) {
      const element = itemRef.assessmentItem;
      if (!element) continue;
      const entry = items.get(itemRef.identifier);
      // A simultaneous part ends attempts only when it is submitted, so its end-attempt
      // interactions are off (decided 2026-12-01).
      if (entry?.simultaneous) this.#disableEndAttemptInteractions(element);
      // The session is over (closed, or in review or solution). With `auto-score-items` every change
      // is scored as an attempt, so the count is not the candidate's and locks nothing; in a
      // simultaneous part it is built in and never counts, so the session decides. A session whose
      // time is up is over in any part, also a simultaneous one (QTI 3 info model §7.40).
      const used =
        this.#timedUp.has(itemRef.identifier) ||
        ((entry?.simultaneous || !this.autoScoreItems) && entry?.item.rules?.done === true);
      if (used && !element.disabled) {
        element.disabled = true;
        this.#lockedItems.add(element);
      } else if (!used && this.#lockedItems.has(element)) {
        this.#lockedItems.delete(element);
        element.disabled = false;
      }
    }
  }

  #disableEndAttemptInteractions(element: QtiAssessmentItem): void {
    for (const interaction of element.querySelectorAll<HTMLElement & { disabled: boolean }>(
      'qti-end-attempt-interaction'
    )) {
      if (!interaction.disabled) interaction.disabled = true;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-navigation': TestNavigation;
  }
}
