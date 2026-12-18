import type { QtiItemState } from '@qti-components/base';

/**
 * Everything a host needs to persist to resume a candidate's test session, and nothing else.
 *
 * Read it from `qtiTest.state` or the `qc-test-state-changed` event, store it wherever you like —
 * a database, `localStorage`, `sessionStorage` — and assign it back to `qtiTest.state` to resume.
 *
 * Deliberately not here:
 * - declaration metadata (`baseType`, `cardinality`, `correctResponse`, `mapping`, …): it comes
 *   from the item XML on every load, and persisting the answer key with the candidate's data is
 *   both bloat and a leak;
 * - `configContext` and `qtiContext`: inputs the host supplies on every load, not session state.
 *   The shuffle seed the test used is the exception: it is in `session.seed`, so a resume gets the
 *   same selection and order whatever the host passes;
 * - `view`: a role the host decides, not something the candidate produced;
 * - anything computed — scores per section, `done`, `active` — which is rederived from this.
 *
 * @public
 */
export interface QtiTestState {
  /** Bumped on any incompatible change to this shape. A state with another version is ignored. */
  version: 1;
  test: {
    /** Each item's values, as a `<qti-item>` keeps them: one restores into the other unchanged. */
    items: QtiItemState[];
    /** Test-level outcome values. Only outcomes the test declares are restored. */
    outcomes: QtiTestStateValue[];
  };
  session: QtiTestStateSession;
}

/** @public */
export interface QtiTestStateValue {
  identifier: string;
  value: string | string[] | null;
}

/**
 * What each plugin keeps in the state, by plugin name. Empty here: a plugin adds its own entry by
 * augmenting this interface (`declare module` on the module that declares it, with
 * `interface QtiTestPluginState { bookmarks: string[] }`), and reads it with
 * `pluginState(computedContext, 'bookmarks')`. The test never reads an entry; it
 * stores and restores it, so a value must survive `JSON.stringify`.
 */

/** @public */
export interface QtiTestPluginState {}

/**
 * Where the candidate is, and what plugins keep.
 *
 * @public
 */
export interface QtiTestStateSession {
  /** Plugin entries by plugin name. Entries of plugins that are not loaded are kept as they are. */
  plugins?: Partial<QtiTestPluginState> & Record<string, unknown>;
  navPartId?: string | null;
  navSectionId?: string | null;
  /** The item on screen, as `items[].identifier` names it: a clone is `item-3#2`. */
  navItemRefId?: string | null;
  /**
   * The simultaneous test parts handed in, by part identifier (a `submitted` flag per part, #558). A
   * part handed in before any item was opened is listed too. Absent when none was handed in; read
   * back as none, so a state from before this field is still read as it was.
   */
  submittedParts?: string[];
  /**
   * The seed the test was selected and shuffled with: the host's (`qtiContext`), or, when it gave
   * none, one taken from the test's URL. On resume it wins over the host's, so the candidate gets
   * the same items in the same order. Read when the test loads; ignored when assigned later.
   */
  seed?: string | null;
  /** The time spent, for a test with `qti-time-limits` (see `QtiTestTiming`); absent otherwise. */
  timing?: QtiTestTiming;
}

/**
 * The time spent so far (roadmap 1 T5), saved only for a test with `qti-time-limits`: a stopwatch
 * for the test, each test part and section entered, and each item instance (its `duration`, while
 * interacting). Milliseconds: `spent` is the time of the stretches that ended, `since` when the
 * running one began (null when stopped). Read from `state`, the running stretch is already counted
 * up to that moment; assigned back, the time the test was closed does not count.
 *
 * @public
 */
export interface QtiTestTiming {
  test: QtiTestStopwatch;
  testParts: Record<string, QtiTestStopwatch>;
  sections: Record<string, QtiTestStopwatch>;
  /** By item instance, as `items[].identifier` names it. */
  items: Record<string, QtiTestStopwatch>;
}

/** @public */
export interface QtiTestStopwatch {
  spent: number;
  since: number | null;
}

/** @internal */
export const QTI_TEST_STATE_VERSION = 1;
