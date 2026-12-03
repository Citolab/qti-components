/**
 * Shared tests in `public/assets/qti-test-package/`, used by the sequencing stories.
 *
 * - `BRANCH_ON_TEST_OUTCOME_TEST`: one linear, individual part, three items; the first item's
 *   branch rule reads the test outcome `TEST_SCORE` (the sum of the item scores, set by the test's
 *   outcome processing) and jumps to the third item when it is at least 1.
 */
export const BRANCH_ON_TEST_OUTCOME_TEST = '/assets/qti-test-package/assessment-linear-branch-on-test-outcome.xml';
