import { itemRefsInOrder, sectionsInOrder } from '../model/test-model.js';
import { elapsed } from './timing.js';

import type { TestModel, TimeLimits } from '../model/test-model.js';
import type { ItemInstanceId, Stopwatch } from '../state/delivery-state.js';
import type { TimedItem, TimingState } from './timing.js';

/** What `timeLimitRules` reads: the stopwatches, and each instance's item-ref in the order of the test. */
export interface TimeLimitInput {
  timing: TimingState['timing'];
  /** Every item instance, in the order of the test. */
  order: readonly ItemInstanceId[];
  items: Record<ItemInstanceId, Pick<TimedItem, 'itemRefIdentifier' | 'duration'>>;
}

/**
 * Where one level stands against its `qti-time-limits` (QTI 3 info model §7.40, §2.8.5), in seconds.
 * Derived from the model and the state at a moment, never stored.
 *
 * Experimental (0.x): roadmap 1 T5.
 */
export interface TimeLimitState {
  /**
   * The minimum time, or null when none is declared or it does not apply: on a section or an
   * item-ref only in a linear part (§2.8.5). Reported only; nothing is refused (decided 2026-12-01).
   */
  minTime: number | null;
  maxTime: number | null;
  allowLateSubmission: boolean;
  /** The time spent so far: an item's `duration`, or all the time spent in a section, part or test. */
  spent: number;
  /** Seconds left before `maxTime`, never below 0; null without `maxTime`. */
  remaining: number | null;
  /** `spent` has reached `maxTime`. */
  expired: boolean;
  /**
   * Expired without `allow-late-submission`: what it limits ends (the item session, or every item
   * session in the section, part or test).
   */
  timeUp: boolean;
  /**
   * Expired with `allow-late-submission`: nothing ends, and a response given now is late (decided
   * 2026-12-01); the host decides what that means.
   */
  late: boolean;
  /** `spent` has reached `minTime`, or there is no `minTime` that applies. */
  minTimeMet: boolean;
}

/** The answers for each level that declares `qti-time-limits`; a level without one has no entry. */
export interface TimeLimitAnswers {
  test?: TimeLimitState;
  /** By test part identifier. */
  testParts: Record<string, TimeLimitState>;
  /** By section identifier. */
  sections: Record<string, TimeLimitState>;
  /** By item instance: each instance of an item-ref selected more than once has a limit of its own. */
  items: Record<string, TimeLimitState>;
}

const NOT_RUN: Stopwatch = { spent: 0, since: null };

function answer(limits: TimeLimits, stopwatch: Stopwatch, now: number, minTimeApplies: boolean): TimeLimitState {
  const spentMs = elapsed(stopwatch, now);
  const minTime = minTimeApplies ? limits.minTime : null;
  const { maxTime, allowLateSubmission } = limits;
  const expired = maxTime !== null && spentMs >= maxTime * 1000;
  return {
    minTime,
    maxTime,
    allowLateSubmission,
    spent: spentMs / 1000,
    remaining: maxTime === null ? null : Math.max(0, maxTime * 1000 - spentMs) / 1000,
    expired,
    timeUp: expired && !allowLateSubmission,
    late: expired && allowLateSubmission,
    minTimeMet: minTime === null || spentMs >= minTime * 1000
  };
}

/**
 * Each declared time limit against the time spent at `now`. `min-time` applies always on the test
 * and a part, and on a section or item-ref only in a linear part (info model §2.8.5). Pure.
 */
export function timeLimitRules(model: TestModel, state: TimeLimitInput, now: number): TimeLimitAnswers {
  const answers: TimeLimitAnswers = { testParts: {}, sections: {}, items: {} };
  if (model.timeLimits) answers.test = answer(model.timeLimits, state.timing.test, now, true);
  for (const testPart of model.testParts) {
    const linear = testPart.navigationMode === 'linear';
    if (testPart.timeLimits) {
      const stopwatch = state.timing.testParts[testPart.identifier] ?? NOT_RUN;
      answers.testParts[testPart.identifier] = answer(testPart.timeLimits, stopwatch, now, true);
    }
    for (const section of sectionsInOrder(testPart.sections)) {
      if (!section.timeLimits) continue;
      const stopwatch = state.timing.sections[section.identifier] ?? NOT_RUN;
      answers.sections[section.identifier] = answer(section.timeLimits, stopwatch, now, linear);
    }
    const limitedItemRefs = new Map(
      itemRefsInOrder(testPart.sections).flatMap(itemRef =>
        itemRef.timeLimits ? [[itemRef.identifier, itemRef.timeLimits] as const] : []
      )
    );
    for (const id of state.order) {
      const item = state.items[id];
      const limits = item && limitedItemRefs.get(item.itemRefIdentifier);
      if (limits) answers.items[id] = answer(limits, item.duration, now, linear);
    }
  }
  return answers;
}
