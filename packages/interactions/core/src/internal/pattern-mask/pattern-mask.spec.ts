import { describe, expect, it } from 'vitest';

import { matchesPatternMask } from './pattern-mask';

describe('matchesPatternMask', () => {
  it('matches the whole value, not a part of it', () => {
    expect(matchesPatternMask('[A-Za-z]{3}', 'abc')).toBe(true);
    expect(matchesPatternMask('[A-Za-z]{3}', 'abcd')).toBe(false);
  });

  it('anchors every alternative', () => {
    expect(matchesPatternMask('cat|dog', 'dog')).toBe(true);
    expect(matchesPatternMask('cat|dog', 'cats')).toBe(false);
    expect(matchesPatternMask('cat|dog', 'hotdog')).toBe(false);
  });

  it('accepts a hyphen at the end of a class, as XML Schema does', () => {
    const email = '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';
    expect(matchesPatternMask(email, 'test@example.com')).toBe(true);
    expect(matchesPatternMask(email, 'not-an-email')).toBe(false);
  });

  it('matches nothing when the mask is not a regular expression', () => {
    expect(matchesPatternMask('[a-z', 'abc')).toBe(false);
  });
});
