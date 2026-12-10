/**
 * Tests used unmodified on disk by the time-limits stories; each story adds the `qti-time-limits` it
 * is about in `postLoadTestTransformCallback`.
 *
 * - `SECTIONS_TEST`: the suite's "T12 - Sections" (`public/assets/qti-conformance/`), one linear, individual part with sections 1 (items 1-4), 2
 *   (items 5-7) and 3 (item 8), and `max-time="60"` on the test.
 * - `NONLINEAR_TEST`: our "T1 - test entry" (`public/assets/test-entry/`), one nonlinear, individual
 *   part with four items.
 */
export const SECTIONS_TEST = '/assets/qti-conformance/Advanced/T12/assessment.xml';
export const NONLINEAR_TEST = '/assets/test-entry/assessment.xml';
