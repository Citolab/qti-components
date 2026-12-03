import { describe, expect, it } from 'vitest';

import { syncedClock } from './clock';

import type { Clock } from './clock';

/* Runs in the `node` vitest project. */
describe('syncedClock', () => {
  const local = (start: number) => {
    let time = start;
    return { clock: { now: () => time } satisfies Clock, advance: (ms: number) => (time += ms) };
  };

  it("reads the server's time from the moment it is made", () => {
    const { clock } = local(1_000);
    expect(syncedClock(50_000, clock).now()).toBe(50_000);
  });

  it('ticks with the local clock', () => {
    const { clock, advance } = local(1_000);
    const synced = syncedClock(50_000, clock);
    advance(2_500);
    expect(synced.now()).toBe(52_500);
  });

  it('works for a server behind the local clock too', () => {
    const { clock, advance } = local(90_000);
    const synced = syncedClock(60_000, clock);
    advance(1_000);
    expect(synced.now()).toBe(61_000);
  });
});
