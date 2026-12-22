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

/** @beta */
export const DELIVERY_STATE_VERSION = 1;

/**
 * QTI's values of the built-in `completionStatus` outcome (info model §2.2.2).
 *
 * @beta
 */
export const COMPLETION_STATUSES = ['not_attempted', 'unknown', 'incomplete', 'completed'] as const;

/** @beta */
export type CompletionStatus = (typeof COMPLETION_STATUSES)[number];

/**
 * One item session. With `with-replacement` selection a single item-ref appears more than once,
 * so a session is keyed by its instance, never by the item-ref identifier alone.
 *
 * @beta
 */
export type ItemInstanceId = string;

/**
 * Time measured, never counted (roadmap 1 T5): the time of the stretches already ended, plus the
 * moment the running stretch began. A timer only checks limits and repaints; it never adds time, so
 * a throttled tab or a reload neither loses nor doubles any. Milliseconds, from the injected clock.
 *
 * @beta
 */
export interface Stopwatch {
  /** The time of every stretch already ended, in milliseconds. */
  spent: number;
  /** When the running stretch began (milliseconds since the epoch), or null when stopped. */
  since: number | null;
}

/**
 * A stopwatch that has not run.
 *
 * @beta
 */
export const stoppedStopwatch = (): Stopwatch => ({ spent: 0, since: null });

/**
 * The time spent in the test and in each test part and section (QTI 3 info model §2.8.5): all the
 * time the candidate session was in it, navigation included. A part or section has an entry from
 * the first time it is entered.
 *
 * @beta
 */
export interface DeliveryTiming {
  test: Stopwatch;
  testParts: Record<string, Stopwatch>;
  sections: Record<string, Stopwatch>;
}

/**
 * A QTI value as a delivery keeps it: a string, a list of strings for a container, or NULL.
 *
 * @beta
 */
export type DeliveryValue = string | string[] | null;

/**
 * The kinds of item variable a delivery keeps (QTI 3 info model §2.2); `context` for 9.x states.
 *
 * @beta
 */
export const DELIVERY_VARIABLE_TYPES = ['response', 'outcome', 'template', 'context'] as const;

/** @beta */
export type DeliveryVariableType = (typeof DELIVERY_VARIABLE_TYPES)[number];

/**
 * A test outcome's value.
 *
 * @beta
 */
export interface DeliveryOutcome {
  identifier: string;
  value: DeliveryValue;
}

/**
 * An item variable's value. A list in the order the item had them, with the kind when it is known,
 * as `QtiTestState` keeps them: a 9.x state can hold variables without a type, and the order keeps a
 * stored state's JSON the same through a conversion (roadmap 1 T8d).
 *
 * @beta
 */
export interface DeliveryVariable extends DeliveryOutcome {
  type?: DeliveryVariableType;
}

/** @beta */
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
   * delivery counts it when it ends, as a version 1 `QtiTestState` stores it (`plans/delivery-state.md`).
   */
  numAttempts: number;
  /** QTI's built-in `completionStatus`: `not_attempted` until the item is shown. */
  completionStatus: CompletionStatus;
  /**
   * QTI's built-in `duration` (info model §2.2.2.2): the time the session was `interacting`, over
   * all attempts and candidate sessions (decided 2026-12-01, roadmap 1 T5).
   */
  duration: Stopwatch;
  /**
   * The item's variables as they are now (roadmap 1 T8d): what the candidate answered, submitted or
   * not, and what processing set. A resumed test restores these.
   */
  variables: DeliveryVariable[];
  /**
   * The values at the last submission (info model §7.47: "unsubmitted responses are not available
   * during expression evaluation"), or null before the first one. Taken when an attempt ends in an
   * individual part and when a simultaneous part is submitted.
   */
  submitted: DeliveryVariable[] | null;
  /** Opaque per-interaction state by response identifier, e.g. a PCI's `getState()`. */
  interactionState?: Record<string, string | null>;
  /** The candidate's comment on the item (`allow-comment`); not assessed. */
  comment?: string;
  /**
   * In a part with simultaneous submission: the outcomes the item's response processing gave its
   * responses in the background, held until the part is submitted, when they become the item's
   * outcomes (QTI 3 info model §2.8.2; `plans/qti-decisions.md` Q-3). Absent elsewhere.
   */
  pendingOutcomes?: DeliveryOutcome[];
  /** The candidate changed an answer since the last ended attempt, or before the first; absent when not. */
  changed?: boolean;
  /**
   * An externally scored item (`external-scored`): whether its `SCORE` was set from outside since the
   * answer or the attempt it is for. Absent for an item that scores itself, or was not fetched yet.
   */
  graded?: boolean;
}

/** @beta */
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
  /** The time spent in the test, its parts and its sections (roadmap 1 T5). */
  timing: DeliveryTiming;
  /** The test outcomes, set by the test's outcome processing (roadmap 1 T8d). */
  outcomes: DeliveryOutcome[];
  /**
   * What test plugins keep, by plugin name: JSON, stored and restored without being read (a
   * plugin reads its own entry).
   */
  plugins: Record<string, unknown>;
  /**
   * The test parts with simultaneous submission that were handed in, by test-part identifier: set by
   * the whole-part hand-in, or by a time limit that ends the part (`plans/qti-decisions.md` Q-8, #558).
   * Absent until one is; a part never handed in is not listed. Only a simultaneous part is ever listed.
   */
  submittedParts?: string[];
  /** One entry per instance in `order`. */
  items: Record<ItemInstanceId, ItemDeliveryState>;
}

/**
 * The instance id of the `occurrence`th selection of an item-ref: `item-3`, `item-3#2`.
 *
 * @beta
 */
export const itemInstanceId = (itemRefIdentifier: string, occurrence = 1): ItemInstanceId =>
  occurrence === 1 ? itemRefIdentifier : `${itemRefIdentifier}#${occurrence}`;

/**
 * The item-ref and occurrence an instance id names, the inverse of `itemInstanceId`: `item-3#2` is
 * the second selection of `item-3`. Only a suffix `itemInstanceId` writes (`#2` and up) counts; `#`
 * cannot occur in a QTI identifier, so no authored identifier reads as a clone.
 *
 * @beta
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

const isTime = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;

const isStopwatch = (value: unknown): value is Stopwatch =>
  isRecord(value) && isTime(value.spent) && (value.since === null || isTime(value.since));

const isValue = (value: unknown): value is DeliveryValue =>
  value === null || typeof value === 'string' || (Array.isArray(value) && value.every(v => typeof v === 'string'));

const isOutcome = (value: unknown): value is DeliveryOutcome =>
  isRecord(value) && typeof value.identifier === 'string' && isValue(value.value);

const isVariable = (value: unknown): value is DeliveryVariable =>
  isOutcome(value) &&
  ((value as DeliveryVariable).type === undefined ||
    (DELIVERY_VARIABLE_TYPES as readonly unknown[]).includes((value as DeliveryVariable).type));

const isVariables = (value: unknown): value is DeliveryVariable[] => Array.isArray(value) && value.every(isVariable);

/**
 * Read a stored state back. Throws on a state this release cannot read rather than guessing, so a
 * host never resumes from something half understood: a `RangeError` for another version, a
 * `TypeError` for anything that is not a version 1 state (a missing or mistyped field, an `order`
 * or `current` that names an instance `items` does not have).
 *
 * @beta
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
  const { seed, startedAt, current, order, timing, plugins, items } = value;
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
    if (!isStopwatch(session.duration)) fail(`items["${id}"].duration`, 'a stopwatch');
    if (!isVariables(session.variables)) {
      fail(`items["${id}"].variables`, 'an array of { identifier, type?, value } with string, string[] or null values');
    }
    if (session.submitted !== null && !isVariables(session.submitted)) {
      fail(`items["${id}"].submitted`, 'null or an array of variables');
    }
    const { interactionState, comment, pendingOutcomes, changed, graded } = session;
    if (
      interactionState !== undefined &&
      !(isRecord(interactionState) && Object.values(interactionState).every(v => v === null || typeof v === 'string'))
    ) {
      fail(`items["${id}"].interactionState`, 'an object of strings or null');
    }
    if (comment !== undefined && typeof comment !== 'string') fail(`items["${id}"].comment`, 'a string');
    if (changed !== undefined && typeof changed !== 'boolean') fail(`items["${id}"].changed`, 'a boolean');
    if (graded !== undefined && typeof graded !== 'boolean') fail(`items["${id}"].graded`, 'a boolean');
    if (pendingOutcomes !== undefined && !(Array.isArray(pendingOutcomes) && pendingOutcomes.every(isOutcome))) {
      fail(`items["${id}"].pendingOutcomes`, 'an array of { identifier, value } with string, string[] or null values');
    }
  }
  if (!Array.isArray(value.outcomes) || !value.outcomes.every(isOutcome)) {
    fail('outcomes', 'an array of { identifier, value } with string, string[] or null values');
  }
  const stopwatches = (record: unknown) => isRecord(record) && Object.values(record).every(isStopwatch);
  if (
    !isRecord(timing) ||
    !isStopwatch(timing.test) ||
    !stopwatches(timing.testParts) ||
    !stopwatches(timing.sections)
  ) {
    fail('timing', 'an object with a stopwatch for the test and records of stopwatches for testParts and sections');
  }
  const known = (id: unknown) => typeof id === 'string' && Object.hasOwn(items as object, id);
  if (!Array.isArray(order) || !order.every(known)) fail('order', 'an array of instance ids in items');
  if (current !== null && !known(current)) fail('current', 'null or an instance id in items');
  if (!isRecord(plugins)) fail('plugins', 'an object');
  const { submittedParts } = value;
  if (
    submittedParts !== undefined &&
    !(Array.isArray(submittedParts) && submittedParts.every(p => typeof p === 'string'))
  ) {
    fail('submittedParts', 'an array of test part identifiers');
  }
  return value as unknown as DeliveryState;
}
