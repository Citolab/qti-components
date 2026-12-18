import { describe, expect, it } from 'vitest';

import { hasState, setState } from './state-aliases';

describe('setState: one name per state', () => {
  it('sets and clears only the contract name', () => {
    const states = new Set<string>();
    setState(states, 'lifted', true);
    expect([...states]).toEqual(['lifted']);
    setState(states, 'lifted', false);
    expect(states.size).toBe(0);
  });

  it('does nothing without a state set', () => {
    expect(() => setState(undefined, 'lifted', true)).not.toThrow();
    expect(hasState(null, 'lifted')).toBe(false);
  });

  it('hasState no longer reads a 9.x name', () => {
    expect(hasState(new Set(['candidate-partially-correct']), 'candidate-partial')).toBe(false);
    expect(hasState(new Set(['candidate-partial']), 'candidate-partial')).toBe(true);
  });
});
