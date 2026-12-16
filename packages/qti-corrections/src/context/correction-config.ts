/**
 * How the correction-capable elements show the answer key: `internal` marks it inside the
 * interaction, `full` shows a filled-in copy of the interaction next to it, unless the candidate's
 * answer is right.
 *
 * @public
 */
export type CorrectResponseMode = 'internal' | 'full';

/**
 * The corrections keys a host passes through `configContext` on `qti-test` or `qti-item`.
 *
 * @public
 */
export interface CorrectionConfig {
  /** How `showCorrectResponse(true)` shows the answer key; `internal` when unset. */
  correctResponseMode?: CorrectResponseMode;
}
