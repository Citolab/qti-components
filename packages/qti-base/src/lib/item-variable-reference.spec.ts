import { afterEach, describe, expect, it, vi } from 'vitest';

import { findItemVariable } from './item-variable-reference';

import type { ItemContext } from '../context/types/item.types';

/**
 * `ITEMREF.VAR` and `ITEMREF.n.VAR`, QTI 3 info model §7.47: "Q01.2.SCORE" is the SCORE of the
 * second instantiation of the item-ref Q01. The test context names a `with-replacement` clone by
 * its instance id, `Q01#2` (roadmap 1 T4).
 */

const score = (value: string) => ({
  identifier: 'SCORE',
  type: 'outcome' as const,
  cardinality: 'single' as const,
  baseType: 'float' as const,
  value
});
const item = (identifier: string, value: string, variable = score(value)): ItemContext => ({
  identifier,
  variables: [variable]
});

describe('findItemVariable', () => {
  afterEach(() => vi.restoreAllMocks());

  it('finds a variable of an item that is selected once', () => {
    expect(findItemVariable([item('Q01', '1')], 'Q01.SCORE')?.value).toBe('1');
  });

  it('finds the variable of the instance the number names', () => {
    const items = [item('Q01', '1'), item('Q02', '0'), item('Q01#2', '0.5')];

    expect(findItemVariable(items, 'Q01.2.SCORE')?.value).toBe('0.5');
    expect(findItemVariable(items, 'Q01.1.SCORE')?.value).toBe('1');
  });

  it('is NULL for an instance that was not selected', () => {
    expect(findItemVariable([item('Q01', '1')], 'Q01.2.SCORE')).toBeNull();
  });

  // "Otherwise it is undefined" (§7.47): in an individual part (roadmap 1 T8, decision 4).
  it('is NULL, with a warning, for a plain lookup on an item selected more than once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(findItemVariable([item('Q01', '1'), item('Q01#2', '0.5')], 'Q01.SCORE')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Q01.2.SCORE'));
  });

  // "Taken from the last instance submitted if submission is simultaneous" (§7.47, roadmap 1 T8d3).
  it('reads the last submitted instance for a plain lookup in a simultaneous part', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const items = [item('Q01', '1'), item('Q01#2', '0.5'), item('Q01#3', '0')];

    expect(findItemVariable(items, 'Q01.SCORE', { Q01: 'Q01#2' })?.value).toBe('0.5');
    expect(warn).not.toHaveBeenCalled();
  });

  it('is NULL, without a warning, in a simultaneous part before any instance is submitted', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(findItemVariable([item('Q01', '1'), item('Q01#2', '0.5')], 'Q01.SCORE', { Q01: null })).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it('reads an item-ref identifier with a dot in it as one identifier', () => {
    expect(findItemVariable([item('A.B', '1')], 'A.B.SCORE')?.value).toBe('1');
    expect(findItemVariable([item('A.B', '1'), item('A.B#2', '0')], 'A.B.2.SCORE')?.value).toBe('0');
  });

  it('prefers the longest item-ref identifier that matches', () => {
    // `Q01.2` is an item-ref of its own, not the second instance of `Q01`.
    const items = [item('Q01', '1'), item('Q01.2', '0.25')];

    expect(findItemVariable(items, 'Q01.2.SCORE')?.value).toBe('0.25');
  });

  it('keeps everything after the item-ref as the variable identifier', () => {
    const dotted = { ...score('3'), identifier: 'RESPONSE.x' };

    expect(findItemVariable([item('Q01', '', dotted)], 'Q01.RESPONSE.x')?.value).toBe('3');
  });

  it('is NULL for an unknown item-ref, a missing variable, or no prefix at all', () => {
    const items = [item('Q01', '1')];

    expect(findItemVariable(items, 'Q02.SCORE')).toBeNull();
    expect(findItemVariable(items, 'Q01.MISSING')).toBeNull();
    expect(findItemVariable(items, 'SCORE')).toBeNull();
    expect(findItemVariable(items, 'Q01.2')).toBeNull();
  });
});
