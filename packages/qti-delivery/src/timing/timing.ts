import type { ItemLifecycleState } from '../lifecycle/item-lifecycle.js';
import type { SectionContent, SectionModel, TestModel, TestPartModel } from '../model/test-model.js';
import type { DeliveryTiming, ItemInstanceId, Stopwatch } from '../state/delivery-state.js';

/**
 * The time spent in the test, its parts, its sections and each item session (roadmap 1 T5; QTI 3
 * info model §2.8.5 and §2.2.2.2), measured, never counted: each level keeps a `Stopwatch`, and a
 * stretch is added from the injected clock when it ends. A timer only checks the limits and repaints
 * the time left, so a throttled tab or a reload neither loses nor doubles time.
 *
 * Experimental (0.x): see `plans/delivery-state.md`.
 */

/**
 * The time on a stopwatch at `now`, in milliseconds; a clock that went back adds nothing.
 *
 * @beta
 */
export const elapsed = ({ spent, since }: Stopwatch, now: number): number =>
  since === null ? spent : spent + Math.max(0, now - since);

const start = (stopwatch: Stopwatch, now: number): Stopwatch =>
  stopwatch.since === null ? { spent: stopwatch.spent, since: now } : stopwatch;

const stop = (stopwatch: Stopwatch, now: number): Stopwatch =>
  stopwatch.since === null ? stopwatch : { spent: elapsed(stopwatch, now), since: null };

const NOT_RUN: Stopwatch = Object.freeze({ spent: 0, since: null });

/**
 * Where an item-ref sits: its test part and its sections, the outermost first.
 *
 * @beta
 */
export interface ItemRefPlace {
  testPart: TestPartModel;
  sections: SectionModel[];
}

/**
 * The part and the sections around an item-ref, or null when the model has no such item-ref.
 *
 * @beta
 */
export function placeOfItemRef(model: TestModel, itemRefIdentifier: string): ItemRefPlace | null {
  const find = (content: SectionContent[], around: SectionModel[]): SectionModel[] | null => {
    for (const child of content) {
      if (child.kind === 'itemRef') {
        if (child.identifier === itemRefIdentifier) return around;
      } else {
        const found = find(child.content, [...around, child]);
        if (found) return found;
      }
    }
    return null;
  };
  for (const testPart of model.testParts) {
    const sections = find(testPart.sections, []);
    if (sections) return { testPart, sections };
  }
  return null;
}

/**
 * What an item session contributes to the timing: a `DeliveryState` item has it, and so has a runtime's own.
 *
 * @beta
 */
export interface TimedItem {
  itemRefIdentifier: string;
  lifecycle: ItemLifecycleState;
  duration: Stopwatch;
}

/**
 * The part of a state the timing functions read and write: a `DeliveryState` is one, and so is a
 * runtime's own record until it keeps a `DeliveryState` (roadmap 1 T8). Each function returns the
 * same shape it was given, with only the stopwatches changed.
 *
 * @beta
 */
export interface TimingState<I extends TimedItem = TimedItem> {
  current: ItemInstanceId | null;
  timing: DeliveryTiming;
  items: Record<ItemInstanceId, I>;
}

/**
 * What `checkpointTiming` and `resumeTiming` read: the stopwatches alone.
 *
 * @beta
 */
export interface StoredTiming {
  timing: DeliveryTiming;
  items: Record<ItemInstanceId, { duration: Stopwatch }>;
}

/**
 * What a delivery knows at an update, besides its state.
 *
 * @beta
 */
export interface FollowTimingInput {
  /** Milliseconds since the epoch, from the injected clock. */
  now: number;
  /**
   * The candidate session runs: the test is open in front of the candidate. False once it ends
   * (the window closed, the test suspended); test, part and section time pause then, as an item's
   * `duration` does (decided 2026-12-01).
   */
  running: boolean;
}

/**
 * The state with each stopwatch running exactly when it should, at `now`: the test, the current
 * item's test part and every section around it while the candidate session runs and an item is
 * current; each item's `duration` while its session is `interacting` (decided 2026-12-01: not in
 * `modalFeedback`). A stopwatch that should stop gets its stretch added; one that should run starts
 * at `now`; the rest are untouched, so following twice changes nothing. Pure.
 *
 * @beta
 */
export function followTiming<S extends TimingState>(
  state: S,
  model: TestModel,
  { now, running }: FollowTimingInput
): S {
  const current = state.current === null ? undefined : state.items[state.current];
  const place = running && current ? placeOfItemRef(model, current.itemRefIdentifier) : null;
  const inTest = running && current !== undefined;
  const runningParts = new Set(place ? [place.testPart.identifier] : []);
  const runningSections = new Set(place?.sections.map(section => section.identifier) ?? []);

  const follow = (stopwatch: Stopwatch, run: boolean) => (run ? start(stopwatch, now) : stop(stopwatch, now));
  const followAll = (record: Record<string, Stopwatch>, run: ReadonlySet<string>) => {
    const followed: Record<string, Stopwatch> = {};
    for (const [identifier, stopwatch] of Object.entries(record))
      followed[identifier] = follow(stopwatch, run.has(identifier));
    for (const identifier of run) followed[identifier] ??= start(NOT_RUN, now);
    return followed;
  };

  const timing: DeliveryTiming = {
    test: follow(state.timing.test, inTest),
    testParts: followAll(state.timing.testParts, runningParts),
    sections: followAll(state.timing.sections, runningSections)
  };
  const items = mapItems(state.items, item => ({
    ...item,
    duration: follow(item.duration, running && item.lifecycle === 'interacting')
  }));
  return { ...state, timing, items };
}

/**
 * The state to store at `now`: every running stretch added to its time and started again at `now`.
 * Read back with `resumeTiming`, a state stored this way loses at most the time since it was stored.
 *
 * @beta
 */
export function checkpointTiming<S extends StoredTiming>(state: S, now: number): S {
  const checkpoint = (stopwatch: Stopwatch) =>
    stopwatch.since === null ? stopwatch : { spent: elapsed(stopwatch, now), since: now };
  return mapStopwatches(state, checkpoint);
}

/**
 * A stored state, read back: each running stretch ends where it was stored, so the time the test was
 * closed never counts (decided 2026-12-01). `followTiming` starts what runs now.
 *
 * @beta
 */
export function resumeTiming<S extends StoredTiming>(state: S): S {
  return mapStopwatches(state, ({ spent }) => ({ spent, since: null }));
}

function mapStopwatches<S extends StoredTiming>(state: S, map: (stopwatch: Stopwatch) => Stopwatch): S {
  const mapRecord = (record: Record<string, Stopwatch>) =>
    Object.fromEntries(Object.entries(record).map(([identifier, stopwatch]) => [identifier, map(stopwatch)]));
  return {
    ...state,
    timing: {
      test: map(state.timing.test),
      testParts: mapRecord(state.timing.testParts),
      sections: mapRecord(state.timing.sections)
    },
    items: mapItems(state.items, item => ({ ...item, duration: map(item.duration) }))
  };
}

function mapItems<I extends { duration: Stopwatch }>(
  items: Record<ItemInstanceId, I>,
  map: (item: I) => I
): Record<ItemInstanceId, I> {
  return Object.fromEntries(Object.entries(items).map(([id, item]) => [id, map(item)]));
}
