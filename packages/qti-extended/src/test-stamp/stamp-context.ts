import { itemsInOrder } from '@citolab/qti-components/qti-test/plugin-api';

import type { ComputedContext, ComputedItem, ComputedSection, View } from '@citolab/qti-components/qti-base';

/**
 * An item as a stamp template reads it: its `computedContext` entry without `variables`.
 *
 * @public
 */
export type StampItem = Omit<ComputedItem, 'variables'>;

/**
 * A section as a stamp template reads it, flat: its own items, its parent section and its depth.
 *
 * @public
 */
export type StampSection = Omit<ComputedSection, 'content'> & {
  /** The enclosing section's identifier; null for a section directly in the test part. */
  parentId: string | null;
  /** 0 for a section directly in the test part, 1 for one inside it, and so on. */
  depth: number;
  /** The section's own items, not those of its subsections, in document order. */
  items: StampItem[];
};

/**
 * What `<test-stamp>` renders its `<template>` with: a flat view of the test part the candidate is
 * in, derived from `computedContext` on every update. The documented contract is `view`,
 * `test.title`, `test.plugins`, `activeTestpart.items`, `activeTestpart.sections` and `activeItem`;
 * the other keys are kept as they were.
 *
 * @public
 */
export interface StampContext {
  /** Who is looking: `candidate`, `scorer`, … */
  view: View;
  /** The test. */
  test: {
    /** @internal */
    identifier: string;
    /** The test's title. */
    title: string;
    /** What test plugins keep, by plugin name (`bookmarks`, `zoom`, …). */
    plugins: Readonly<Record<string, unknown>>;
  };
  /** The test part the candidate is in. */
  activeTestpart: {
    /** @internal */
    identifier: string;
    /** @internal */
    navigationMode: 'linear' | 'nonlinear';
    /** @internal */
    submissionMode: 'individual' | 'simultaneous';
    /**
     * The part was handed in (`submit()` of a simultaneous part, or a limit on it): false until then,
     * and always false in an individual part. Read this rather than counting attempts (#558).
     */
    submitted: boolean;
    /** @internal */
    active: boolean;
    /** Every item of the part once, in the order the candidate takes them, through nested sections. */
    items: StampItem[];
    /** Every section of the part once, a section before its subsections, each with its own items. */
    sections: StampSection[];
  };
  /** @internal The section the candidate is in, with its own items; `{ items: [] }` when there is none. */
  activeSection: Partial<StampSection> & { items: StampItem[] };
  /** The item the candidate is on; `{}` when a whole section is shown. */
  activeItem: Partial<StampItem>;
}

const withoutVariables = ({ variables, ...item }: ComputedItem): StampItem => item;

function flatSections(content: ComputedSection['content'], parentId: string | null, depth: number): StampSection[] {
  return content.flatMap(node => {
    if (node.kind !== 'section') return [];
    const { content: children, ...section } = node;
    const own = children.filter((child): child is ComputedItem => child.kind === 'item').map(withoutVariables);
    return [{ ...section, parentId, depth, items: own }, ...flatSections(children, section.identifier, depth + 1)];
  });
}

/**
 * The stamp's view of `computedContext`: the current test part only, flat. Undefined while no test
 * part is active (the stamp keeps what it showed).
 */
export function stampContextOf(context: ComputedContext | undefined): StampContext | undefined {
  const part = context?.testParts.find(testPart => testPart.active);
  if (!context || !part) return undefined;
  const sections = flatSections(part.sections, null, 0);
  const items = itemsInOrder(part).map(withoutVariables);
  const activeSection = sections.find(section => section.active);
  const activeItem = items.find(item => item.active);
  return {
    view: context.view,
    test: { identifier: context.identifier, title: context.title, plugins: context.plugins ?? {} },
    activeTestpart: {
      identifier: part.identifier,
      navigationMode: part.navigationMode,
      submissionMode: part.submissionMode,
      submitted: part.submitted ?? false,
      active: part.active,
      items,
      sections
    },
    activeSection: activeSection ?? { items: [] },
    activeItem: activeItem ?? {}
  };
}
