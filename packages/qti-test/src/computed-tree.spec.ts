import { describe, expect, it } from 'vitest';

import { activeItem, activeSection, activeTestPart, itemsInOrder, sectionsInOrder } from './computed-tree';

import type { ComputedContext, ComputedItem, ComputedSection, ComputedTestPart } from '@qti-components/base';

const item = (instance: string, active = false) =>
  ({
    kind: 'item',
    instance,
    identifier: instance,
    index: null,
    active,
    categories: [],
    variables: []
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

/** Section S1 holds subsection S1-A, item 4 and subsection S1-B (the suite's Elective T7 sample). */
const part = (active: boolean, activeInstance?: string): ComputedTestPart => ({
  identifier: active ? 'P1' : 'P2',
  navigationMode: 'nonlinear',
  submissionMode: 'individual',
  active,
  sections: [
    section('S1', [
      section('S1-A', [item('1-A'), item('2-A')]),
      item('4'),
      section('S1-B', [item('5-B', activeInstance === '5-B')], activeInstance === '5-B')
    ]),
    section('S2', [item('8')])
  ]
});

const context = (parts: ComputedTestPart[]): ComputedContext => ({
  view: 'candidate',
  identifier: 'T',
  title: 'T',
  testParts: parts
});

describe('itemsInOrder', () => {
  it('lists every item of the part once, in document order, interleaved item-refs included', () => {
    expect(itemsInOrder(part(true)).map(i => i.instance)).toEqual(['1-A', '2-A', '4', '5-B', '8']);
  });
});

describe('sectionsInOrder', () => {
  it('lists every section of the part once, a section before its subsections', () => {
    expect(sectionsInOrder(part(true)).map(s => s.identifier)).toEqual(['S1', 'S1-A', 'S1-B', 'S2']);
  });
});

describe('the active part, section and item', () => {
  it('finds the active part, and the section closest around the active item', () => {
    const tree = context([part(false), part(true, '5-B')]);
    expect(activeTestPart(tree)?.identifier).toBe('P1');
    expect(activeSection(tree)?.identifier).toBe('S1-B');
    expect(activeItem(tree)?.instance).toBe('5-B');
  });

  it('finds the active item and section whichever part is marked active', () => {
    const tree = context([part(false, '5-B')]);
    expect(activeSection(tree)?.identifier).toBe('S1-B');
    expect(activeItem(tree)?.instance).toBe('5-B');
  });

  it('gives undefined where there is none, or no context yet', () => {
    expect(activeItem(context([part(true)]))).toBeUndefined();
    expect(activeSection(undefined)).toBeUndefined();
    expect(activeTestPart(undefined)).toBeUndefined();
  });
});
