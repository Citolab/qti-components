import type { StampContext } from './stamp-context.js';

/**
 * The event `<test-stamp>` sends, declared here so its name and alias are checked
 * (`./stamp-events.spec.ts`). Sent after every update of its view, with
 * the view as `detail`; it bubbles and is not composed. The old name is sent next to it for one
 * major.
 */
export const STAMP_EVENTS = {
  'qc-stamp-context-updated': { kind: 'notification', deprecated: 'qti-stamp-context-updated' }
} as const;

export type StampEventName = keyof typeof STAMP_EVENTS;

/** Send a stamp event under its name and its deprecated alias. */
export function dispatchStampEvent(target: EventTarget, name: StampEventName, detail: StampContext): void {
  target.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
  target.dispatchEvent(new CustomEvent(STAMP_EVENTS[name].deprecated, { detail, bubbles: true }));
}
