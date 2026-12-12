/**
 * Shared tests in `public/assets/qti-test-package/`, used by the selection stories.
 *
 * - `WITH_REPLACEMENT_TEST`: one nonlinear, individual part whose section selects 3 of its 2 items
 *   with replacement (the choice item and the text entry item), so one of them comes twice.
 * - `WITH_REPLACEMENT_LOOKUPS_TEST`: the same part, with test outcome processing that reads each
 *   instance of the choice item (`ITM-choice.1.RESPONSE`, `ITM-choice.2.RESPONSE`) and the plain
 *   `ITM-choice.RESPONSE`.
 * - `WITH_REPLACEMENT_SIMULTANEOUS_TEST`: the same selection in a part with simultaneous
 *   submission, whose outcome processing reads the first instance and the plain
 *   `ITM-choice.RESPONSE`.
 */
export const WITH_REPLACEMENT_TEST = '/assets/qti-test-package/assessment-with-replacement.xml';
export const WITH_REPLACEMENT_LOOKUPS_TEST = '/assets/qti-test-package/assessment-with-replacement-lookups.xml';
export const WITH_REPLACEMENT_SIMULTANEOUS_TEST =
  '/assets/qti-test-package/assessment-with-replacement-simultaneous.xml';
