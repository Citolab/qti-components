import { basename } from 'path';

import { supportGaps } from '../../tools/qti-support/generate.mjs';

import type { Indexer } from 'storybook/internal/types';

/**
 * Tags a component's main story `partial` when the QTI support matrix finds a gap in it
 * (`supportGaps()` in `tools/qti-support/generate.mjs`): an XSD attribute its JSDoc does not
 * declare or marks `Not implemented.`, or a row a decision in `plans/qti-decisions.md` names. The
 * same gaps fill the notice on the component's docs page (`docs/blocks/support-notice.tsx`), so a
 * badge always has its explanation.
 * Both Storybooks use this: the lab badges the component's folder (`folder-tags.ts`), the host docs
 * its page. Nothing is tagged by hand.
 *
 * The main story is `<tag>.stories.ts` next to the component (`.claude/rules/stories.md`), so the
 * file name gives the element; scenario files (`<tag>.forms.stories.ts`, …) are left alone. Read once
 * at start-up: restart Storybook after changing a JSDoc `@attr` or a decision's `Rows:`.
 */
export const withPartialTag = (indexers: Indexer[]): Indexer[] => {
  const gaps = supportGaps();
  return indexers.map(indexer => ({
    ...indexer,
    createIndex: async (fileName, options) => {
      const entries = await indexer.createIndex(fileName, options);
      const tag = basename(fileName).replace(/\.stories\.[jt]sx?$/, '');
      return gaps[tag] ? entries.map(entry => ({ ...entry, tags: [...(entry.tags ?? []), 'partial'] })) : entries;
    }
  }));
};
