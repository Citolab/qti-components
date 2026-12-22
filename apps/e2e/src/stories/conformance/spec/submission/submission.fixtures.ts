/**
 * Shared tests in `public/assets/qti-test-package/`, used by the submission stories.
 *
 * - `SIMULTANEOUS_TEST`: one nonlinear part with `submission-mode="simultaneous"` and
 *   `show-feedback="true"`: a choice item, a text entry item with feedback blocks, an item with an
 *   end-attempt interaction (a hint), and an item the stories never open. The test's outcome processing sums `SCORE` into `TEST_SCORE`.
 */
export const SIMULTANEOUS_TEST = '/assets/qti-test-package/assessment-simultaneous.xml';
