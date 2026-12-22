import { DOMParser } from '@xmldom/xmldom';
import { describe, expect, it } from 'vitest';

import { buildTestModel } from '../model/test-model';
import vectors from '../vectors/timing.vectors.json';
import { closedByTimeUp, timeLimitRules, timeUps } from './time-limits';
import { checkpointTiming, elapsed, followTiming, resumeTiming } from './timing';

import type { TimeUpAnswers } from './time-limits';
import type { XmlElement } from '../model/xml-node';
import type { DeliveryState, Stopwatch } from '../state/delivery-state';

const modelOf = (xml: string) =>
  buildTestModel(
    new DOMParser().parseFromString(
      xml in vectors.models ? vectors.models[xml as keyof typeof vectors.models] : xml,
      'text/xml'
    ).documentElement as unknown as XmlElement
  );

const durations = (state: DeliveryState) =>
  Object.fromEntries(Object.entries(state.items).map(([id, item]) => [id, item.duration]));

/* Runs in the `node` vitest project. A .NET port runs the same vectors. */
describe('followTiming (test vectors)', () => {
  it.each(vectors.follow)('$name', ({ xml, state, now, running, expect: expected }) => {
    const followed = followTiming(state as DeliveryState, modelOf(xml), { now, running });
    expect(followed.timing).toEqual(expected.timing);
    expect(durations(followed)).toEqual(expected.durations);
  });
});

describe('checkpointTiming (test vectors)', () => {
  it.each(vectors.checkpoint)('$name', ({ state, now, expect: expected }) => {
    const stored = checkpointTiming(state as DeliveryState, now);
    expect(stored.timing).toEqual(expected.timing);
    expect(durations(stored)).toEqual(expected.durations);
  });
});

describe('resumeTiming (test vectors)', () => {
  it.each(vectors.resume)('$name', ({ state, expect: expected }) => {
    const resumed = resumeTiming(state as DeliveryState);
    expect(resumed.timing).toEqual(expected.timing);
    expect(durations(resumed)).toEqual(expected.durations);
  });
});

describe('timeLimitRules (test vectors)', () => {
  it.each(vectors.timeLimits)('$name', ({ xml, state, now, expect: expected }) => {
    expect(timeLimitRules(modelOf(xml), state as DeliveryState, now)).toEqual(expected);
  });
});

describe('timing', () => {
  const running: Stopwatch = { spent: 2000, since: 1000 };

  it('reads the running stretch from the clock', () => {
    expect(elapsed(running, 4000)).toBe(5000);
    expect(elapsed({ spent: 2000, since: null }, 4000)).toBe(2000);
  });

  it('never counts back when the clock goes back', () => {
    expect(elapsed(running, 500)).toBe(2000);
  });

  it("follows a runtime's own record, not only a DeliveryState, and keeps its other fields", () => {
    const record = {
      current: 'i1',
      timing: { test: { spent: 0, since: null }, testParts: {}, sections: {} },
      items: {
        i1: {
          itemRefIdentifier: 'i1',
          lifecycle: 'interacting' as const,
          duration: { spent: 0, since: null },
          extra: 1
        }
      },
      other: 'kept'
    };
    const followed = followTiming(record, modelOf('A'), { now: 1000, running: true });
    expect(followed.other).toBe('kept');
    expect(followed.items.i1).toEqual({ ...record.items.i1, duration: { spent: 0, since: 1000 } });
    expect(followed.timing.sections).toEqual({ s1: { spent: 0, since: 1000 }, s1a: { spent: 0, since: 1000 } });
  });

  it('leaves the state it was given alone', () => {
    const state = vectors.follow[0].state as DeliveryState;
    const before = JSON.stringify(state);
    followTiming(state, modelOf('A'), { now: 5000, running: true });
    checkpointTiming(state, 5000);
    resumeTiming(state);
    expect(JSON.stringify(state)).toBe(before);
  });
});

describe('closedByTimeUp and timeUps (test vectors)', () => {
  it.each(vectors.timeUp)('$name', ({ xml, state, answers, expect: expected }) => {
    const model = modelOf(xml);
    expect(closedByTimeUp(model, state, answers as TimeUpAnswers)).toEqual(expected.closed);
    expect(timeUps(model, answers as TimeUpAnswers)).toEqual(expected.timeUps);
  });
});
