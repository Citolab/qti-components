import { dispatchDeclared, listenDeclared } from '@qti-components/elements/public-events';

import type { PublicEventDeclaration } from '@qti-components/elements/public-events';
import type { CorrectResponseMode } from './context/correction-config';

/**
 * The detail of `qc-item-show-correct-response`.
 *
 * @public
 */
export interface ShowCorrectResponseRequest {
  show: boolean;
  /** How the answer key shows (`correctResponseMode` of `configContext`); unchanged when absent. */
  mode?: CorrectResponseMode;
}

/**
 * The requests the correction controls (`item-show-correct-response`, …) send to the corrections'
 * `<qti-item>`. All start with `qc-`, bubble and are composed.
 *
 * @public
 */
export interface PublicCorrectionEventMap {
  /** Request: show or hide the answer key, as `showCorrectResponse(show)`; `mode` switches the mode first. */
  'qc-item-show-correct-response': CustomEvent<ShowCorrectResponseRequest>;
  /** Request: mark the candidate's answers or take the marks away, as `showCandidateCorrection(show)`. */
  'qc-item-show-candidate-correction': CustomEvent<{ show: boolean }>;
}

/** @public */
export type PublicCorrectionEventName = keyof PublicCorrectionEventMap;

/** @internal */
export const PUBLIC_CORRECTION_EVENTS: Record<PublicCorrectionEventName, PublicEventDeclaration> = {
  'qc-item-show-correct-response': { kind: 'request', scope: 'item' },
  'qc-item-show-candidate-correction': { kind: 'request', scope: 'item' }
};

declare global {
  interface HTMLElementEventMap extends PublicCorrectionEventMap {}
}

/** @internal */
export function dispatchCorrectionEvent<K extends PublicCorrectionEventName>(
  target: EventTarget,
  name: K,
  detail: PublicCorrectionEventMap[K] extends CustomEvent<infer D> ? D : never
): boolean {
  return dispatchDeclared(target, PUBLIC_CORRECTION_EVENTS, name, detail);
}

/** @internal */
export function listenCorrectionEvent<K extends PublicCorrectionEventName>(
  target: EventTarget,
  name: K,
  handler: (e: PublicCorrectionEventMap[K]) => void
): void {
  listenDeclared(target, PUBLIC_CORRECTION_EVENTS, name, handler as (e: Event) => void);
}
