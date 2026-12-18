import { html, nothing } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host hears when an end-attempt interaction ends an attempt: `qc-item-attempt-ended` on the
 * item, once, with its counted attempt. A hint button that does not count (`count-attempt="false"`)
 * ends nothing that is counted, so nothing is announced.
 */
const meta: Meta = {
  title: 'QTI behaviour/End Attempt interaction/API',
  component: 'qti-end-attempt-interaction',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

const itemWithButton = (countAttempt: string | null) => html`
  <qti-assessment-item identifier="END-ITEM">
    <qti-item-body>
      <qti-end-attempt-interaction
        response-identifier="END"
        title="end attempt"
        count-attempt=${countAttempt ?? nothing}
      ></qti-end-attempt-interaction>
    </qti-item-body>
  </qti-assessment-item>
`;

export const ButtonAnnouncesTheEndedAttemptOnce: Story = {
  render: () => itemWithButton(null),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: the item has no accessible role or name.
    const item = canvasElement.querySelector<HTMLElement>('qti-assessment-item')!;
    const attemptEnded = fn<(event: CustomEvent) => void>();
    item.addEventListener('qc-item-attempt-ended', attemptEnded as EventListener);

    await step('The candidate presses the button: the attempt ends and the item announces it once', async () => {
      await userEvent.click(await canvas.findByShadowText('end attempt'));
      await waitFor(() => expect(attemptEnded).toHaveBeenCalledTimes(1));
      expect(attemptEnded.mock.calls[0][0].detail).toEqual(
        expect.objectContaining({ item: 'END-ITEM', numAttempts: 1 })
      );
    });
  }
};

export const HintThatDoesNotCountAnnouncesNothing: Story = {
  render: () => itemWithButton('false'),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: the item has no accessible role or name.
    const item = canvasElement.querySelector<HTMLElement>('qti-assessment-item')!;
    const attemptEnded = fn<(event: CustomEvent) => void>();
    item.addEventListener('qc-item-attempt-ended', attemptEnded as EventListener);

    await step('The candidate presses the hint button: no counted attempt, so nothing is announced', async () => {
      await userEvent.click(await canvas.findByShadowText('end attempt'));
      expect(attemptEnded).not.toHaveBeenCalled();
    });
  }
};
