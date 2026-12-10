import { createContext } from '@lit/context';

import type { ComputedContext, ConfigContext, QtiContext } from '@qti-components/base';
import type { Clock } from '@qti-components/delivery';
import type { QtiTestTiming } from '../types/qti-test-state';
import type { transformTestApi } from '@qti-components/transformers';
import type { QtiAssessmentTest } from '../components/qti-assessment-test/qti-assessment-test';
import type { QtiTestFeedback } from '../components/qti-test-feedback/qti-test-feedback';

/**
 * Changes the test after it is loaded and before it runs (`postLoadTestTransformCallback`).
 *
 * Defined here, and re-exported by the navigation mixin under the same name, so this file imports
 * nothing from the mixin: the mixin imports the components that consume this context, and a type
 * import counts as a dependency for madge.
 *
 * @public
 */
export type PostLoadTestTransformCallback = (
  transformer: transformTestApi,
  testElement: QtiAssessmentTest
) => transformTestApi | Promise<transformTestApi>;

/**
 * What the components inside a test need from the `qti-test` that contains them: the things a host
 * put on it, and the element to query. Provided by `qti-test` about itself.
 *
 * It is context and not `closest('qti-test')` because a request crosses shadow roots and `closest`
 * stops at the first one, so a navigation or container a host renders inside its own component
 * would never find its test. Internal on purpose: not exported from the package, and not API.
 */
export interface TestHost extends HTMLElement {
  /** The test's URL; `test-container` loads it. The context is re-sent whenever it changes. */
  src: string | null;
  qtiContext: QtiContext;
  /** The delivery options: a view over the test's option attributes; assigning merges. */
  get configContext(): Readonly<ConfigContext>;
  set configContext(value: Readonly<ConfigContext> | null | undefined);
  /** The host's own per-item fields; the context is re-sent whenever it changes. */
  itemData: { identifier: string; [field: string]: unknown }[];
  /** Applies outcomes on the test, or on one item with `itemId` (`qti-test`'s method). */
  setOutcomes(
    outcomes: readonly { identifier: string; value: string | string[] | null | undefined }[],
    itemId?: string
  ): void;
  postLoadTestTransformCallback: PostLoadTestTransformCallback | null;
  /**
   * Waits for a promised `state` and answers the seed of the state the test will start from, or
   * null; `test-container` selects and shuffles with it, before the host's `qtiContext` seed.
   */
  settledStateSeed(): Promise<string | null>;
  /**
   * Set by `test-navigation`, which keeps the item sessions: asked by the navigation mixin before a
   * Next in a linear part leaves `itemRefId`, while that item is still rendered. It ends the item's
   * attempt when one is open (roadmap 1, T3b2b) and answers null, or answers why the item may not
   * be left yet.
   */
  beforeLinearNext?: ((itemRefId: string) => LinearNextRefusal | null) | null;
  /**
   * Set by `test-navigation`, which keeps the item sessions: asked by `submit()` before the test's
   * outcome processing to submit every test part with simultaneous submission not yet submitted
   * (roadmap 1, T6). T5 (a part's time limit) and T7 (leaving a part) submit through it too.
   */
  submitTestParts?: (() => void) | null;
  /**
   * Set by `test-navigation`, which derives it: the `computedContext` as it is now, each item with its
   * lifecycle state and declared variables. `assessmentResult()` reports the item sessions from it.
   */
  currentComputedContext?: (() => ComputedContext | undefined) | null;
  /**
   * Called by `test-container` with a test document before it renders: with a `catEngine`, the
   * item-refs of each adaptive section (`qti-adaptive-selection`) are taken out, as the pool the
   * engine selects from.
   */
  takeAdaptivePools(testDoc: DocumentFragment): void;
  /**
   * Asked by `test-next`: the adaptive section whose CAT session goes on after this item, the last
   * one the engine gave there; null when there is none. Next stays available there: the engine
   * selects the item after it.
   */
  continuesAdaptively(itemRefId: string): string | null;
  /**
   * Set by `test-navigation`: the item-refs of an adaptive section changed (the engine selected
   * items, or the session ended), so the test is read again.
   */
  adaptiveSectionsChanged?: (() => void) | null;
  /**
   * Set by `test-navigation`, which keeps the item sessions: asked by `showSolution()` to enter
   * (`show` true) or leave the solution state of `itemRefId`. Answers why it refused, or null when
   * the session changed (roadmap 5 phase 18).
   */
  setSolutionState?: ((show: boolean, itemRefId: string) => string | null) | null;
  /** Sets values on one item-ref, in the test context and on the item if it is on screen (`qti-test`'s method). */
  updateItemVariables(
    itemRefId: string,
    values: readonly { identifier: string; value: string | string[] | null }[]
  ): void;
  /**
   * The candidate submits these item-refs (QTI 3 info model §7.47): expressions read their
   * responses as they are now, until the next submission (`qti-test`'s method, roadmap 1 T8d3).
   */
  submitItems(itemRefIds: readonly string[]): void;
  /** Holds a background run's outcomes for an item until its part is submitted; null clears them. */
  holdOutcomes(itemRefID: string, outcomes: readonly { identifier: string; value: unknown }[] | null): void;
  /** The outcomes held for an item, cleared as they are taken. */
  takeHeldOutcomes(itemRefID: string): { identifier: string; value: string | string[] | null }[];
  /** Runs the test's outcome processing (`qti-test`'s method); false when the test has none. */
  outcomeProcessing(): boolean;
  /** The `qti-test-feedback` that applies now (`qti-test`'s method); `test-feedback` shows them. */
  getTestFeedback(access?: 'atEnd' | 'during'): QtiTestFeedback[];
  /** Sets the candidate's comment on an item-ref; null clears it. `test-navigation` checks `rules.mayComment` first. */
  updateItemComment(itemRefId: string, comment: string | null): void;
  /** `qtiTest.clock`: where the time limits read the time (roadmap 1 T5). */
  readonly clock: Clock;
  /** The time spent, kept by the test for its state; null for a test without `qti-time-limits`. */
  readonly timing: QtiTestTiming | null;
  /** Written by `test-navigation` as it follows the candidate. */
  updateTiming(timing: QtiTestTiming | null): void;
  /** Sends `qc-test-state-changed` with the time spent now, even when nothing else changed. */
  saveTiming(): void;
}

/** Why Next may not leave an item yet: its responses are ones its session control refuses. */
export interface LinearNextRefusal {
  reason: 'allow-skipping' | 'validate-responses';
  itemId: string;
}

export const testHostContext = createContext<TestHost>(Symbol('testHost'));
