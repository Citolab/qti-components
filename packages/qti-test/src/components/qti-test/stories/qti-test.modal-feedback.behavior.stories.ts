import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { MODAL_FEEDBACK_TEST } from '../modal-feedback.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * Modal feedback opens as a dialog when the candidate has just checked an answer. When the candidate
 * comes back to the question later, the feedback still applies, but nothing was checked: it then shows
 * inline, below the question, with nothing to close. Checking again opens the dialog again.
 *
 * QTI: modal feedback "is shown to the candidate directly following response processing" (information
 * model §5.93), and "an implementation may simply display modal feedback in-line in the item"
 * (implementation guide §3.7.3). Who looks at the test (`view`) plays no part in it.
 */
const meta: Meta = {
  title: 'Elements/qti-modal-feedback/behavior',
  parameters: { testTimeout: 30000 }
};
export default meta;

const FEEDBACK = 'The government sits there, but it is not the capital.';

export const InlineWhenTheCandidateComesBack: StoryObj = {
  render: () =>
    html`<qti-test navigate="item" src=${MODAL_FEEDBACK_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-prev>Previous</test-prev>
        <test-end-attempt>Check</test-end-attempt>
        <test-next>Next</test-next>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const screen = within(canvasElement);
    const press = async (name: string) => userEvent.click(await screen.findByShadowText(name));
    const question = (country: string) =>
      screen.findByShadowText(`What is the capital of ${country}?`, {}, { timeout: 15000 });

    await question('the Netherlands');

    await step('Candidate chooses The Hague and checks: the feedback opens in a dialog', async () => {
      await press('The Hague');
      await press('Check');
      await waitFor(() => expect(screen.getByShadowRole('dialog')).toBeVisible());
      expect(screen.getByShadowText(FEEDBACK).checkVisibility()).toBe(true);
    });

    await step('Candidate closes the feedback: it is gone', async () => {
      await userEvent.click(screen.getByShadowRole('button', { name: 'Close' }));
      await waitFor(() => expect(screen.getByShadowText(FEEDBACK).checkVisibility()).toBe(false));
    });

    await step('Candidate goes to the next question and back: the feedback stands below the question', async () => {
      await press('Next');
      await question('Belgium');
      await press('Previous');
      const prompt = await question('the Netherlands');
      await waitFor(() => expect(screen.getByShadowText(FEEDBACK).checkVisibility()).toBe(true));
      expect(screen.queryByShadowRole('dialog')).toBeNull();
      expect(screen.getByShadowText(FEEDBACK).getBoundingClientRect().top).toBeGreaterThan(
        prompt.getBoundingClientRect().bottom
      );
    });

    await step('Candidate checks the same answer again: the feedback opens in a dialog again', async () => {
      await press('Check');
      await waitFor(() => expect(screen.getByShadowRole('dialog')).toBeVisible());
    });
  }
};
