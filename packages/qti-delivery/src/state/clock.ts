/**
 * Where `delivery` reads the time. Passed in, never read from the runtime, so a server can be the
 * only clock a high-stakes test trusts, and a spec can fix the time.
 *
 * @beta
 */
export interface Clock {
  /** Milliseconds since the epoch. */
  now(): number;
}

/**
 * The runtime's own clock, for a browser or server that trusts itself.
 *
 * @beta
 */
export const systemClock: Clock = { now: () => Date.now() };

/**
 * A clock that always answers `time`; for specs and test vectors.
 *
 * @beta
 */
export const fixedClock = (time: number): Clock => ({ now: () => time });

/**
 * A clock that ticks with `local` but reads the server's time: `serverNow` is the server's time
 * (milliseconds since the epoch) at the moment this is called, read for instance from the response
 * that delivered the test. A host whose server is the authority on time passes it to `qtiTest.clock`
 * (decided 2026-12-03, roadmap 1 T5). The offset is fixed at the call; call it again to resync.
 *
 * @beta
 */
export function syncedClock(serverNow: number, local: Clock = systemClock): Clock {
  const offset = serverNow - local.now();
  return { now: () => local.now() + offset };
}
