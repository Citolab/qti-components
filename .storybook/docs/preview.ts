import { baselineOverlayDecorator } from '../extensions/baseline-overlay';
import { webComponentInspectDecorator } from '../extensions/webcomponent-inspect';
import lab, { loaders } from '../preview';
import AutodocsTemplate from './autodocs-template.mdx';

import type { Preview } from '@storybook/web-components-vite';

/** The lab's own tools (the VRT baseline overlay, the parts/states/roles outlines) stay in the lab. */
const labTools: unknown[] = [baselineOverlayDecorator, webComponentInspectDecorator];

/**
 * The host docs' preview: the lab's (themes, styles, every element registered), with every story
 * turned into an example on its component's docs page: `!dev` keeps the stories themselves out of
 * the sidebar. As in the lab, a file has a docs page only when its meta says `autodocs`, so this
 * Storybook shows no page the lab does not have (see `main.ts` here).
 */
const preview: Preview = {
  ...lab,
  loaders,
  // Only the theme presets remain in the toolbar.
  decorators: (lab.decorators as unknown[]).filter(decorator => !labTools.includes(decorator)) as Preview['decorators'],
  globalTypes: {},
  parameters: {
    ...lab.parameters,
    // Every component page (autodocs-template.mdx): the title; what is only partly supported
    // (blocks/support-notice.tsx, from the support matrix); the text, which is JSDoc (the
    // component's through the custom-elements manifest, or the story file's meta); then every story
    // as an example with its own JSDoc and its source collapsed. No Controls.
    // The contents list both levels: a reference page has a heading per member, grouped.
    docs: { ...lab.parameters?.docs, page: AutodocsTemplate, toc: { headingSelector: 'h2, h3' } },
    options: {
      storySort: {
        method: 'alphabetical',
        // Reading order for a host: the guides, the generated reference, then the interactions.
        order: [
          'Getting started',
          'Implementation',
          ['Build a player', 'Theming', 'State'],
          'Reference',
          ['Host API', 'qti-test', 'Hooks', 'QTI support'],
          'Interactions'
        ]
      }
    }
  },
  tags: ['!autodocs', '!dev']
};

export default preview;
