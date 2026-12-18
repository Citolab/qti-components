import { SESSION_CONTEXT, TEST_CONTEXT } from '@qti-components/base/internal';
import { checkpointTiming, resumeTiming } from '@qti-components/delivery';

import { qtiTestTiming, storedTiming } from '../internal/test-timing';
import { QTI_TEST_STATE_VERSION } from '../types/qti-test-state';
import { dispatchPublic, listenPublic } from '../public-events';
import { stateFromContexts } from '../state-from-contexts';
import { qtiTestStateFromDeliveryState } from '../internal/delivery-state-conversion';
import { assessmentResult } from '../internal/assessment-result';

import type { PropertyValues } from 'lit';
import type { StateRefusal } from '../public-events';
import type { AssessmentResult, Clock } from '@qti-components/delivery';
import type { ComputedContext } from '@qti-components/base';
import type { QtiTestState, QtiTestStateSession, QtiTestTiming } from '../types/qti-test-state';
import type { TestBaseInterface } from './test-base';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

/** @public */
export interface ITestStateMixin {
  /**
   * The candidate's persistable state: what they answered, where they are, and the seed the test
   * was shuffled with.
   *
   * Assign a stored state to resume; the test then opens the saved position itself, so the host
   * does not navigate. It may be assigned at any time: before the test document has loaded it is
   * held and applied as soon as the test connects — before the first item loads, so items and the
   * first navigation start from it — and after that it is applied immediately and the test
   * navigates to the restored position.
   *
   * It may also be a promise, for a state that is still being fetched: the test waits for it
   * before it selects, shuffles and starts, so the first item never shows before the saved one.
   * A promise that resolves to `null` means a first start; one that rejects starts fresh and is
   * reported with `qc-test-state-refused`. When another state or promise is assigned before it
   * settles, the last one assigned wins.
   *
   * Items are matched by item-ref identifier; items the state does not mention start fresh, and
   * stored items, test outcomes or a position the test no longer has are ignored. Restoring is a
   * resume, so linear-mode navigation restrictions do not apply.
   *
   * A value that is not a version 1 `QtiTestState` is ignored and reported with
   * `qc-test-state-refused`: at once when the test has loaded, or when it does if it was assigned
   * before. A state assigned earlier that could be read stays in effect. A stored 9.x
   * `testContext` is turned into a state with `stateFromContexts`.
   */
  get state(): QtiTestState;
  set state(value: QtiTestState | Promise<QtiTestState | null>);
  /**
   * The candidate's results as QTI 3 Results Reporting: the test outcomes as `testResult`, and an
   * `itemResult` per item in the order the candidate meets them (`sequenceIndex` from 1), with its
   * responses, template values and outcomes as they are now. Each item's `sessionStatus` says what
   * its values stand for: `initial` before it was shown, `pendingSubmission` while the candidate can
   * still change the responses, `pendingResponseProcessing` when a closed item's scores wait for its
   * simultaneous part to be submitted, and `final` after its attempt was scored.
   *
   * The object uses the names of the Results Reporting XSD, which the IMS CAT 1.0 JSON binding
   * shares, so it can go to a CAT engine's `submitResults` as it is; `assessmentResultXml` writes it
   * as the XML document. `sourcedId` defaults to `qtiContext`'s `candidateIdentifier`.
   */
  assessmentResult(options?: AssessmentResultOptions): AssessmentResult;
  /**
   * Waits for a promised `state` and answers the seed of the state the test will start from, or
   * null. `test-container` selects and shuffles with it. @internal
   */
  settledStateSeed(): Promise<string | null>;

  /**
   * Where the test reads the time for `qti-time-limits`: any object with `now()`, milliseconds
   * since the epoch. By default the browser's clock, which a change of the system time does not
   * move. A host whose server keeps the time passes `syncedClock(serverNow)` from
   * `@qti-components/delivery`; to resync, assign a new one. A
   * property, not an attribute.
   */
  clock: Clock;
  /** @internal The time spent, for `test-navigation`; null for a test without `qti-time-limits`. */
  readonly timing: QtiTestTiming | null;
  /** @internal */
  updateTiming(timing: QtiTestTiming | null): void;
  /** @internal */
  saveTiming(): void;
}

/**
 * Who and which session `assessmentResult()` reports on (its `context`).
 *
 * @public
 */
export interface AssessmentResultOptions {
  /** The candidate; `qtiContext`'s `candidateIdentifier` when left out. */
  sourcedId?: string;
  /** The host's identifiers for this session, each with the system that issued it. */
  sessionIdentifiers?: { sourceID: string; identifier: string }[];
}

/** The browser's clock, monotonic: setting the system time back gains the candidate nothing. */
const browserClock: Clock = { now: () => performance.timeOrigin + performance.now() };

const isQtiTestState = (value: unknown): value is QtiTestState => {
  const state = value as QtiTestState | null;
  return (
    state?.version === QTI_TEST_STATE_VERSION &&
    Array.isArray(state.test?.items) &&
    Array.isArray(state.test?.outcomes) &&
    typeof state.session === 'object' &&
    state.session !== null
  );
};

/**
 * Persist and resume a test session through one value, `state`, and one event,
 * `qc-test-state-changed`.
 *
 * Sits directly on top of `TestBaseMixin`, so its `qc-test-loaded` listener runs
 * after the base has built `testContext.items` from the item-refs, and before the navigation
 * mixin's listener picks the first item to load.
 */
const isStopwatch = (value: unknown): boolean => {
  const stopwatch = value as { spent?: unknown; since?: unknown } | null;
  return (
    typeof stopwatch?.spent === 'number' &&
    Number.isFinite(stopwatch.spent) &&
    (stopwatch.since === null || (typeof stopwatch.since === 'number' && Number.isFinite(stopwatch.since)))
  );
};
const isStopwatches = (value: unknown): boolean =>
  typeof value === 'object' && value !== null && Object.values(value).every(isStopwatch);

/** A stored `session.timing` this release can read; anything else starts the time from now. */
const isTiming = (value: unknown): value is QtiTestTiming => {
  const timing = value as Partial<QtiTestTiming> | null | undefined;
  return (
    isStopwatch(timing?.test) &&
    isStopwatches(timing?.testParts) &&
    isStopwatches(timing?.sections) &&
    isStopwatches(timing?.items)
  );
};

export const TestStateMixin = <T extends Constructor<TestBaseInterface>>(superClass: T) => {
  abstract class TestStateClass extends superClass implements ITestStateMixin {
    /** A state assigned before the test connected, applied when it does. */
    #pending: QtiTestState | null = null;

    /** A refused state assigned before the test connected, reported when it does. */
    #refused: StateRefusal | null = null;

    /**
     * False while a test document is loading. Loading resets both contexts and rebuilds them, so
     * the intermediate states are empty — emitting one would invite a host to save it over the
     * real one.
     */
    #ready = false;

    #lastEmitted: string | null = null;

    /** The promise assigned last, until it settles; an older one that settles later is dropped. */
    #promised: Promise<QtiTestState | null> | null = null;

    clock: Clock = browserClock;

    /**
     * The time spent, for a test with `qti-time-limits` (`test-navigation` starts it and keeps it
     * following the candidate); null for a test without. Saved in `state.session.timing`.
     */
    #timing: QtiTestTiming | null = null;

    /** @internal For `test-navigation`, through the test host. */
    get timing(): QtiTestTiming | null {
      return this.#timing;
    }

    /** @internal For `test-navigation`: the timing after it followed the candidate. */
    updateTiming(timing: QtiTestTiming | null): void {
      this.#timing = timing;
    }

    /**
     * @internal For `test-navigation`: sends `qc-test-state-changed` now, with the time spent up to
     * this moment, even when nothing else changed (every 10 seconds while a limit is in force, and
     * when the page is hidden), so a crash loses little time.
     */
    saveTiming(): void {
      if (this.#ready && this.#timing) this.#emit(true);
    }

    constructor(...args: any[]) {
      super(...args);
      this.addEventListener('qti-testdoc-loaded', () => {
        this.#ready = false;
        this.#lastEmitted = null;
      });
      listenPublic(this, 'qc-test-update-plugin-state', ({ detail }) => this.#updatePluginState(detail));
      listenPublic(this, 'qc-test-loaded', () => {
        if (this.#pending) {
          this.#apply(this.#pending);
          this.#pending = null;
        }
        this.#ready = true;
        if (this.#refused) {
          dispatchPublic(this, 'qc-test-state-refused', this.#refused);
          this.#refused = null;
        }
      });
    }

    /** One plugin's entry, as JSON: the test stores it without reading it. `null` removes it. */
    #updatePluginState({ plugin, value }: { plugin: string; value: unknown }): void {
      if (typeof plugin !== 'string' || plugin === '') return;
      const { [plugin]: _removed, ...others } = this[SESSION_CONTEXT].plugins ?? {};
      let next: Record<string, unknown> = others;
      if (value !== null && value !== undefined) {
        try {
          next = { ...others, [plugin]: JSON.parse(JSON.stringify(value)) };
        } catch {
          console.warn(`[qti-test] Ignoring plugin state for "${plugin}": it is not JSON.`);
          return;
        }
      }
      this[SESSION_CONTEXT] = { ...this[SESSION_CONTEXT], plugins: next };
    }

    /**
     * Set by `test-navigation` (`TestHost.currentComputedContext`): the `computedContext` as it is now.
     * @internal
     */
    declare currentComputedContext?: (() => ComputedContext | undefined) | null;

    assessmentResult(options: AssessmentResultOptions = {}): AssessmentResult {
      const candidate = this.qtiContext?.QTI_CONTEXT?.candidateIdentifier;
      const sourcedId = options.sourcedId ?? (candidate || undefined);
      return assessmentResult({
        computedContext: this.currentComputedContext?.(),
        delivery: this.deliveryState,
        testIdentifier: this._testElement?.identifier ?? '',
        testOutcomes: this[TEST_CONTEXT].testOutcomeVariables ?? [],
        context: {
          ...(sourcedId ? { sourcedId } : {}),
          ...(options.sessionIdentifiers?.length
            ? { sessionIdentifiers: options.sessionIdentifiers.map(s => ({ ...s })) }
            : {})
        },
        datestamp: new Date(this.clock.now()).toISOString()
      });
    }

    get state(): QtiTestState {
      // The values come from the live delivery state; the position and plugins are not live yet
      // (roadmap 1 T8 decision 7) and are read from the session context, as `stateFromContexts` does.
      const contexts = stateFromContexts(null, this[SESSION_CONTEXT]);
      const handedIn = this.deliveryState.submittedParts ?? [];
      const state: QtiTestState = {
        ...contexts,
        test: qtiTestStateFromDeliveryState(this.deliveryState).test,
        session: handedIn.length ? { ...contexts.session, submittedParts: [...handedIn] } : contexts.session
      };
      if (!this.#timing) return state;
      // Read now: the running stretches counted up to this moment, so a stored state loses nothing.
      const timing = qtiTestTiming(checkpointTiming(storedTiming(this.#timing), this.clock.now()));
      return { ...state, session: { ...state.session, timing } };
    }

    set state(value: QtiTestState | Promise<QtiTestState | null>) {
      if (value instanceof Promise) {
        this.#await(value);
        return;
      }
      // A state assigned now wins over a promise still in flight.
      this.#promised = null;
      this.#assign(value);
    }

    /** @internal The shuffle seed once a promised `state` has settled; `qtiContext` is the host's seed. */
    async settledStateSeed(): Promise<string | null> {
      // Wait for the promise assigned last, also one assigned while an earlier one was settling. The
      // handler that applies a settled value was attached first, so it has run when this resumes.
      while (this.#promised) await this.#promised.catch(() => null);
      const seed = this.#pending?.session.seed;
      return typeof seed === 'string' && seed.trim() !== '' ? seed : null;
    }

    #await(promised: Promise<QtiTestState | null>): void {
      this.#promised = promised;
      promised.then(
        value => {
          if (this.#promised !== promised) return;
          this.#promised = null;
          if (value !== null) this.#assign(value);
        },
        error => {
          if (this.#promised !== promised) return;
          this.#promised = null;
          this.#refuse(`The state could not be read: ${error instanceof Error ? error.message : String(error)}`, null);
        }
      );
    }

    #refuse(message: string, state: unknown): void {
      console.warn(`[qti-test] ${message}`);
      // Hosts assign state before the test is in the page, where an event reaches no listener.
      if (this.#ready) dispatchPublic(this, 'qc-test-state-refused', { message, state });
      else this.#refused = { message, state };
    }

    #assign(value: QtiTestState): void {
      if (!isQtiTestState(value)) {
        this.#refuse(`Ignoring a state that is not a version ${QTI_TEST_STATE_VERSION} QtiTestState.`, value);
        return;
      }
      if (!this.#ready) {
        this.#pending = value;
        return;
      }

      const { navItemRefId, navSectionId } = this[SESSION_CONTEXT];
      this.#apply(value);

      const restored = this[SESSION_CONTEXT];
      if (restored.navItemRefId && restored.navItemRefId !== navItemRefId) {
        this.#requestNavigation('item', restored.navItemRefId);
      } else if (!restored.navItemRefId && restored.navSectionId && restored.navSectionId !== navSectionId) {
        this.#requestNavigation('section', restored.navSectionId);
      }
    }

    protected override updated(changed: PropertyValues): void {
      super.updated(changed);
      if (!this.#ready || !(changed.has(TEST_CONTEXT) || changed.has(SESSION_CONTEXT))) return;
      this.#emit(false);
    }

    /**
     * Sends `qc-test-state-changed` when the state changed. The time spent changes at every read, so
     * it is left out of the comparison: only `saveTiming` sends a state for the time alone.
     */
    #emit(force: boolean): void {
      const state = this.state;
      const { timing: _timing, ...session } = state.session;
      const serialized = JSON.stringify({ ...state, session });
      if (!force && serialized === this.#lastEmitted) return;
      this.#lastEmitted = serialized;
      dispatchPublic(this, 'qc-test-state-changed', state);
    }

    #apply(state: QtiTestState): void {
      // Before the items load this only fills the test context; items already on screen are
      // updated too.
      for (const saved of state.test.items) {
        this.updateItemVariables(saved.identifier, saved.variables, saved.state);
        this.updateItemComment(saved.identifier, typeof saved.comment === 'string' ? saved.comment : null);
        this.holdOutcomes(saved.identifier, Array.isArray(saved.pendingOutcomes) ? saved.pendingOutcomes : null);
      }
      this.#warnLeftOut(state);
      // A stored state does not say what was submitted (roadmap 1 T8 decision 6): an item with an
      // attempt counted gets its stored values as submitted, so expressions read them (§7.47).
      this.submitAttemptedItems();

      this.setTestOutcomeValues(state.test.outcomes);
      this.restoreSubmittedParts(state.session.submittedParts ?? []);

      // The time the test was closed does not count: each running stretch ends where it was saved.
      // A state without timing (saved when the test had no limits, or by 9.x) keeps the time this
      // page has measured so far.
      if (isTiming(state.session.timing)) {
        this.#timing = qtiTestTiming(resumeTiming(storedTiming(state.session.timing)));
      }

      // Written before any navigation request, so the linear-mode restriction — which compares
      // against the current position — sees the restored item as current and lets it load.
      // Plugins are replaced, not merged: a state without them clears what an earlier one left.
      const { timing: _timing, submittedParts: _handedIn, ...session } = state.session;
      this[SESSION_CONTEXT] = {
        ...this[SESSION_CONTEXT],
        ...this.#validSession(session),
        plugins: state.session.plugins && typeof state.session.plugins === 'object' ? { ...state.session.plugins } : {}
      };
    }

    /**
     * Answers for items this test does not present are not restored, and the next state leaves them
     * out: a selection (`qti-selection`) that leaves an item out, or a revised test. Said, not silent
     * (roadmap 1 T4, `plans/host-api-decisions.md` → Decided).
     */
    #warnLeftOut(state: QtiTestState): void {
      const presented = new Set(this[TEST_CONTEXT].items.map(item => item.identifier));
      const leftOut = state.test.items.map(item => item.identifier).filter(identifier => !presented.has(identifier));
      if (leftOut.length === 0) return;
      console.warn(
        `[qti-test] The state has answers for items this test does not present (not selected, or no longer in it); they are not restored: ${leftOut.join(', ')}.`
      );
    }

    /** A stored position may point at an item or section a revised test no longer has. */
    #validSession(session: QtiTestStateSession): QtiTestStateSession {
      const exists = (selector: string, id: string | null | undefined) =>
        !!id && !!this._testElement?.querySelector(`${selector}[identifier="${CSS.escape(id)}"]`);
      return {
        ...(exists('qti-test-part', session.navPartId) ? { navPartId: session.navPartId } : {}),
        ...(exists('qti-assessment-section', session.navSectionId) ? { navSectionId: session.navSectionId } : {}),
        ...(this[TEST_CONTEXT].items.some(i => i.identifier === session.navItemRefId)
          ? { navItemRefId: session.navItemRefId }
          : {})
      };
    }

    #requestNavigation(type: 'item' | 'section', id: string): void {
      dispatchPublic(this, 'qc-test-navigate', { type, id });
    }
  }

  return TestStateClass as Constructor<ITestStateMixin> & T;
};
