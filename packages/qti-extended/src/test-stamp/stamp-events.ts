import type { StampContext } from './stamp-context.js';

/**
 * The event `<test-stamp>` sends, declared here so its name is checked (`./stamp-events.spec.ts`).
 * Sent after every update of its view, with the view as `detail`; it bubbles and is not composed.
 */
export const STAMP_EVENTS = {
  'qc-stamp-context-updated': { kind: 'notification' }
} as const;

export type StampEventName = keyof typeof STAMP_EVENTS;

/** Send a stamp event. */
export function dispatchStampEvent(target: EventTarget, name: StampEventName, detail: StampContext): void {
  target.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
}
