/**
 * Suite tests in `public/assets/qti-conformance/`, used unmodified on disk by the time-limits stories;
 * each story adds the `qti-time-limits` it is about in `postLoadTestTransformCallback`.
 *
 * - `SECTIONS_TEST`: "T12 - Sections", one linear, individual part with sections 1 (items 1-4), 2
 *   (items 5-7) and 3 (item 8), and `max-time="60"` on the test.
 * - `NONLINEAR_TEST`: "T1 - test entry" (T4-T7), one nonlinear, individual part with four items.
 */
export const SECTIONS_TEST = '/assets/qti-conformance/Advanced/T12/assessment.xml';
export const NONLINEAR_TEST = '/assets/qti-conformance/Basic/T4-T7/assessment.xml';
