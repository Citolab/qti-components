import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on from `<test-view-toggle>` (`plans/host-api.md`): a click switches the `view`
 * of `<qti-test>` between the candidate's view and the scorer's, and its template shows the view it is in.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/View/test-view-toggle/API',
  component: 'test-view-toggle',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The test, as far as this story reads it: its `view`. */
type Test = HTMLElement & { view: string };

export const ClickSwitchesBetweenCandidateAndScorerView: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-view-toggle>
          <template>Showing the {{ view }} view</template>
        </test-view-toggle>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;

    await step('The test opens in the candidate view: the toggle shows it', async () => {
      expect(await canvas.findByText('Showing the candidate view', {}, { timeout: 10000 })).toBeInTheDocument();
      expect(test.view).toBe('candidate');
    });

    await step('The toggle is clicked: the test shows the scorer view, and the toggle says so', async () => {
      await userEvent.click(canvas.getByText(/Showing the candidate view/));
      await waitFor(() => expect(test.view).toBe('scorer'));
      expect(await canvas.findByText('Showing the scorer view')).toBeInTheDocument();
    });

    await step('The toggle is clicked again: the candidate view is back', async () => {
      await userEvent.click(canvas.getByText(/Showing the scorer view/));
      await waitFor(() => expect(test.view).toBe('candidate'));
      expect(await canvas.findByText('Showing the candidate view')).toBeInTheDocument();
    });
  }
};
