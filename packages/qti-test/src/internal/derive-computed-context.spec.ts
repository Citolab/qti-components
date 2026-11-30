import { describe, expect, expectTypeOf, it } from 'vitest';

import { buildTestModel } from '@qti-components/delivery';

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
    expect(part.active).toBe(true);
    expect(section).toMatchObject({ active: true, completed: false });
    expect(section.items.map(item => [item.identifier, item.index, item.active])).toEqual([
      ['I1', 1, false],
      ['I2', null, false],
      ['I3', 2, true]
    ]);
    // Two attempts of two, the last one not optimal: done, and its score read from this context.
    expect(section.items[0]).toMatchObject({ numAttempts: 2, done: true, optimal: false, score: 0, maxScore: 1 });
    expect(section.items[2]).toMatchObject({ data: { name: 'Third' }, numAttempts: 0, done: false });
  });

  it('builds each context anew: a field the inputs no longer hold is gone', () => {
    const given = inputs();
    deriveComputedContext(given);
    const next = deriveComputedContext({ ...given, itemData: [] });
    expect(next.testParts[0].sections[0].items[2].data).toEqual({});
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
    const [i1] = deriveComputedContext({
      ...given,
      itemFacts: new Map([['I1', facts]]),
      itemData: [{ identifier: 'I1', ...hostFields }],
      // A restored item context carries only what an item context holds; any other field is not the item's.
      testContext: { items: [{ ...given.testContext!.items[0], title: 'From the host' } as never] }
    }).testParts[0].sections[0].items;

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
    const first = deriveComputedContext(optimalFirst).testParts[0].sections[0].items[0];
    expect(first).toMatchObject({ optimal: true, done: false, rules: { attemptsLeft: true } });

    const last = deriveComputedContext(given).testParts[0].sections[0].items[0];
    expect(last).toMatchObject({ done: true, rules: { done: true } });
  });
});

describe('the lifecycle fields of a computed item', () => {
  it("have the same shape as delivery's lifecycle states and rules", () => {
    expectTypeOf<ComputedRules>().toEqualTypeOf<ItemRules>();
    expectTypeOf<ComputedLifecycleState>().toEqualTypeOf<ItemLifecycleState>();
  });
});
