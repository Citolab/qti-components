import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../qti-test/getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../../qti-test/qti-test';

/**
 * What a host hears when `<test-end-attempt>` ends an attempt: `qc-item-attempt-ended`, once, with
 * the item and its counted attempt (`plans/host-api.md` → `<qti-item>` events).
 */
const meta: Meta = {
  title: 'QTI behaviour/test-end-attempt/API',
  component: 'test-end-attempt',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

export const EndingTheAttemptAnnouncesTheItemOnce: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-end-attempt>End attempt</test-end-attempt>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<QtiTest>('qti-test')!;
    const attemptEnded = fn<(event: CustomEvent) => void>();
    test.addEventListener('qc-item-attempt-ended', attemptEnded as EventListener);
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step('The candidate chooses Light: no attempt has ended, so nothing is announced', async () => {
      await userEvent.click(await canvas.findByShadowText('Light'));
      expect(attemptEnded).not.toHaveBeenCalled();
    });

    await step('The candidate ends the attempt: the item is announced once, with its one attempt', async () => {
      await userEvent.click(canvas.getByText('End attempt'));
      await waitFor(() => expect(attemptEnded).toHaveBeenCalledTimes(1));
      expect(attemptEnded.mock.calls[0][0].detail).toEqual(
        expect.objectContaining({ item: 'GS-photosynthesis', numAttempts: 1 })
      );
    });
  }
};
