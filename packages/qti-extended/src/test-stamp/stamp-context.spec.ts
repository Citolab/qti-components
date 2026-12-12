import { describe, expect, it } from 'vitest';

import { stampContextOf } from './stamp-context';

import type {
  ComputedContext,
  ComputedItem,
  ComputedSection,
  ComputedTestPart
} from '@citolab/qti-components/qti-base';

const item = (instance: string, active = false) =>
  ({
    kind: 'item',
    instance,
    identifier: instance,
    index: 1,
    active,
    categories: [],
    data: {},
    variables: [{ identifier: 'SCORE', type: 'outcome', value: '1' }],
    sessionControl: {}
  }) as unknown as ComputedItem;

const section = (identifier: string, content: ComputedSection['content'], active = false): ComputedSection => ({
  kind: 'section',
  identifier,
  title: identifier,
  visible: true,
  active,
  completed: false,
  content
});

/** Part P1 (active): S1 holds S1-A, item 4 and S1-B; S2 holds item 8. Part P2 is not the candidate's. */
const context: ComputedContext = {
  view: 'candidate',
  identifier: 'T',
  title: 'The test',
  plugins: { bookmarks: ['4'] },
  testParts: [
    {
      identifier: 'P1',
      navigationMode: 'nonlinear',
      submissionMode: 'individual',
      active: true,
      sections: [
        section('S1', [
          section('S1-A', [item('1-A'), item('2-A')]),
          item('4'),
          section('S1-B', [item('5-B', true)], true)
        ]),
        section('S2', [item('8')])
      ]
    },
    {
      identifier: 'P2',
      navigationMode: 'linear',
      submissionMode: 'individual',
      active: false,
      sections: [section('S3', [item('9')])]
    }
  ] satisfies ComputedTestPart[]
};

describe('stampContextOf', () => {
  const stamp = stampContextOf(context)!;

  it('keeps the keys stamp templates read: view, test, activeTestpart, activeSection, activeItem', () => {
    expect(Object.keys(stamp).sort()).toEqual(['activeItem', 'activeSection', 'activeTestpart', 'test', 'view']);
    expect(stamp.view).toBe('candidate');
    expect(stamp.test).toEqual({ identifier: 'T', title: 'The test', plugins: { bookmarks: ['4'] } });
  });

  it('lists the items of the current test part only, in document order, without their variables', () => {
    expect(stamp.activeTestpart.items.map(i => i.instance)).toEqual(['1-A', '2-A', '4', '5-B', '8']);
    expect(stamp.activeTestpart.items[0]).not.toHaveProperty('variables');
    expect(stamp.activeTestpart).toMatchObject({ identifier: 'P1', navigationMode: 'nonlinear', active: true });
  });

  it('lists the sections flat, each with its parent, depth and own items', () => {
    expect(
      stamp.activeTestpart.sections.map(s => [s.identifier, s.parentId, s.depth, s.items.map(i => i.instance)])
    ).toEqual([
      ['S1', null, 0, ['4']],
      ['S1-A', 'S1', 1, ['1-A', '2-A']],
      ['S1-B', 'S1', 1, ['5-B']],
      ['S2', null, 0, ['8']]
    ]);
    expect(stamp.activeTestpart.sections[0]).not.toHaveProperty('content');
  });

  it('gives the active section and item', () => {
    expect(stamp.activeSection).toMatchObject({ identifier: 'S1-B', items: [{ instance: '5-B' }] });
    expect(stamp.activeItem).toMatchObject({ instance: '5-B', active: true });
  });

  it('gives an empty section and item when none is active, and nothing before a part is', () => {
    const none = { ...context, testParts: [{ ...context.testParts[0], sections: [section('S2', [item('8')])] }] };
    expect(stampContextOf(none)).toMatchObject({ activeSection: { items: [] }, activeItem: {} });
    expect(stampContextOf({ ...context, testParts: [{ ...context.testParts[1] }] })).toBeUndefined();
    expect(stampContextOf(undefined)).toBeUndefined();
  });
});
