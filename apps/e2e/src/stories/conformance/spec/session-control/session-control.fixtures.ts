/**
 * Shared tests in `public/assets/qti-test-package/`, used by the session-control stories.
 *
 * - `SESSION_CONTROL_RULES_TEST`: one nonlinear, individual part with a choice item that needs two
 *   choices (`min-choices="2"`) under `validate-responses="true"`, the same item under
 *   `allow-skipping="false"` alone, and single-choice items: one with the default `allow-review`, one
 *   with `allow-review="false"`, and one under `allow-comment="true"`.
 * - `SHOW_SOLUTION_TEST`: one single-choice item with `show-solution="true" max-attempts="2"`.
 */
export const SESSION_CONTROL_RULES_TEST = '/assets/qti-test-package/assessment-session-control-rules.xml';
export const SHOW_SOLUTION_TEST = '/assets/qti-test-package/assessment-show-solution.xml';
