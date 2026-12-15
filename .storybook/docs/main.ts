import base from '../main.ts';
import { withPartialTag } from '../extensions/partial-tag.ts';
import { supportGaps } from '../../tools/qti-support/generate.mjs';

import type { StorybookConfig } from '@storybook/web-components-vite';

/**
 * The host docs: a second Storybook for third parties, on the same stories as the lab
 * (`pnpm run storybook:docs`, port 6008). It reuses the lab's config and changes only what hosts
 * see:
 *
 * - **Which files.** Only what a host builds with: the two guides (a minimal test, a full test with
 *   plugins), `qti-test` and the interactions. Left out: `qti-item` (until it is aligned with
 *   `qti-test`), `apps/e2e` (conformance, regression, cookbook), every component's `stories/`
 *   folder (the scenario stories: api, behavior, forms, a11y, config, theming, regression;
 *   `.claude/rules/stories.md`), the building blocks, the elements, the plugin pages (the full-test
 *   guide shows the ones a host uses) and the guides for extending (internal).
 * - **What shows.** `preview.ts` here turns on `autodocs` and `!dev` for every story, so each
 *   component is one docs page with its stories as examples on it. A file that is only a test
 *   carries `!autodocs` in its meta: no docs page, and its stories stay out of the sidebar. In the
 *   lab, `!autodocs` is the default already, so that tag changes nothing there.
 *
 * Paths resolve from this folder, so every entry is one level deeper than in `../main.ts`.
 */
/**
 * The support matrix's gaps per element, as a module the `SupportNotice` block imports
 * (`blocks/support-notice.tsx`). Built once at start-up from the XSD, the custom-elements manifest
 * and `plans/qti-decisions.md`.
 */
const supportGapsModule = {
  name: 'qti-support-gaps',
  resolveId: (id: string) => (id === 'virtual:qti-support-gaps' ? '\0virtual:qti-support-gaps' : undefined),
  load: (id: string) =>
    id === '\0virtual:qti-support-gaps' ? `export default ${JSON.stringify(supportGaps())};` : undefined
};

const up = (path: string) => (path.startsWith('../') ? `../${path}` : path);

const config: StorybookConfig = {
  ...base,
  stories: [
    // Guide 1, a minimal test: Getting started.
    {
      directory: '../../packages/qti-test/src/components/qti-test',
      files: '@(getting-started.mdx|qti-test.stories.ts)'
    },
    // Guide 2, a full test with plugins: Build a player.
    { directory: '../../docs', files: 'build-a-player.@(stories.ts|mdx)' },
    // Every interaction's main story, except: end attempt, whose main stories are behaviour tests
    // under "QTI behaviour" (it waits for a page of its own), and the custom interaction (not for hosts).
    {
      directory: '../../packages/interactions',
      files: '!(end-attempt-interaction|custom-interaction)/src/*.stories.ts'
    }
  ],
  // The lab's tooling stays in the lab: tests, the a11y panel, Chromatic. Badges stay, for `partial`.
  addons: (base.addons ?? []).filter(addon => {
    const name = typeof addon === 'string' ? addon : addon.name;
    return ['@storybook/addon-docs', '@storybook/addon-themes', 'storybook-addon-tag-badges'].includes(name);
  }),
  // The lab's static folders (public/, the VRT baselines, the colocated fixtures), one level up.
  staticDirs: (base.staticDirs as (string | { from: string; to: string })[]).map(dir =>
    typeof dir === 'string' ? up(dir) : { ...dir, from: up(dir.from) }
  ),
  async viteFinal(viteConfig, options) {
    const config = await base.viteFinal!(viteConfig, options);
    return { ...config, plugins: [...(config.plugins ?? []), supportGapsModule] };
  },
  /*
   * One sidebar entry per component. In the lab a component is a folder: its main story is
   * `…/Choice/Overview`, next to `…/Choice/API`, `…/Choice/Forms` and the rest. The host docs have
   * only the main story, so here `Interactions/Choice/Overview` is indexed as `Interactions/Choice`.
   * Storybook has no setting for this; the story files keep their titles, and the lab is unchanged.
   */
  // `partial` as in the lab (../extensions/partial-tag.ts), then the titles.
  experimental_indexers: async existing =>
    withPartialTag(existing ?? []).map(indexer => ({
      ...indexer,
      createIndex: async (fileName, options) =>
        (await indexer.createIndex(fileName, options)).map(entry => {
          if (!entry.title?.endsWith('/Overview')) return entry;
          // Without its precomputed id, a story gets one from the new title, as the docs page looks it up.
          const { __id, ...rest } = entry;
          const title = entry.title.replace(/\/Overview$/, '');
          return { ...rest, title };
        })
    }))
};
export default config;
