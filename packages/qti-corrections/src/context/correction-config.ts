/**
 * Presentation policy understood by correction-capable elements.
 *
 * @internal
 */
export type CorrectResponseMode = 'internal' | 'full';

/** @internal */
export interface CorrectionConfig {
  correctResponseMode?: CorrectResponseMode;
  fullCorrectResponseOnlyWhenIncorrect?: boolean;
}
