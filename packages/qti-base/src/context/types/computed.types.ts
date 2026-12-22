import type { View } from '../session.context';
import type { ComputedItemContext } from './computed-item.types';

/**
 * QTI 3 `qti-item-session-control`, resolved per attribute: each comes from the closest level that
 * declares it (the item-ref, its enclosing sections, the test part), its QTI default only when none
 * does (implementation guide §4.4.2). These are the values QTI gives; the player applies them
 * through the item's `rules` (`ItemRules`). `allowSkipping` and `validateResponses` apply only in a
 * part with individual submission.
 *
 * @public
 */
export type SessionControl = {
  /** `max-attempts`: 0 means unlimited; 1 when no level declares it. Ignored for an adaptive item. */
  maxAttempts: number;
  /** `show-feedback`; default false. */
  showFeedback: boolean;
  /** `allow-review`; default true. */
  allowReview: boolean;
  /** `show-solution`; default false. */
  showSolution: boolean;
  /** `allow-comment`; default false. */
  allowComment: boolean;
  /** `allow-skipping`; default true. Individual submission only. */
  allowSkipping: boolean;
  /** `validate-responses`; default false. Individual submission only. */
  validateResponses: boolean;
};

/**
 * The state of an item session in QTI's lifecycle (info model §2.2.1): `initial` before its first
 * attempt, `interacting` while the candidate can change the responses, `modalFeedback` while reading
 * modal feedback between attempts (not entered yet), `suspended` when left with attempts open,
 * `closed` when over, `review` and `solution` when a closed item shows its responses or the correct
 * ones. The same values as `ITEM_LIFECYCLE_STATES` in `@qti-components/delivery`.
 *
 * @public
 */
export type ItemLifecycleState =
  | 'initial'
  | 'interacting'
  | 'modalFeedback'
  | 'suspended'
  | 'closed'
  | 'review'
  | 'solution';

/**
 * What an item session may do now, from its lifecycle state, its session control and its responses,
 * following QTI 3 only (`qti-item-session-control`). The same answers as `itemRules` in
 * `@qti-components/delivery`; read them instead of working a rule out from `numAttempts` or
 * `sessionControl`.
 *
 * @public
 */
export type ItemRules = {
  /** Another attempt is allowed: `max-attempts` not reached (0 is unlimited), or an adaptive item not `completed`. */
  readonly attemptsLeft: boolean;
  /** No further attempt is allowed. */
  readonly attemptsUsed: boolean;
  /** The responses can change: the session is `interacting`. */
  readonly interactive: boolean;
  /** The session is over: `closed`, `review` or `solution`. */
  readonly done: boolean;
  /** The candidate may end the attempt now (`interacting`, individual submission, and `maySubmit`). */
  readonly mayEndAttempt: boolean;
  /** The responses may be submitted as they are: neither `allow-skipping="false"` nor `validate-responses` refuses them. */
  readonly maySubmit: boolean;
  /** Submitting no response is allowed. */
  readonly maySkip: boolean;
  /** Feedback may show: while attempts are left, after the last only with `show-feedback`. */
  readonly mayShowFeedback: boolean;
  /** The session may enter `review` now: `closed`, with `allow-review`. */
  readonly mayBeginReview: boolean;
  /** The session may enter `solution` now: `closed`, with `show-solution`. */
  readonly mayBeginSolution: boolean;
  /** The candidate may set a comment now (`qc-test-update-comment`): `allow-comment`, while `interacting`. */
  readonly mayComment: boolean;
};

/**
 * Where one level stands against its `qti-time-limits` (QTI 3 info model §7.40), in seconds: the
 * same answers as `timeLimitRules` in `@qti-components/delivery`, at the last update (it updates
 * every second while a limit is in force). Only on a level that declares `qti-time-limits`.
 *
 * @public
 */
export type ComputedTimeLimit = {
  /** The minimum time; null when none is declared, or on a section or item in a nonlinear part. Reported only. */
  readonly minTime: number | null;
  readonly maxTime: number | null;
  readonly allowLateSubmission: boolean;
  /** The time spent: an item's `duration` (interacting only), or all the time in a section, part or test. */
  readonly spent: number;
  /** Seconds left before `maxTime`, never below 0; null without `maxTime`. */
  readonly remaining: number | null;
  /** `spent` has reached `maxTime`. */
  readonly expired: boolean;
  /** Expired without `allow-late-submission`: what the level limits has ended. */
  readonly timeUp: boolean;
  /** Expired with `allow-late-submission`: nothing ends, and a response given now is late. */
  readonly late: boolean;
  /** `spent` has reached `minTime`, or no `minTime` applies. */
  readonly minTimeMet: boolean;
};

/**
 * An item instance in `computedContext`: the item-ref, its facts once fetched, the resolved rules and
 * the candidate's state. A `with-replacement` clone is an item of its own, with its own `instance`.
 *
 * @public
 */
export type ComputedItem = Readonly<
  Omit<ComputedItemContext, 'identifier'> & {
    kind: 'item';
    /**
     * The item instance: the `qti-assessment-item-ref` identifier, plus `#2`, `#3` for a
     * `with-replacement` clone. What `navItemRefId`, `testContext.items`, `navigateTo` and
     * `itemElement` name the item by.
     */
    instance: string;
    /** The `qti-assessment-item-ref` identifier; the same for an item and its clones. */
    identifier: string;
    /** The item-ref's `category` values. */
    categories: readonly string[];
    /** The item's number in the test's document order, counting no info items; null for an info item. */
    index: number | null;
    /** The item the candidate is on. */
    active: boolean;
    /**
     * `external-scored` on the item's `SCORE` outcome declaration, as QTI puts it; null when the item
     * is not externally scored. Read from the item when it is fetched: unset until then. A host that
     * decides scoring itself sets the attribute in a `qc-item-transform` listener.
     */
    externalScored?: 'human' | 'externalMachine' | null;
    /**
     * A response declaration of the item has a correct response, or a mapping or area mapping with an
     * entry: something to mark a response against. Read from the item when it is fetched: unset until
     * then.
     */
    hasCorrectResponse?: boolean;
    /** The item's `qti-item-session-control`, resolved (see `SessionControl`). */
    sessionControl: Readonly<SessionControl>;
    numAttempts?: number;
    valid?: boolean;
    isDefaultResponse?: boolean;
    /**
     * The candidate changed an answer since the last ended attempt, or before the first: what is on
     * screen is not scored yet. It stays on when the same answer is put back, until the next attempt
     * ends. Saved in `state`.
     */
    changed?: boolean;
    /**
     * An externally scored item (`external-scored`): `true` once its `SCORE` was set with
     * `setOutcomes`, `false` while it still has to be, also after the answer changed or another
     * attempt ended. Unset for an item that scores itself, and until the item is fetched. Saved in
     * `state`, so a restored test knows it before the item is fetched again.
     */
    graded?: boolean;
    done?: boolean;
    /** Last *ended attempt* reached the optimal outcome (best achievable score / correct response). */
    optimal?: boolean;
    /** The item session's state in QTI's lifecycle; `test-navigation` always sets it. */
    lifecycle?: ItemLifecycleState;
    /** What the item session may do now (see `ItemRules`); `test-navigation` always sets it. */
    rules?: ItemRules;
    /** The candidate's comment on the item (QTI 3 `allow-comment`), set with `qc-test-update-comment`. */
    comment?: string;
    /** The item-ref's `qti-time-limits` against this instance's `duration`; absent when it declares none. */
    time?: ComputedTimeLimit;
    /**
     * The host's own fields for this item (`itemData` on `qti-test`), as given, without the
     * `identifier` that matched them; `{}` when the host gives none. Only here: a host field never
     * replaces a field the test, the item or the candidate's state gives, whatever its name.
     */
    data: Readonly<Record<string, unknown>>;
  }
>;

/**
 * A `qti-assessment-section` in `computedContext`, nested as the test nests it.
 *
 * @public
 */
export type ComputedSection = {
  readonly kind: 'section';
  readonly identifier: string;
  readonly title: string;
  /** QTI `visible`: a section with `visible="false"` groups items the candidate does not see as a group. */
  readonly visible: boolean;
  /** The section the candidate is in: the closest one around the active item (`navSectionId`). */
  readonly active: boolean;
  /** Every item in the section and its subsections is completed. */
  readonly completed: boolean;
  /** The section's `qti-time-limits` against the time spent in it; absent when it declares none. */
  readonly time?: ComputedTimeLimit;
  /** The item-refs and subsections directly inside, in document order. */
  readonly content: readonly (ComputedSection | ComputedItem)[];
};

/**
 * A `qti-test-part` in `computedContext`.
 *
 * @public
 */
export type ComputedTestPart = {
  readonly identifier: string;
  readonly navigationMode: 'linear' | 'nonlinear';
  readonly submissionMode: 'individual' | 'simultaneous';
  /**
   * The part was handed in: a simultaneous part is submitted as a whole, by `submit()` or a limit on
   * it. Always false in an individual part, where each item is submitted on its own (QTI 3 info
   * model §2.8.2). Set once; a part submitted before any item was opened is submitted too. Absent
   * (or false) when it was not handed in.
   */
  readonly submitted?: boolean;
  /** The part the candidate is in. */
  readonly active: boolean;
  /** The part's `qti-time-limits` against the time spent in it; absent when it declares none. */
  readonly time?: ComputedTimeLimit;
  /**
   * The part's sections, nested as in the test. Walk them with `itemsInOrder(testPart)` and
   * `sectionsInOrder(testPart)` from `@qti-components/test`.
   */
  readonly sections: readonly ComputedSection[];
};

/**
 * The test as plugins and hosts read it: the tree of the `qti-assessment-test` (test parts, sections
 * nested as the test nests them, item-refs in document order) with the resolved rules, facts about
 * each item and the candidate's state. Provided by `test-navigation`, which derives it anew on every
 * update from the test, the item facts, the candidate's state and `itemData`; never edited, so
 * read it and do not write to it (a write is gone at the next update). For flat reading,
 * `@qti-components/test` exports `itemsInOrder`, `sectionsInOrder`, `activeTestPart`,
 * `activeSection` and `activeItem`.
 *
 * @public
 */
export type ComputedContext = {
  readonly view: View;
  /** What test plugins keep, by plugin name (`QtiTestState.session.plugins`). Read-only; write with `qc-test-update-plugin-state`. */
  readonly plugins?: Readonly<Record<string, unknown>>;
  readonly identifier: string;
  readonly title: string;
  /** The test's `qti-time-limits` against the time spent in it; absent when it declares none. */
  readonly time?: ComputedTimeLimit;
  readonly testParts: readonly ComputedTestPart[];
  /**
   * The rendered `qti-assessment-item` for an item instance (`ComputedItem.instance`), or null when
   * it is not on the page. Looked up when called, so it is never a stale element; ask again after
   * the context updates (it does when an item is rendered). A function, so `JSON.stringify` leaves
   * it out. Set by `test-navigation`; for plugins that read an item's content (e.g. text-to-speech).
   */
  readonly itemElement?: (instance: string) => HTMLElement | null;
};
