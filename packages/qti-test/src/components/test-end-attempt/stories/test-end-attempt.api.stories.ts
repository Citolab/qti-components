import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../qti-test/getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../../qti-test/qti-test';

/**
 * What a host can rely on from `<test-end-attempt>` (`plans/host-api.md`): a button that ends the
 * attempt of the item on screen, or of the item its `item` names, wherever it sits in the navigation.
 */
const meta: Meta = {
  title: 'QTI behaviour/test-end-attempt/API',
  component: 'test-end-attempt',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The value of one variable of one item, as the test keeps it in its state. */
const variable = (test: QtiTest, item: string, name: string) =>
  test.state.test.items.find(i => i.identifier === item)?.variables.find(v => v.identifier === name)?.value;

/** The test's item variables are read as numbers; a variable the item has not set yet counts as 0. */
const count = (test: QtiTest, item: string, name: string) => Number(variable(test, item, name) ?? 0);

export const EndsTheAttemptOfTheItemOnScreen: Story = {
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
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step('The candidate chooses Light: the attempt is not ended, so the item has no attempt yet', async () => {
      await userEvent.click(await canvas.findByShadowText('Light'));
      expect(count(test, 'GS-photosynthesis', 'numAttempts')).toBe(0);
    });

    await step('The candidate ends the attempt: the item counts one attempt and scores 1', async () => {
      await userEvent.click(canvas.getByText('End attempt'));
      await waitFor(() => expect(count(test, 'GS-photosynthesis', 'numAttempts')).toBe(1));
      expect(Number(variable(test, 'GS-photosynthesis', 'SCORE'))).toBe(1);
    });
  }
};

export const EndsTheAttemptOfTheNamedItemWhileTheSectionIsOnScreen: Story = {
  render: () =>
    html`<qti-test navigate="section" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-end-attempt item="GS-photosynthesis">End first item</test-end-attempt>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<QtiTest>('qti-test')!;
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step('The candidate chooses Light on the first item: no attempt is counted yet', async () => {
      await userEvent.click(await canvas.findByShadowText('Light'));
      expect(count(test, 'GS-photosynthesis', 'numAttempts')).toBe(0);
    });

    await step('The button names the first item: its attempt ends and it counts one attempt', async () => {
      await userEvent.click(canvas.getByText('End first item'));
      await waitFor(() => expect(count(test, 'GS-photosynthesis', 'numAttempts')).toBe(1));
    });
  }
};
