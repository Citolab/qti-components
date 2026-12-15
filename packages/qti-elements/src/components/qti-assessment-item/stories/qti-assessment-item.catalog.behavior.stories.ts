import { html } from 'lit';
import { expect } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * An item's `qti-catalog-info` holds support content (cards: a glossary entry, a simplified text, a
 * sign-language video) that `data-catalog-idref` in the item body points to. It is not part of what the
 * candidate reads: a card shows only when a support feature asks for it. Catalogs are not supported yet
 * (`plans/ROADMAP.md` → Not yet in a sub-roadmap), so the item shows none of it (#592).
 */
const meta: Meta = {
  title: 'QTI behaviour/Catalogs',
  component: 'qti-assessment-item',
  tags: ['!autodocs', 'qti-spec']
};
export default meta;

export const CatalogContentIsNotShown: StoryObj = {
  render: () => html`
    <qti-assessment-item identifier="catalog-item" title="An item with a catalog">
      <qti-item-body>
        <p>The letters on the sweatshirt are an <span data-catalog-idref="glosscat">acronym</span>.</p>
      </qti-item-body>
      <qti-catalog-info>
        <qti-catalog id="glosscat">
          <qti-card support="glossary-on-screen">
            <qti-html-content>An abbreviation formed from the first letters of other words.</qti-html-content>
          </qti-card>
        </qti-catalog>
      </qti-catalog-info>
    </qti-assessment-item>
  `,
  play: async ({ canvasElement, step }) => {
    const screen = within(canvasElement);
    await step('The candidate sees the item body, with the glossary term in it', async () => {
      await expect(await screen.findByShadowText('acronym')).toBeVisible();
    });
    await step('The glossary card for "acronym" is not shown with the item', async () => {
      await expect(
        await screen.findByShadowText('An abbreviation formed from the first letters of other words.')
      ).not.toBeVisible();
    });
  }
};
