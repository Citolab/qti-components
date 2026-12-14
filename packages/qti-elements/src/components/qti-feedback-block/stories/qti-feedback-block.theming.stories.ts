import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiFeedbackBlock } from '../qti-feedback-block';

type Story = StoryObj<QtiFeedbackBlock>;

/**
 * ## Theming Stories
 *
 * How a host repaints feedback with the theme's optional inputs (CONTRACT §8): `--qc-color-feedback`
 * (the fill), `--qc-shadow-feedback` (the shadow) and `--qc-color-feedback-accent` (a bar on the start
 * side). Set on the page, or on one feedback through the item's own class, for a colour per verdict.
 */
const meta: Meta<QtiFeedbackBlock> = {
  component: 'qti-feedback-block',
  title: 'Elements/qti-feedback-block/Theming',
  tags: ['theming']
};
export default meta;

/** The box the theme paints: it exists only while the feedback shows. */
const bubble = (canvasElement: HTMLElement, identifier: string): HTMLElement | null => {
  // query-exception: the paint is on the feedback's own part; no accessible query reaches a box's style.
  const block = canvasElement.querySelector<HTMLElement>(`qti-feedback-block[identifier="${identifier}"]`)!;
  // query-exception: as above.
  return block.shadowRoot?.querySelector<HTMLElement>('[part="feedback"]') ?? null;
};

const item = html`
  <style>
    qti-feedback-block.good {
      --qc-color-feedback: rgb(1, 2, 3);
      --qc-color-feedback-accent: rgb(4, 5, 6);
      --qc-shadow-feedback: none;
    }
  </style>
  <qti-assessment-item identifier="feedback-tokens" title="Feedback tokens" adaptive="false" time-dependent="false">
    <qti-outcome-declaration identifier="FEEDBACK" cardinality="multiple" base-type="identifier">
      <qti-default-value>
        <qti-value>plain</qti-value>
        <qti-value>good</qti-value>
      </qti-default-value>
    </qti-outcome-declaration>
    <qti-item-body>
      <qti-feedback-block outcome-identifier="FEEDBACK" identifier="plain" show-hide="show">
        <p>Feedback as the theme draws it.</p>
      </qti-feedback-block>
      <qti-feedback-block class="good" outcome-identifier="FEEDBACK" identifier="good" show-hide="show">
        <p>Feedback the host painted.</p>
      </qti-feedback-block>
    </qti-item-body>
  </qti-assessment-item>
`;

export const HostRepaintsOneFeedback: Story = {
  name: 'A host gives one feedback its own fill, a bar and no shadow',
  render: () => item,
  play: async ({ canvasElement, step }) => {
    await step('Feedback the host did not touch keeps the bubble: a shadow and no bar', async () => {
      await waitFor(() => {
        const box = bubble(canvasElement, 'plain');
        expect(box).not.toBeNull();
        const style = getComputedStyle(box!);
        expect(style.boxShadow).not.toBe('none');
        expect(style.borderInlineStartWidth).toBe('0px');
      });
    });
    await step('The repainted feedback is filled rgb(1, 2, 3), has an rgb(4, 5, 6) bar and no shadow', async () => {
      await waitFor(() => {
        const box = bubble(canvasElement, 'good');
        expect(box).not.toBeNull();
        const style = getComputedStyle(box!);
        expect(style.backgroundColor).toBe('rgb(1, 2, 3)');
        expect(style.borderInlineStartColor).toBe('rgb(4, 5, 6)');
        expect(style.borderInlineStartStyle).toBe('solid');
        expect(style.boxShadow).toBe('none');
      });
    });
  }
};
