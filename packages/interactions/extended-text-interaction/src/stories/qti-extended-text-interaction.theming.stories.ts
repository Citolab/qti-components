import { html } from 'lit';
import { expect } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiExtendedTextInteraction } from '../qti-extended-text-interaction';

type Story = StoryObj<QtiExtendedTextInteraction>;

/**
 * ## Theming Stories
 *
 * How the theme paints the extended text. A host styles with tokens only (plans/host-api.md →
 * Decided, "Hosts style with tokens only"); the text size is not a token but inherits.
 */
const meta: Meta<QtiExtendedTextInteraction> = {
  component: 'qti-extended-text-interaction',
  title: 'Interactions/Extended Text/Theming',
  tags: ['theming']
};
export default meta;

export const FollowsTheSurroundingTextSize: Story = {
  name: 'The written answer follows the text size around it',
  render: () => html`
    <div style="font-size: 24px">
      <qti-extended-text-interaction
        response-identifier="RESPONSE"
        aria-label="Antwoord"
      ></qti-extended-text-interaction>
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    const field = within(canvasElement).getByShadowRole('textbox');
    await step('The item text is set at 24px: the answer field writes at 24px too', async () => {
      await expect(getComputedStyle(field).fontSize).toBe('24px');
    });
  }
};
