import type { AssessmentResult } from '@qti-components/delivery';

/**
 * What a CAT engine answers: the items to deliver next and the outcomes it computed (IMS CAT 1.0
 * `nextItems` and `assessmentResult`).
 *
 * @public
 */
export interface CatNextItems {
  /** Identifiers of the section's `qti-assessment-item-ref`s, in order. None ends the section. */
  itemIdentifiers: string[];
  /**
   * Outcomes the engine computed, such as an ability estimate: its `testResult` outcome variables set
   * the test outcomes declared `external-scored="externalMachine"` (QTI 3 info model §2.8.4 step 4).
   */
  assessmentResult?: AssessmentResult;
}

/**
 * The CAT engine that selects the items of a test's adaptive sections (`qti-adaptive-selection`).
 * The host implements it and keeps the engine protocol to itself: with IMS Computer Adaptive
 * Testing 1.0 that is `createSession` on the first call for a section and `submitResults` after,
 * the session identifier and `sessionState`, the engine's own section identifiers, its URL and
 * credentials. A browser host usually calls its own backend, which holds the credentials and
 * calls the engine (for instance one built on `@citolab/cat`).
 *
 * @public
 */
export interface CatEngine {
  /**
   * The items the engine selects next in an adaptive section, and the outcomes it computed.
   *
   * Called when the candidate reaches the section, with only the `context` in `results`, and each
   * time the candidate leaves the last item it gave, with the `itemResult`s of the items the engine
   * has not had yet, as `qtiTest.assessmentResult()` reports them.
   *
   * @param sectionIdentifier - the `qti-assessment-section` identifier.
   */
  nextItems(sectionIdentifier: string, results: AssessmentResult): Promise<CatNextItems>;
  /**
   * The section ended before the engine ended it: its time was up (`qc-test-time-up`), the test was
   * submitted, or the candidate left it for good (the next test part, or out of a linear section).
   * `results` holds the `itemResult`s of the presented items the engine has not had yet; the
   * outcomes it answers are taken as `nextItems`'s are. With IMS CAT 1.0: `submitResults`, and
   * `endSession` when the engine wants it. Optional: without it, the section just ends.
   *
   * The test does not wait for it: a host that reads the results at the end awaits its own call.
   *
   * @param sectionIdentifier - the `qti-assessment-section` identifier.
   */
  endSection?(
    sectionIdentifier: string,
    results: AssessmentResult
  ): Promise<Pick<CatNextItems, 'assessmentResult'> | void>;
}
