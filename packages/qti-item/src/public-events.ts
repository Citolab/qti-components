import { dispatchDeclared, listenDeclared } from '@qti-components/elements/public-events';

import type { View } from '@qti-components/base';
import type { ItemTransformDetail, PublicEventDeclaration } from '@qti-components/elements/public-events';

/**
 * The detail of `qc-item-load-failed`: the item's XML could not be loaded or parsed.
 *
 * @public
 */
export interface ItemLoadFailure {
  /** The URL that was loaded, or `null` for XML set through `xml`. */
  src: string | null;
  message: string;
}

/**
 * The public events of `<qti-item>` that the item itself does not send: the load, and the requests
 * a control beside the item sends to it. The item's own events are in `@qti-components/elements`
 * (`PublicItemEventMap`). All start with `qc-`, bubble and are composed.
 *
 * @public
 */
export interface PublicQtiItemEventMap {
  /**
   * The item XML loaded, before it renders, every time it loads. Change it through
   * `detail.transformer`, with `detail.waitUntil(promise)` for work that takes time. Not cancelable:
   * the changes of every listener add up. Add the listener before you set `src` or `xml`. A test
   * sends it too, with the item-ref in `detail.itemRef`.
   */
  'qc-item-transform': CustomEvent<ItemTransformDetail>;
  /** The XML could not be loaded or parsed, or a transform listener's work failed: nothing renders. */
  'qc-item-load-failed': CustomEvent<ItemLoadFailure>;
  /** Request: end the attempt, as `endAttempt()`. */
  'qc-item-end-attempt': CustomEvent<Record<string, never>>;
  /** Request: show the item to another audience, as setting `view`. */
  'qc-item-switch-view': CustomEvent<{ view: View }>;
}

/** @public */
export type PublicQtiItemEventName = keyof PublicQtiItemEventMap;

/** @internal */
export const PUBLIC_QTI_ITEM_EVENTS: Record<PublicQtiItemEventName, PublicEventDeclaration> = {
  'qc-item-transform': { kind: 'notification', scope: 'item' },
  'qc-item-load-failed': { kind: 'notification', scope: 'item' },
  'qc-item-end-attempt': { kind: 'request', scope: 'item' },
  'qc-item-switch-view': { kind: 'request', scope: 'item' }
};

declare global {
  interface HTMLElementEventMap extends PublicQtiItemEventMap {}
}

/** @internal */
export function dispatchQtiItemEvent<K extends PublicQtiItemEventName>(
  target: EventTarget,
  name: K,
  detail: PublicQtiItemEventMap[K] extends CustomEvent<infer D> ? D : never
): boolean {
  return dispatchDeclared(target, PUBLIC_QTI_ITEM_EVENTS, name, detail);
}

/** @internal */
export function listenQtiItemEvent<K extends PublicQtiItemEventName>(
  target: EventTarget,
  name: K,
  handler: (e: PublicQtiItemEventMap[K]) => void
): void {
  listenDeclared(target, PUBLIC_QTI_ITEM_EVENTS, name, handler as (e: Event) => void);
}
