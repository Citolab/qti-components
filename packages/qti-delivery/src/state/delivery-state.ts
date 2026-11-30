/**
 * The one source of truth for one candidate in one test: what a resumed test, or a server taking
 * over, needs to carry on. Written only through commands; every context is an input or a view
 * derived from it, and anything derivable (done, can*, scores) is never stored here. Plain JSON,
 * versioned, so a stored state can be read back by a later release (or a .NET port) and refused
 * when it cannot.
 *
 * Experimental (0.x): roadmap 1 fills in the target fields, phase by phase; see
 * `plans/delivery-state.md`.
 */
import { ITEM_LIFECYCLE_STATES } from '../lifecycle/item-lifecycle.js';

import type { ItemLifecycleState } from '../lifecycle/item-lifecycle.js';

export const DELIVERY_STATE_VERSION = 1;

/** QTI's values of the built-in `completionStatus` outcome (info model §2.2.2). */
export const COMPLETION_STATUSES = ['not_attempted', 'unknown', 'incomplete', 'completed'] as const;

export type CompletionStatus = (typeof COMPLETION_STATUSES)[number];

/**
 * One item session. With `with-replacement` selection a single item-ref appears more than once,
 * so a session is keyed by its instance, never by the item-ref identifier alone.
 */
export type ItemInstanceId = string;

export interface ItemDeliveryState {
  /** The `identifier` of the `qti-assessment-item-ref` this instance was selected from. */
  itemRefIdentifier: string;
  /** 1 for the first time the item-ref was selected, 2 for its first clone, and so on. */
  occurrence: number;
  /**
   * The item session's state in QTI's lifecycle (`ITEM_LIFECYCLE_STATES`, roadmap 1 T3d). What the
   * session may do (`itemRules`: the can* answers) is derived from it, never stored.
   */
  lifecycle: ItemLifecycleState;
  /**
   * The attempts the candidate has ended. QTI's `numAttempts` counts an attempt as it begins; this
   * delivery counts it when it ends, as a version 1 `QtiTestState` stores it (`plans/item-lifecycle.md`).
   */
  numAttempts: number;
  /** QTI's built-in `completionStatus`: `not_attempted` until the item is shown. */
  completionStatus: CompletionStatus;
}

export interface DeliveryState {
  version: typeof DELIVERY_STATE_VERSION;
  /**
   * The seed actually used for selection and ordering; the same seed gives the same test on every
   * runtime. On a first start it comes from the host (`qtiContext.seed`); on resume this one wins.
   */
  seed: string | null;
  /** When the test started, in milliseconds since the epoch, read from the injected clock. */
  startedAt: number;
  /** The item instance on screen, or null before the first navigation and after the end. */
  current: ItemInstanceId | null;
  /**
   * Every item instance of the test after selection and ordering, in the order the candidate meets
   * them; written once, when the test starts. Each one is a key of `items`.
   */
  order: ItemInstanceId[];
  /**
   * What test plugins keep, by plugin name: JSON, stored and restored without being read (a
   * plugin reads its own entry).
   */
  plugins: Record<string, unknown>;
  /** One entry per instance in `order`. */
  items: Record<ItemInstanceId, ItemDeliveryState>;
}

/** The instance id of the `occurrence`th selection of an item-ref: `item-3`, `item-3#2`. */
export const itemInstanceId = (itemRefIdentifier: string, occurrence = 1): ItemInstanceId =>
  occurrence === 1 ? itemRefIdentifier : `${itemRefIdentifier}#${occurrence}`;

/**
 * The item-ref and occurrence an instance id names, the inverse of `itemInstanceId`: `item-3#2` is
 * the second selection of `item-3`. Only a suffix `itemInstanceId` writes (`#2` and up) counts; `#`
 * cannot occur in a QTI identifier, so no authored identifier reads as a clone.
 */
export function parseItemInstanceId(id: ItemInstanceId): { itemRefIdentifier: string; occurrence: number } {
  const match = /^(.+)#([1-9]\d*)$/.exec(id);
  const occurrence = match ? Number(match[2]) : 1;
  return match && occurrence >= 2
    ? { itemRefIdentifier: match[1], occurrence }
    : { itemRefIdentifier: id, occurrence: 1 };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Read a stored state back. Throws on a state this release cannot read rather than guessing, so a
 * host never resumes from something half understood: a `RangeError` for another version, a
 * `TypeError` for anything that is not a version 1 state (a missing or mistyped field, an `order`
 * or `current` that names an instance `items` does not have).
 */
export function parseDeliveryState(value: unknown): DeliveryState {
  if (!isRecord(value)) {
    throw new TypeError('A delivery state is an object.');
  }
  const { version } = value;
  if (version !== DELIVERY_STATE_VERSION) {
    throw new RangeError(
      `Delivery state version ${String(version)} is not supported; expected ${DELIVERY_STATE_VERSION}.`
    );
  }
  const { seed, startedAt, current, order, plugins, items } = value;
  const fail = (field: string, expected: string): never => {
    throw new TypeError(`A delivery state's ${field} must be ${expected}.`);
  };
  if (seed !== null && typeof seed !== 'string') fail('seed', 'a string or null');
  if (typeof startedAt !== 'number' || !Number.isFinite(startedAt)) fail('startedAt', 'a number');
  if (!isRecord(items)) fail('items', 'an object');
  for (const [id, item] of Object.entries(items as Record<string, unknown>)) {
    if (!isRecord(item) || typeof item.itemRefIdentifier !== 'string' || !Number.isInteger(item.occurrence)) {
      fail(`items["${id}"]`, 'an object with an itemRefIdentifier and an integer occurrence');
    }
    const session = item as Record<string, unknown>;
    if (!(ITEM_LIFECYCLE_STATES as readonly unknown[]).includes(session.lifecycle)) {
      fail(`items["${id}"].lifecycle`, `one of ${ITEM_LIFECYCLE_STATES.join(', ')}`);
    }
    if (!Number.isInteger(session.numAttempts) || (session.numAttempts as number) < 0) {
      fail(`items["${id}"].numAttempts`, 'a whole number, 0 or more');
    }
    if (!(COMPLETION_STATUSES as readonly unknown[]).includes(session.completionStatus)) {
      fail(`items["${id}"].completionStatus`, `one of ${COMPLETION_STATUSES.join(', ')}`);
    }
  }
  const known = (id: unknown) => typeof id === 'string' && Object.hasOwn(items as object, id);
  if (!Array.isArray(order) || !order.every(known)) fail('order', 'an array of instance ids in items');
  if (current !== null && !known(current)) fail('current', 'null or an instance id in items');
  if (!isRecord(plugins)) fail('plugins', 'an object');
  return value as unknown as DeliveryState;
}
