/**
 * The tests the start-up contract stories load (roadmap 5 phase 2, #328). Both have three sections
 * (`info-start`, `basic`, `advanced`) and the same item-refs; one test part is nonlinear, the other
 * linear. The shuffled one shuffles the `basic` section, so its order shows which seed was used.
 */
export const NONLINEAR_TEST = '/assets/qti-test-package/assessment.xml';
export const LINEAR_TEST = '/assets/qti-test-package/assessment-linear.xml';
export const SHUFFLED_TEST = '/assets/qti-test-package/assessment-shuffled-sections.xml';
/** Two test parts: `item-1`–`item-3` nonlinear, then `item-4`–`item-6` linear. */
export const TWO_PART_TEST = '/assets/qti-conformance/Elective/T4-test-parts/test-parts.xml';
