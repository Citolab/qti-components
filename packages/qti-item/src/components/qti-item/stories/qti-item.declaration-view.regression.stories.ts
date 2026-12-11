import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import { getAssessmentItemFromItemContainer } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * Regression for #541: an outcome or response declaration with a `view` is data, not content, so
 * it is never displayed, whatever audience the item is shown to.
 */
const meta: Meta = {
  title: 'Regression/qti-item #541',
  component: 'qti-item',
  parameters: { controls: { disable: true } }
};
export default meta;

type Story = StoryObj;

export const ScorerViewHidesOutcomeDeclarationWithView: Story = {
  parameters: { testTimeout: 30000 },
  render: () =>
    html`<qti-item view="scorer">
      <item-container item-url="/assets/api/biologie/items/32eukv.xml"></item-container>
    </qti-item>`,
  play: async ({ canvasElement, step }) => {
    const assessmentItem = await getAssessmentItemFromItemContainer(canvasElement);
    const declaration = await waitFor(() => {
      const element = assessmentItem?.querySelector('qti-outcome-declaration[view="scorer"]');
      if (!element) throw new Error('declaration not parsed yet');
      return element;
    });

    await step('In scorer view the outcome declaration with view="scorer" is not displayed', async () => {
      expect(getComputedStyle(declaration).display).toBe('none');
    });
  }
};
