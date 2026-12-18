import type { ComputedContext, ComputedItem, ComputedSection, ComputedTestPart } from '@qti-components/base';

/**
 * Small functions over the tree in `computedContext`, for readers that want a flat list: a
 * navigation bar, a plugin that acts on the active item. The tree is the test as the author wrote
 * it; these read it, they hold nothing of their own.
 */

type Content = ComputedSection['content'][number];

const items = (content: readonly Content[]): ComputedItem[] =>
  content.flatMap(node => (node.kind === 'item' ? [node] : items(node.content)));

const sections = (content: readonly Content[]): ComputedSection[] =>
  content.flatMap(node => (node.kind === 'section' ? [node, ...sections(node.content)] : []));

/**
 * Every item of a test part once, in the order the candidate takes them: the test's document order,
 * through nested sections, interleaved item-refs and subsections included, info items included.
 *
 * @public
 */
export const itemsInOrder = (testPart: ComputedTestPart): ComputedItem[] => items(testPart.sections);

/**
 * Every section of a test part once, nested ones included, a section before its subsections.
 *
 * @public
 */
export const sectionsInOrder = (testPart: ComputedTestPart): ComputedSection[] => sections(testPart.sections);

/**
 * The test part the candidate is in, or undefined (no context yet, or before the test starts).
 *
 * @public
 */
export const activeTestPart = (context: ComputedContext | undefined): ComputedTestPart | undefined =>
  context?.testParts.find(testPart => testPart.active);

/**
 * The section the candidate is in: the closest one around the active item, or the section shown.
 * Looked for in every test part, as `active` is set from where the candidate is.
 *
 * @public
 */
export const activeSection = (context: ComputedContext | undefined): ComputedSection | undefined =>
  context?.testParts.flatMap(sectionsInOrder).find(section => section.active);

/**
 * The item the candidate is on, or undefined (`navigate="section"` shows a section, not one item).
 * Looked for in every test part, as `active` is set from where the candidate is.
 *
 * @public
 */
export const activeItem = (context: ComputedContext | undefined): ComputedItem | undefined =>
  context?.testParts.flatMap(itemsInOrder).find(item => item.active);
