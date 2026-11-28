import { describe, expect, it } from 'vitest';

import vectors from '../vectors/item-lifecycle.vectors.json';
import { endItemAttempt, followItemSession } from './item-session';

import type { ItemSession, ItemSessionFacts } from './item-session';

/* Runs in the `node` vitest project. A .NET port runs the same vectors. */
describe('followItemSession (test vectors)', () => {
  it.each(vectors.follow)('$name', ({ previous, facts, session }) => {
    expect(followItemSession((previous ?? undefined) as ItemSession | undefined, facts as ItemSessionFacts)).toEqual(
      session
    );
  });
});

describe('endItemAttempt (test vectors)', () => {
  it.each(vectors.endAttempt)('$name', ({ previous, facts, session }) => {
    expect(endItemAttempt((previous ?? undefined) as ItemSession | undefined, facts as ItemSessionFacts)).toEqual(
      session
    );
  });
});
