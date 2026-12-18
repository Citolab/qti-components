import { DOMParser } from '@xmldom/xmldom';
import { describe, expect, it } from 'vitest';

import vectors from '../vectors/sequencing.vectors.json';
import { buildTestModel } from '../model/test-model';
import { firstItem, nextItem, ruleKey, sequencingErrors } from './sequencing';

import type { SequencingRule } from './sequencing';
import type { XmlElement } from '../model/xml-node';

const model = (xml: string) =>
  buildTestModel(new DOMParser().parseFromString(xml, 'text/xml').documentElement as unknown as XmlElement);

/** The vector's answers: listed rules give their value; any other pre-condition is true, branch rule false. */
const evaluator =
  (vector: { true?: string[]; false?: string[] }) =>
  (rule: SequencingRule): boolean => {
    const key = ruleKey(rule);
    if (vector.true?.includes(key)) return true;
    if (vector.false?.includes(key)) return false;
    return rule.kind === 'preCondition';
  };

/* Runs in the `node` vitest project; a .NET port runs the same vectors. */
describe('nextItem (test vectors)', () => {
  it.each(vectors.nextItem)('$name', vector => {
    const result = nextItem(model(vector.xml), vector.current, evaluator(vector));
    expect({ id: result.id, skipped: result.skipped }).toEqual(vector.expected);
    expect(result.warnings).toHaveLength((vector as { warnings?: number }).warnings ?? 0);
  });
});

describe('firstItem (test vectors)', () => {
  it.each(vectors.firstItem)('$name', vector => {
    const result = firstItem(model(vector.xml), evaluator(vector));
    expect({ id: result.id, skipped: result.skipped }).toEqual(vector.expected);
  });
});

describe('sequencingErrors (test vectors)', () => {
  it.each(vectors.sequencingErrors)('$name', ({ xml, errors }) => {
    expect(sequencingErrors(model(xml))).toEqual(errors);
  });
});

describe('nextItem', () => {
  it('refuses an item that is not in the test', () => {
    const vector = vectors.nextItem[0];
    expect(() => nextItem(model(vector.xml), 'nowhere', () => true)).toThrow(RangeError);
  });

  it('evaluates no rule of a nonlinear part when moving inside it', () => {
    const vector = vectors.nextItem.find(({ name }) => name.startsWith('a nonlinear part ignores'))!;
    const asked: string[] = [];
    nextItem(model(vector.xml), 'i1', rule => (asked.push(ruleKey(rule)), rule.kind === 'preCondition'));
    expect(asked).toEqual([]);
  });
});
