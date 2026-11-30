/**
 * Shared tests in `public/assets/qti-test-package/`, used by the session-control stories.
 *
 * - `SESSION_CONTROL_RULES_TEST`: one nonlinear, individual part with a choice item that needs two
 *   choices (`min-choices="2"`) under `validate-responses="true"`, the same item under
 *   `allow-skipping="false"` alone, and a single-choice item under `allow-comment="true"`.
 */
export const SESSION_CONTROL_RULES_TEST = '/assets/qti-test-package/assessment-session-control-rules.xml';
