import {
  dispatchDeclared,
  dispatchTransform as dispatchTransformWith,
  listenDeclared
} from '@qti-components/elements/public-events';

import type { View } from '@qti-components/base';
import type { ItemTransformDetail, PublicEventDeclaration } from '@qti-components/elements/public-events';
import type { QtiTestState } from './types/qti-test-state';
import type { TimeUp } from '@qti-components/delivery';
import type { transformTestApi } from '@qti-components/transformers';

/**
 * The public events of the test. The name tells you it is public: everything here starts with
 * `qc-`; every other event is internal plumbing and may change in any release.
 *
 * Requests are verbs (a host or plugin dispatches them at the test), notifications are past tense
 * (the test dispatches them). All bubble and are composed.
 *
 * The 9.x names (`cito-*`) and the 7.x names (`qti-request-navigation`, `test-end-attempt`, …) are
 * not sent or handled.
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
  /** The same for each item, every time it loads, with the item-ref it is loaded for (always there in a test). */
  'qc-item-transform': CustomEvent<ItemTransformDetail & { itemRef: NonNullable<ItemTransformDetail['itemRef']> }>;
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
  'qc-test-navigate': { kind: 'request', scope: 'test' },
  'qc-test-end-attempt': { kind: 'request', scope: 'test' },
  'qc-test-submit': { kind: 'request', scope: 'test' },
  'qc-test-set-outcomes': { kind: 'request', scope: 'test' },
  'qc-test-update-plugin-state': { kind: 'request', scope: 'test' },
  'qc-test-update-comment': { kind: 'request', scope: 'test' },
  'qc-test-switch-view': { kind: 'request', scope: 'test' },
  'qc-test-submitted': { kind: 'notification', scope: 'test' },
  'qc-test-navigated': { kind: 'notification', scope: 'test' },
  'qc-test-navigation-started': { kind: 'notification', scope: 'test' },
  'qc-test-navigation-failed': { kind: 'notification', scope: 'test' },
  'qc-test-rendered': { kind: 'notification', scope: 'test' },
  'qc-test-loaded': { kind: 'notification', scope: 'test' },
  'qc-test-state-changed': { kind: 'notification', scope: 'test' },
  'qc-test-state-refused': { kind: 'notification', scope: 'test' },
  'qc-test-time-up': { kind: 'notification', scope: 'test' },
  'qc-test-part-submitted': { kind: 'notification', scope: 'test' },
  'qc-test-items-skipped': { kind: 'notification', scope: 'test' },
  'qc-test-end-reached': { kind: 'notification', scope: 'test' },
  'qc-test-transform': { kind: 'notification', scope: 'test' },
  'qc-item-transform': { kind: 'notification', scope: 'item' },
  'qc-item-ref-connected': { kind: 'notification', scope: 'item' }
};

declare global {
  interface HTMLElementEventMap extends PublicEventMap {}
}

/**
 * Dispatch a public event. The detail is always an object.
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
 * Listen for a public event.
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
export function dispatchTransform<K extends 'qc-test-transform' | 'qc-item-transform'>(
  target: EventTarget,
  name: K,
  detail: Omit<PublicEventMap[K]['detail'], 'waitUntil'>
): Promise<void> {
  return dispatchTransformWith<PublicEventMap[K]['detail']>(name, detail, full =>
    dispatchPublic(target, name, full as Parameters<typeof dispatchPublic<K>>[2])
  );
}
