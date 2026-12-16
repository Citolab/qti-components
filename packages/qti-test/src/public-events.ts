import { dispatchDeclared, listenDeclared } from '@qti-components/elements/public-events';

import type { View } from '@qti-components/base';
import type { PublicEventDeclaration } from '@qti-components/elements/public-events';
import type { QtiTestState } from './types/qti-test-state';
import type { TimeUp } from '@qti-components/delivery';
import type { transformItemApi, transformTestApi } from '@qti-components/transformers';

/**
 * The public events of the test. The name tells you it is public: everything here starts with
 * `qc-`; every other event is internal plumbing and may change in any release.
 *
 * Requests are verbs (a host or plugin dispatches them at the test), notifications are past tense
 * (the test dispatches them). All bubble and are composed.
 *
 * `deprecated` is the `cito-` name this event had in 9.x; an event new in 10.0 has none. One helper
 * (`dispatchPublic`, `listenPublic`) sends or handles both names until the next major, then the field
 * goes. The 7.x names (`qti-request-navigation`, `test-end-attempt`, `on-test-switch-view`, …) are no
 * longer sent or handled.
 *
 * @public
 */
export interface NavigationTarget {
  type: 'item' | 'section';
  id: string;
}

/** @public */
export interface NavigationFailure {
  message: string;
  details?: unknown;
  itemId?: string;
  sectionId?: string;
}

/**
 * The detail of `qc-test-transform`: the test's XML is loaded and not rendered yet.
 *
 * @public
 */
export interface TestTransformDetail {
  /** The loaded test. Its methods change the XML in place: every listener works on the same test. */
  transformer: transformTestApi;
  /**
   * Waits for `work` before the test renders. Call it in the listener itself, not after an `await`.
   * When `work` rejects the test does not render, as when its file does not load.
   */
  waitUntil: (work: PromiseLike<unknown>) => void;
}

/**
 * The detail of `qc-item-transform`: an item's XML is loaded and not rendered yet.
 *
 * @public
 */
export interface ItemTransformDetail {
  /**
   * The loaded item. Its methods change the XML in place: every listener works on the same item. To
   * replace the whole document, `parse()` the new XML and then set the item's folder with `path()`.
   */
  transformer: transformItemApi;
  /** The item-ref the item is loaded for: its `identifier`, `href` and `category`. */
  itemRef: HTMLElementTagNameMap['qti-assessment-item-ref'];
  /**
   * Waits for `work` before the item renders. Call it in the listener itself, not after an `await`.
   * When `work` rejects the item does not render, as when its file does not load.
   */
  waitUntil: (work: PromiseLike<unknown>) => void;
}

/**
 * The detail of `qc-test-state-refused`.
 *
 * @public
 */
export interface StateRefusal {
  /** Why the state was not read. */
  message: string;
  /** The value that was assigned to `state`, as given. */
  state: unknown;
}

/** @public */
export interface PublicEventMap {
  'qc-test-navigate': CustomEvent<NavigationTarget>;
  /**
   * Ends an attempt: processes the response of the item-ref `itemId`, or, without it, of the item on
   * screen. `<test-end-attempt>` sends the `itemId` of the item it is stamped into or names.
   */
  'qc-test-end-attempt': CustomEvent<{ itemId?: string }>;
  /** Scores the test: resets its outcomes to their defaults, runs outcome processing, then `qc-test-submitted`. */
  'qc-test-submit': CustomEvent<Record<string, never>>;
  /**
   * Applies outcomes, as `setOutcomes(outcomes, itemId?)` does: without `itemId` the test's own, with
   * it that item's. For a plugin; a host calls the method.
   */
  'qc-test-set-outcomes': CustomEvent<{
    outcomes: { identifier: string; value: string | string[] | null | undefined }[];
    itemId?: string;
  }>;
  /** @deprecated Send `qc-test-set-outcomes`. Honoured until 11; warns once. */
  'qc-test-update-outcome': CustomEvent<{
    assessmentItemRefId: string;
    outcomeVariableId: string;
    value: number | string;
  }>;
  'qc-test-switch-view': CustomEvent<View>;
  /** `value` is JSON; `null` or `undefined` removes the plugin's entry. */
  'qc-test-update-plugin-state': CustomEvent<{ plugin: string; value: unknown }>;
  /**
   * Sets the candidate's comment on the item-ref `itemId` (`null` clears it), kept in the item's
   * state and in `QtiTestState`. Refused, with a warning, unless the item's `allow-comment` allows
   * it and its session is interacting (`rules.mayComment`). Send it from inside `<test-navigation>`.
   */
  'qc-test-update-comment': CustomEvent<{ itemId: string; comment: string | null }>;
  /** Outcome processing ran after a submit: read the test outcomes now. */
  'qc-test-submitted': CustomEvent<Record<string, never>>;
  /**
   * A test part with simultaneous submission was submitted (QTI 3 info model §2.8.2): each item the
   * candidate opened has its one attempt ended and its session closed, with the outcomes its responses
   * scored. Sent before the test's outcome processing; a server may score the part itself.
   */
  'qc-test-part-submitted': CustomEvent<{ testPart: string; items: string[] }>;
  'qc-test-navigated': CustomEvent<NavigationTarget>;
  'qc-test-navigation-started': CustomEvent<NavigationTarget>;
  'qc-test-navigation-failed': CustomEvent<NavigationFailure>;
  'qc-test-rendered': CustomEvent<{ identifier: string; element: Element }[]>;
  /** The `qti-assessment-test` element, named by its tag: importing it would be a cycle (see the item's map). */
  'qc-test-loaded': CustomEvent<HTMLElementTagNameMap['qti-assessment-test']>;
  /**
   * The test's XML is loaded and not rendered yet, its sections selected and shuffled. Change it
   * through `detail.transformer`, with `detail.waitUntil(promise)` for work that takes time. Not
   * cancelable: the changes of every listener add up. Add the listener before the test loads, where
   * you set `src`.
   */
  'qc-test-transform': CustomEvent<TestTransformDetail>;
  /** The same for each item, every time it loads, with the item-ref it is loaded for. */
  'qc-item-transform': CustomEvent<ItemTransformDetail>;
  'qc-test-state-changed': CustomEvent<QtiTestState>;
  /** A value assigned to `state` could not be read and was ignored: the test goes on without it. */
  'qc-test-state-refused': CustomEvent<StateRefusal>;
  /**
   * A time limit ran out: `max-time` of the test, a test part, a section or an item instance (`scope`
   * and `identifier`), without `allow-late-submission`. The test has scored the item on screen as it
   * stood and closed every item session under it; it does not submit the test or block the screen,
   * that is the host's (or `<test-time-up>`'s). Once per level while the page lives, and again after
   * a state whose time was up is restored. An expired limit with `allow-late-submission` sends
   * nothing: `computedContext` reports it `late`.
   */
  'qc-test-time-up': CustomEvent<TimeUp>;
  'qc-test-items-skipped': CustomEvent<{ ids: string[] }>;
  'qc-test-end-reached': CustomEvent<Record<string, never>>;
  'qc-item-ref-connected': CustomEvent<{ identifier: string; href: string; category: string }>;
}

/** @public */
export type PublicEventName = keyof PublicEventMap;

/** @internal */
export const PUBLIC_EVENTS: Record<PublicEventName, PublicEventDeclaration> = {
  'qc-test-navigate': { kind: 'request', scope: 'test', deprecated: 'cito-test-navigate' },
  'qc-test-end-attempt': { kind: 'request', scope: 'test', deprecated: 'cito-test-end-attempt' },
  'qc-test-submit': { kind: 'request', scope: 'test', deprecated: 'cito-test-submit' },
  // New in 10.0, so it has no cito- name.
  'qc-test-set-outcomes': { kind: 'request', scope: 'test' },
  'qc-test-update-outcome': { kind: 'request', scope: 'test', deprecated: 'cito-test-update-outcome' },
  'qc-test-update-plugin-state': { kind: 'request', scope: 'test', deprecated: 'cito-test-update-plugin-state' },
  'qc-test-update-comment': { kind: 'request', scope: 'test' },
  'qc-test-switch-view': { kind: 'request', scope: 'test', deprecated: 'cito-test-switch-view' },
  'qc-test-submitted': { kind: 'notification', scope: 'test', deprecated: 'cito-test-submitted' },
  'qc-test-navigated': { kind: 'notification', scope: 'test', deprecated: 'cito-test-navigated' },
  'qc-test-navigation-started': { kind: 'notification', scope: 'test', deprecated: 'cito-test-navigation-started' },
  'qc-test-navigation-failed': { kind: 'notification', scope: 'test', deprecated: 'cito-test-navigation-failed' },
  'qc-test-rendered': { kind: 'notification', scope: 'test', deprecated: 'cito-test-rendered' },
  'qc-test-loaded': { kind: 'notification', scope: 'test', deprecated: 'cito-test-loaded' },
  'qc-test-state-changed': { kind: 'notification', scope: 'test', deprecated: 'cito-test-state-changed' },
  // New in 10.0, so it has no cito- name.
  'qc-test-state-refused': { kind: 'notification', scope: 'test' },
  // New in 10.0, so it has no cito- name.
  'qc-test-time-up': { kind: 'notification', scope: 'test' },
  // New in 10.0, so it has no cito- name.
  'qc-test-part-submitted': { kind: 'notification', scope: 'test' },
  'qc-test-items-skipped': { kind: 'notification', scope: 'test', deprecated: 'cito-test-items-skipped' },
  'qc-test-end-reached': { kind: 'notification', scope: 'test', deprecated: 'cito-test-end-reached' },
  // New in 10.0, so they have no cito- name: they replace the two `postLoad…TransformCallback`s.
  'qc-test-transform': { kind: 'notification', scope: 'test' },
  'qc-item-transform': { kind: 'notification', scope: 'item' },
  'qc-item-ref-connected': { kind: 'notification', scope: 'item', deprecated: 'cito-item-ref-connected' }
};

declare global {
  interface HTMLElementEventMap extends PublicEventMap {}
}

/**
 * Dispatch a public event, and its deprecated name with the same `detail` object. The detail is
 * always an object so `listenPublic` can tell the two apart from one dispatch.
 *
 * @internal
 */
export function dispatchPublic<K extends PublicEventName>(
  target: EventTarget,
  name: K,
  detail: PublicEventMap[K] extends CustomEvent<infer D> ? D : never
): void {
  dispatchDeclared(target, PUBLIC_EVENTS, name, detail);
}

/**
 * Listen for a public event and its deprecated name; the handler runs once for a sender that
 * dispatched both. See `listenDeclared`.
 *
 * @internal
 */
export function listenPublic<K extends PublicEventName>(
  target: EventTarget,
  name: K,
  handler: (e: PublicEventMap[K]) => void
): void {
  listenDeclared(target, PUBLIC_EVENTS, name, handler as (e: Event) => void);
}

/**
 * Dispatch a transform event and wait for the work its listeners hand to `waitUntil`, also work
 * handed over while waiting. Rejects when any of it does. `waitUntil` throws once the wait is over:
 * the XML is rendered by then, so the change would be lost without a word.
 *
 * @internal
 */
export async function dispatchTransform<K extends 'qc-test-transform' | 'qc-item-transform'>(
  target: EventTarget,
  name: K,
  detail: Omit<PublicEventMap[K]['detail'], 'waitUntil'>
): Promise<void> {
  let pending: PromiseLike<unknown>[] = [];
  let done = false;
  const waitUntil = (work: PromiseLike<unknown>) => {
    if (done) throw new Error(`[qti-components] ${name}: call waitUntil() in the listener itself, not after an await.`);
    pending.push(work);
  };
  dispatchPublic(target, name, { ...detail, waitUntil } as Parameters<typeof dispatchPublic<K>>[2]);
  try {
    while (pending.length) {
      const work = pending;
      pending = [];
      await Promise.all(work);
    }
  } finally {
    done = true;
  }
}
