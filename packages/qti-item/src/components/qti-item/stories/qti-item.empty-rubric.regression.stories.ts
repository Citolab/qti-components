import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import { getAssessmentItemFromItemContainer } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * Regression for #542: a rubric block whose content is empty takes no space in the scorer view,
 * not even the callout's padding, border or margin.
 */
const meta: Meta = {
  title: 'Regression/qti-item #542',
  component: 'qti-item',
  parameters: { controls: { disable: true } }
};
export default meta;

type Story = StoryObj;

export const ScorerViewEmptyRubricBlockTakesNoSpace: Story = {
  parameters: { testTimeout: 30000 },
  render: () =>
    html`<qti-item view="scorer">
      <item-container item-url="/assets/api/biologie/items/32ceta.xml"></item-container>
    </qti-item>`,
  play: async ({ canvasElement, step }) => {
    const assessmentItem = await getAssessmentItemFromItemContainer(canvasElement);
    const rubric = await waitFor(() => {
      const block = assessmentItem?.querySelector<HTMLElement>('qti-rubric-block#qtiScoringRubricBlock');
      if (!block) throw new Error('rubric block not parsed yet');
      return block;
    });

    await step('The scorer rubric block has no content, and shows no box', async () => {
      expect(rubric.querySelector<HTMLElement>('qti-content-body')?.matches(':empty')).toBe(true);
      expect(rubric.getBoundingClientRect().height).toBe(0);
      expect(getComputedStyle(rubric).paddingTop).toBe('0px');
      expect(getComputedStyle(rubric).borderInlineStartWidth).toBe('0px');
      expect(getComputedStyle(rubric).marginTop).toBe('0px');
    });
  }
};
