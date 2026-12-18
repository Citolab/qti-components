import { ContextProvider, provide } from '@lit/context';
import { html, LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';

import { computedItemContext, DeliveryOptionsMixin } from '@qti-components/base/internal';
import { qtiContext } from '@qti-components/base';

import { ItemViewMixin } from '../../mixins/item-view.mixin';
import { itemHostContext } from '../../internal/item-host.context';
import { listenQtiItemEvent } from '../../public-events';

import type { PropertyValues } from 'lit';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { OutcomeVariable, QtiContext, QtiItemState } from '@qti-components/base';
import type { ItemContext } from '@qti-components/base';
import type { VariableDeclaration, VariableValue } from '@qti-components/base';
import type { ComputedItemContext } from '@qti-components/base';

/**
 * `<qti-item>` delivers one `qti-assessment-item` on its own, with the shape of `<qti-test>` one
 * level down: set `src` (or `xml`), place an `<item-container>` inside where the item shows, and
 * talk to `<qti-item>`: `state` and `qc-item-state-changed` to save and resume, `endAttempt()`,
 * `setOutcomes()`, `view`, the delivery options. Every item event reaches it.
 *
 * ```html
 * <qti-item src="./path/to/item.xml">
 *   <item-container class="m-4 bg-white"></item-container>
 * </qti-item>
 * ```
 *
 * `view` selects the audience the item is presented to, which is what reveals `view`-tagged
 * content such as a scorer's `qti-rubric-block` — see `ItemViewMixin`.
 *
 * Delivery options are attributes (`plans/host-api.md` → Delivery options); `configContext` is a
 * view over them.
 *
 * @customElement qti-item
 * @attr src - URL of the item XML. Changing it loads another item.
 * @attr disabled - Locks the item: no input, no focus.
 * @attr readonly - Shows the answers, takes no input.
 * @attr view - Who looks at the item (`candidate`, `scorer`, …); shows the matching `[view]` content.
 * @attr validation-display-mode - Delivery option: where a validity message shows, `inline` (default), `native`, `both` or `none`.
 * @attr disable-at-max-choices - Delivery option: disable the remaining choices once `max-choices` is reached.
 * @attr allow-reorder - Delivery option: `true` or `false`, let a placed chip be moved to another position (unset: per interaction).
 * @attr inline-choice-prompt - Delivery option: the empty option's label in an inline choice (default `select`).
 * @attr inline-choice-autosize - Delivery option: `true` (default) or `false`, size an inline choice to its widest option.
 * @attr pci-sandbox - Delivery option: the `sandbox` attribute of every portable custom interaction's iframe.
 * @attr pci-allow - Delivery option: the `allow` attribute (permissions policy) of every portable custom interaction's iframe.
 * @fires qc-item-transform - The item XML loaded and is not rendered yet. Change it through `detail.transformer`; `detail.waitUntil(promise)` holds the rendering for work that takes time. Add the listener before you set `src` or `xml`.
 * @fires qc-item-loaded - The item is parsed and its declarations are known (`{ identifier }`).
 * @fires qc-item-load-failed - The XML could not be loaded or parsed, or a transform failed: nothing renders (`{ src, message }`).
 * @fires qc-item-rendered - The item is in the page; decorate it here.
 * @fires qc-item-state-changed - The item's persistable state changed (`QtiItemState`); the one event to save on.
 * @fires qc-item-response-changed - The candidate changed an answer.
 * @fires qc-item-outcomes-changed - Response processing applied outcomes, with their final values.
 * @fires qc-item-feedback-show - Feedback is about to show. Cancelable: `preventDefault()` keeps it hidden so you can show `detail.element`'s content yourself. `detail` is `{ kind, identifier, outcomeIdentifier, element, item }`.
 * @fires qc-item-feedback-hidden - Feedback that was shown is hidden again: its condition turned false, or the candidate closed the modal. Not sent for feedback you took over. `detail` as for `qc-item-feedback-show`.
 * @fires qc-item-rubric-place - Instructions (a rubric block with the class `qti-rubric-discretionary-placement`) are about to be placed above the question. Cancelable: `preventDefault()` keeps the block where it is. `detail` is `{ className, element }`.
 * @fires qc-item-stimulus-place - A stimulus (`qti-assessment-stimulus-ref`) is about to be loaded into the item, once per reference. Cancelable: `preventDefault()` and place the text yourself.
 * @fires qc-item-attempt-ended - A counted attempt ended and its outcomes are final (`{ item, numAttempts, completionStatus }`).
 */

/** @public */
export class QtiItem extends ItemViewMixin(DeliveryOptionsMixin(LitElement)) {
  /**
   * What the item plugins read. Internal: hosts read `state` and the item events.
   * @internal
   */
  @state()
  @provide({ context: computedItemContext })
  public computedContext: ComputedItemContext;

  /** The rendered item; `item` hands it out. For subclasses (the corrections). */
  protected assessmentItem?: QtiAssessmentItem;

  /**
   * Provided so that descendants (e.g. `<item-container>`) can read the QTI runtime
   * context for standalone item delivery, including the optional shuffle `seed`.
   */
  @state()
  @provide({ context: qtiContext })
  public qtiContext: QtiContext = {
    QTI_CONTEXT: {
      testIdentifier: '',
      candidateIdentifier: '',
      environmentIdentifier: 'default'
    }
  };

  #src: string | null = null;
  #xml: string | null = null;

  /** URL of the `assessmentItem` XML. Changing it loads another item into the `item-container` inside. */
  @property({ type: String, reflect: true })
  public get src(): string | null {
    return this.#src;
  }
  public set src(value: string | null) {
    const old = this.#src;
    this.#src = value;
    if (value !== old) this.#itemChanging();
    this.requestUpdate('src', old);
  }

  /** The item XML itself, when you have it in hand instead of a URL. Wins over `src` when both are set. */
  @property({ attribute: false })
  public get xml(): string | null {
    return this.#xml;
  }
  public set xml(value: string | null) {
    const old = this.#xml;
    this.#xml = value;
    if (value !== old) this.#itemChanging();
    this.requestUpdate('xml', old);
  }

  /**
   * Another item is on its way: a state assigned from now on is for that one. A state assigned
   * before the first item loaded (`state` before `src`) keeps its seed.
   */
  #itemChanging(): void {
    if (!this.assessmentItem) return;
    this.assessmentItem = undefined;
    this.#stateSeed = undefined;
  }

  /** Locks the item: no input, no focus. */
  @property({ type: Boolean, reflect: true })
  public disabled = false;

  /** Shows the answers, takes no input. */
  @property({ type: Boolean, reflect: true })
  public readonly = false;

  /** Tells `item-container` that what to load changed. */
  #hostProvider = new ContextProvider(this, { context: itemHostContext, initialValue: this });

  /** A state assigned before the item rendered: applied as it renders. */
  #pendingState: QtiItemState | null = null;
  #stateSeed: string | undefined;

  /**
   * The candidate's persistable state of this item: responses, outcomes, template values, each
   * interaction's own state, and the seed the choices were shuffled with. Assign it to resume, before
   * or after the item loads; its seed counts only when it is assigned before. An item stored from a
   * test restores here unchanged, and back. `undefined` until the item has loaded or a state is set.
   */
  public get state(): QtiItemState | undefined {
    return this.assessmentItem?.persistableState ?? this.#pendingState ?? undefined;
  }

  public set state(value: QtiItemState | null | undefined) {
    if (!value || !Array.isArray(value.variables)) {
      if (value) console.warn('[qti-item] Ignoring a state that is not a QtiItemState.');
      return;
    }
    if (!this.assessmentItem) this.#stateSeed = value.seed;
    this.#pendingState = value;
    if (this.assessmentItem) this.#applyState(this.assessmentItem);
  }

  /** @internal For `item-container`: the seed of a state assigned before the item loaded. */
  get stateSeed(): string | undefined {
    return this.#stateSeed;
  }

  #applyState(item: QtiAssessmentItem): void {
    const saved = this.#pendingState;
    if (!saved) return;
    this.#pendingState = null;
    // A state saved in a test carries the item-ref's identifier: keep reporting it, so the state
    // goes back into the test unchanged.
    if (saved.identifier && saved.identifier !== item.identifier) item.assessmentItemRefId = saved.identifier;
    // A saved entry may leave `type` out; the item matches values to its declarations by identifier.
    item.variables = saved.variables.map(v => ({ ...v })) as VariableValue<string | string[] | null>[];
    if (saved.state) item.state = saved.state;
  }

  /** The rendered item, the same handle `qti-test.item(id)` returns; `undefined` before it loads. */
  public get item(): QtiAssessmentItem | undefined {
    return this.assessmentItem;
  }

  /**
   * Ends the attempt as QTI defines it (§2.5): `numAttempts` + 1, response processing, feedback.
   * `false` when the item has not loaded or has no response processing.
   */
  public endAttempt(): boolean {
    if (!this.assessmentItem) {
      console.warn('[qti-item] endAttempt: the item has not loaded yet.');
      return false;
    }
    return this.assessmentItem.processResponse();
  }

  /** Back to the declared defaults: responses, outcomes and attempts. Template values stay. */
  public reset(): void {
    this.assessmentItem?.resetResponses();
  }

  /** One outcome of the item, or `undefined` before it loads. */
  public getOutcome(identifier: string): Readonly<OutcomeVariable> | undefined {
    return this.assessmentItem?.getOutcome(identifier);
  }

  /**
   * Applies scores from a backend or a human scorer, in the shape `qc-item-outcomes-changed` sends
   * (`[{ identifier, value }]`), so a result goes back in unchanged. The item publishes once. Before
   * the item has loaded there is nothing to set: it warns and does nothing.
   */
  public setOutcomes(outcomes: readonly { identifier: string; value: string | string[] | null | undefined }[]): void {
    if (!this.assessmentItem) {
      console.warn('[qti-item] setOutcomes: the item has not loaded yet; nothing was set.');
      return;
    }
    this.assessmentItem.setOutcomes(outcomes);
  }

  // Store event handlers as instance properties
  #onItemContextChanged = this.#handleItemContextChanged.bind(this);
  #onAssessmentItemConnected = this.#handleAssessmentItemConnected.bind(this);

  /**
   * A plugin beside the item asks for outcomes (`qc-item-set-outcomes`). The item's own request,
   * sent by its response processing from inside, is the item's to handle.
   */
  #onSetOutcomes = (e: Event) => {
    const item = this.assessmentItem;
    if (!item || e.composedPath().includes(item)) return;
    const { outcomes } = (e as CustomEvent<{ outcomes?: { identifier: string; value: string | string[] | null }[] }>)
      .detail;
    this.setOutcomes(outcomes ?? []);
  };

  constructor() {
    super();
    this.addEventListener('qc-item-set-outcomes', this.#onSetOutcomes);
    this.addEventListener('qti-item-context-updated', this.#onItemContextChanged);
    this.addEventListener('qti-assessment-item-connected', this.#onAssessmentItemConnected);
    listenQtiItemEvent(this, 'qc-item-end-attempt', () => this.endAttempt());
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    // The provided value is this element, whose identity never changes: force the notification.
    if (changed.has('src') || changed.has('xml')) this.#hostProvider.setValue(this, true);
    if ((changed.has('disabled') || changed.has('readonly')) && this.assessmentItem)
      this.#applyLocks(this.assessmentItem);
  }

  #applyLocks(item: QtiAssessmentItem): void {
    item.disabled = this.disabled;
    item.readonly = this.readonly;
  }

  #handleItemContextChanged(e: CustomEvent<{ itemContext: ItemContext }>) {
    this.#updateItemVariablesInTestContext(e.detail.itemContext.identifier, e.detail?.itemContext?.variables || []);
  }

  #handleAssessmentItemConnected(e: CustomEvent<QtiAssessmentItem>) {
    const fullVariables = (e.detail as any)._context.variables;
    this.assessmentItem = e.detail;
    if (this.disabled || this.readonly) this.#applyLocks(this.assessmentItem);
    this.#applyState(this.assessmentItem);
    this.computedContext =
      this.computedContext?.identifier === this.assessmentItem.identifier
        ? { ...this.computedContext, title: this.assessmentItem.title }
        : ({
            identifier: this.assessmentItem.identifier,
            title: this.assessmentItem.title,
            adaptive: this.assessmentItem.getAttribute('adaptive')?.toLowerCase() === 'true' || false,
            variables: fullVariables
          } as ComputedItemContext);
    this.#updateItemVariablesInTestContext(this.assessmentItem.identifier, fullVariables || []);
  }

  #updateItemVariablesInTestContext(
    identifier: string,
    variables: readonly VariableDeclaration<string | string[] | null>[]
  ): void {
    const rawscore = variables?.find(vr => vr.identifier == 'SCORE')?.value;
    const score = parseFloat(rawscore?.toString());
    const completionStatus = variables?.find(v => v.identifier === 'completionStatus')?.value;

    const correct = score !== undefined && !isNaN(score) && score > 0;
    const incorrect = score !== undefined && !isNaN(score) && score <= 0;
    const completed = completionStatus === 'completed';
    this.computedContext = {
      ...this.computedContext,
      identifier,
      correct,
      incorrect,
      completed,
      variables
    };
  }

  override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-item': QtiItem;
  }
}
