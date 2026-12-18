import { html } from 'lit';
import { expect } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTextEntryInteraction } from '../qti-text-entry-interaction';

type Story = StoryObj<QtiTextEntryInteraction>;

/**
 * ## Theming Stories
 *
 * How the theme paints the text entry. A host styles with tokens only (plans/host-api.md →
 * Decided, "Hosts style with tokens only"); the text size is not a token but inherits.
 */
const meta: Meta<QtiTextEntryInteraction> = {
  component: 'qti-text-entry-interaction',
  title: 'Interactions/Text Entry/Theming',
  tags: ['theming']
};
export default meta;

export const FollowsTheSurroundingTextSize: Story = {
  name: 'The typed answer follows the text size around it',
  render: () => html`
    <p style="font-size: 24px">
      Antwoord:
      <qti-text-entry-interaction response-identifier="RESPONSE" aria-label="Antwoord"></qti-text-entry-interaction>
    </p>
  `,
  play: async ({ canvasElement, step }) => {
    const field = within(canvasElement).getByShadowRole('textbox');
    await step('The sentence is set at 24px: the field writes at 24px too', async () => {
      await expect(getComputedStyle(field).fontSize).toBe('24px');
    });
  }
};
