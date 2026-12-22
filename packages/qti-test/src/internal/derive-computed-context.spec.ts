import { describe, expect, expectTypeOf, it } from 'vitest';

import { buildTestModel } from '@qti-components/delivery';

import { itemsInOrder } from '../computed-tree';
import { deriveComputedContext } from './derive-computed-context';

import type { ItemLifecycleState as ComputedLifecycleState, ItemRules as ComputedRules } from '@qti-components/base';
import type { ItemLifecycleState, ItemRules } from '@qti-components/delivery';
import type { ItemFacts } from '@qti-components/delivery';
import type { ComputedContextInputs } from './derive-computed-context';

const testXml = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="Derive">
  <qti-test-part identifier="P" navigation-mode="nonlinear" submission-mode="individual">
    <qti-assessment-section identifier="S" title="S" visible="true">
      <qti-item-session-control max-attempts="2"></qti-item-session-control>
      <qti-assessment-item-ref identifier="I1" href="i1.xml"></qti-assessment-item-ref>
      <qti-assessment-item-ref identifier="I2" href="i2.xml" category="info"></qti-assessment-item-ref>
      <qti-assessment-item-ref identifier="I3" href="i3.xml"></qti-assessment-item-ref>
    </qti-assessment-section>
  </qti-test-part>
</qti-assessment-test>`;

const model = buildTestModel(new DOMParser().parseFromString(testXml, 'application/xml').documentElement);

/** I1's facts, as `readItemFacts` reads them from its XML. */
const facts: ItemFacts = {
  identifier: 'ITEM-1',
  title: 'Item one',
  label: null,
  adaptive: false,
  timeDependent: false,
  hasCorrectResponse: true,
  hasResponseProcessing: true,
  externalScored: null
};

const inputs = (): ComputedContextInputs => ({
  model,
  infoItemCategory: 'info',
  optimality: new Map([['I1', 'suboptimal']]),
  sessionContext: { navPartId: 'P', navSectionId: 'S', navItemRefId: 'I3', view: 'candidate' },
  testContext: {
    items: [
      {
        identifier: 'I1',
        variables: [
          { identifier: 'numAttempts', type: 'response', value: '2' },
          { identifier: 'completionStatus', type: 'outcome', value: 'completed' },
          { identifier: 'SCORE', type: 'outcome', value: '0' },
          { identifier: 'MAXSCORE', type: 'outcome', value: '1' }
        ]
      }
    ]
  },
  itemData: [{ identifier: 'I3', name: 'Third' }]
});

describe('deriveComputedContext', () => {
  it('gives an equal context for the same inputs, and never changes them', () => {
    const given = inputs();
    const before = structuredClone({ ...given, model: given.model });
    const first = deriveComputedContext(given);
    expect(deriveComputedContext(given)).toEqual(first);
    expect({ ...given, model: given.model }).toEqual(before);
  });

  it('reads the position, numbers, attempts and done from the inputs alone', () => {
    const [part] = deriveComputedContext(inputs()).testParts;
    const [section] = part.sections;
    const items = itemsInOrder(part);
    expect(part.active).toBe(true);
    expect(section).toMatchObject({ kind: 'section', active: true, completed: false, visible: true });
    expect(items.map(item => [item.identifier, item.index, item.active])).toEqual([
      ['I1', 1, false],
      ['I2', null, false],
      ['I3', 2, true]
    ]);
    // Two attempts of two, the last one not optimal: done, and its score read from this context.
    expect(items[0]).toMatchObject({ numAttempts: 2, done: true, optimal: false, score: 0, maxScore: 1 });
    expect(items[2]).toMatchObject({ data: { name: 'Third' }, numAttempts: 0, done: false });
  });

  it('builds each context anew: a field the inputs no longer hold is gone', () => {
    const given = inputs();
    deriveComputedContext(given);
    const next = deriveComputedContext({ ...given, itemData: [] });
    expect(itemsInOrder(next.testParts[0])[2].data).toEqual({});
  });

  it('keeps host data under data, where it overrides no computed field', () => {
    const given = inputs();
    const hostFields = {
      adaptive: true,
      sessionControl: { maxAttempts: 0 },
      variables: [],
      externalScored: 'human',
      seqNr: 7
    };
    const [i1] = itemsInOrder(
      deriveComputedContext({
        ...given,
        itemFacts: new Map([['I1', facts]]),
        itemData: [{ identifier: 'I1', ...hostFields }],
        // A restored item context carries only what an item context holds; any other field is not the item's.
        testContext: { items: [{ ...given.testContext!.items[0], title: 'From the host' } as never] }
      }).testParts[0]
    );

    // Computed from the test, the item and the candidate's state, as without the host's fields.
    expect(i1).toMatchObject({ adaptive: false, done: true, score: 0, maxScore: 1, externalScored: null });
    expect(i1.sessionControl.maxAttempts).toBe(2);
    expect(i1.title).toBe('Item one');
    // The host's fields, all of them, under data and nowhere else.
    expect(i1.data).toEqual(hostFields);
    expect(i1).not.toHaveProperty('seqNr');
  });
});

describe('done follows the item session, not the score', () => {
  it('an optimal attempt with an attempt left is not done; the last attempt is', () => {
    const given = inputs();
    const optimalFirst = {
      ...given,
      optimality: new Map([['I1', 'optimal' as const]]),
      testContext: {
        items: [
          {
            identifier: 'I1',
            variables: [
              { identifier: 'numAttempts', type: 'response' as const, value: '1' },
              { identifier: 'SCORE', type: 'outcome' as const, value: '1' },
              { identifier: 'MAXSCORE', type: 'outcome' as const, value: '1' }
            ]
          }
        ]
      }
    };
    const first = itemsInOrder(deriveComputedContext(optimalFirst).testParts[0])[0];
    expect(first).toMatchObject({ optimal: true, done: false, rules: { attemptsLeft: true } });

    const last = itemsInOrder(deriveComputedContext(given).testParts[0])[0];
    expect(last).toMatchObject({ done: true, rules: { done: true } });
  });
});

/**
 * The suite's Elective T7 shape: section S1 holds subsection S1-A, item 4, an invisible subsection
 * S1-B and a `with-replacement` clone of item 4 (`4#2`), so item-refs and subsections interleave.
 */
const nestedXml = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="Nested">
  <qti-test-part identifier="P" navigation-mode="nonlinear" submission-mode="individual">
    <qti-assessment-section identifier="S1" title="One" visible="true">
      <qti-assessment-section identifier="S1-A" title="One A" visible="true">
        <qti-assessment-item-ref identifier="1-A" href="1a.xml"></qti-assessment-item-ref>
        <qti-assessment-item-ref identifier="2-A" href="2a.xml"></qti-assessment-item-ref>
      </qti-assessment-section>
      <qti-assessment-item-ref identifier="4" href="4.xml"></qti-assessment-item-ref>
      <qti-assessment-section identifier="S1-B" title="One B" visible="false">
        <qti-assessment-item-ref identifier="5-B" href="5b.xml"></qti-assessment-item-ref>
      </qti-assessment-section>
      <qti-assessment-item-ref identifier="4#2" href="4.xml"></qti-assessment-item-ref>
    </qti-assessment-section>
  </qti-test-part>
</qti-assessment-test>`;

const nested = buildTestModel(new DOMParser().parseFromString(nestedXml, 'application/xml').documentElement);

describe('computedContext as the tree of the test', () => {
  const context = deriveComputedContext({
    model: nested,
    optimality: new Map(),
    sessionContext: { navPartId: 'P', navSectionId: 'S1', navItemRefId: '4#2', view: 'candidate' },
    testContext: { items: [{ identifier: '4#2', variables: [{ identifier: 'SCORE', type: 'outcome', value: '1' }] }] },
    itemData: [{ identifier: '4#2', note: 'clone' }]
  });
  const [part] = context.testParts;
  const shape = (node: (typeof part.sections)[number]['content'][number]): unknown =>
    node.kind === 'item' ? node.instance : { [node.identifier]: node.content.map(shape) };

  it('nests sections as the test does, item-refs and subsections in document order', () => {
    expect(part.sections.map(shape)).toEqual([{ S1: [{ 'S1-A': ['1-A', '2-A'] }, '4', { 'S1-B': ['5-B'] }, '4#2'] }]);
  });

  it("keeps a section's visibility", () => {
    const [s1] = part.sections;
    expect(s1.content.filter(node => node.kind === 'section').map(node => [node.identifier, node.visible])).toEqual([
      ['S1-A', true],
      ['S1-B', false]
    ]);
  });

  it('gives a clone its own instance, under the identifier of its item-ref', () => {
    const clone = part.sections[0].content[3];
    expect(clone).toMatchObject({ kind: 'item', instance: '4#2', identifier: '4', index: 5, active: true });
    expect(clone).toMatchObject({ score: 1, data: { note: 'clone' } });
    expect(part.sections[0].content[1]).toMatchObject({ instance: '4', identifier: '4', active: false, score: null });
  });

  it('carries no itemOrder: the tree is the order', () => {
    expect(part).not.toHaveProperty('itemOrder');
  });
});

describe('the lifecycle fields of a computed item', () => {
  it("have the same shape as delivery's lifecycle states and rules", () => {
    expectTypeOf<ComputedRules>().toEqualTypeOf<ItemRules>();
    expectTypeOf<ComputedLifecycleState>().toEqualTypeOf<ItemLifecycleState>();
  });
});

describe('isDefaultResponse: nothing answered (info model §7.19)', () => {
  const answered = (value: string | string[] | null, defaultValue?: string | string[]) => {
    const testContext = {
      items: [
        {
          identifier: 'I1',
          variables: [
            {
              identifier: 'RESPONSE',
              type: 'response',
              cardinality: Array.isArray(value) ? 'multiple' : 'single',
              baseType: 'identifier',
              value,
              ...(defaultValue === undefined ? {} : { defaultValue })
            }
          ]
        }
      ]
    } as ComputedContextInputs['testContext'];
    return !itemsInOrder(deriveComputedContext({ ...inputs(), testContext })!.testParts[0])[0].isDefaultResponse;
  };

  it.each([
    ['NULL', null, undefined],
    ['an emptied text', '', undefined],
    ['an emptied container', [], undefined],
    ['a container emptied of its default', [], ['A']],
    ['the default', ['A'], ['A']]
  ])('takes %s as not answered', (_, value, defaultValue) => {
    expect(answered(value, defaultValue)).toBe(false);
  });

  it.each([
    ['a value', 'A', undefined],
    ['a container', ['A'], undefined],
    ['another value than the default', ['B'], ['A']]
  ])('takes %s as answered', (_, value, defaultValue) => {
    expect(answered(value, defaultValue)).toBe(true);
  });
});
