import { describe, expect, it } from 'vitest';

import vectors from '../vectors/item-lifecycle.vectors.json';
import { endItemAttempt, followItemSession, showItemSolution } from './item-session';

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

describe('showItemSolution', () => {
  const facts = (showSolution: boolean): ItemSessionFacts => ({
    sessionControl: { maxAttempts: 1, allowReview: true, showSolution },
    adaptive: false,
    numAttempts: 1,
    completionStatus: 'completed',
    navigationMode: 'nonlinear',
    submissionMode: 'individual',
    presented: true,
    passed: false
  });
  const session = (state: ItemSession['state']): ItemSession => ({ state, numAttempts: 1, adaptive: false });

  it('enters the solution state from closed when show-solution is true', () => {
    expect(showItemSolution(session('closed'), facts(true), true)).toEqual(session('solution'));
  });
  it('refuses a closed session whose show-solution is false', () => {
    expect(showItemSolution(session('closed'), facts(false), true)).toBeNull();
  });
  it('refuses a session the candidate is still answering', () => {
    expect(showItemSolution(session('interacting'), facts(true), true)).toBeNull();
  });
  it('leaves the solution state for closed, and refuses to leave a state it is not in', () => {
    expect(showItemSolution(session('solution'), facts(true), false)).toEqual(session('closed'));
    expect(showItemSolution(session('closed'), facts(true), false)).toBeNull();
  });
});
