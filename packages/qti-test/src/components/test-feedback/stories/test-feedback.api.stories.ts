import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';
import { FEEDBACK_TEST } from '../test-feedback.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on from `<test-feedback>` (`plans/host-api.md` → Test plugins): it shows the
 * test's `qti-test-feedback` that applies, where the host places it. `access="atEnd"` shows it once the
 * test is submitted; `access="during"` after each run of the test's outcome processing.
 */
const meta: Meta = {
  title: 'QTI behaviour/test-feedback/API',
  component: 'test-feedback',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

const render = () =>
  html`<qti-test navigate="item" src=${FEEDBACK_TEST}>
    <test-navigation>
      <test-container></test-container>
      <test-end-attempt>Check</test-end-attempt>
      <test-submit>Submit test</test-submit>
      <test-feedback data-testid="at-end"></test-feedback>
      <test-feedback data-testid="during" access="during"></test-feedback>
    </test-navigation>
  </qti-test>`;

/** The item is on screen and ready for an answer. */
const itemLoaded = (canvasElement: HTMLElement) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, 'Capital');
      if (!item) throw new Error('the item is not loaded yet');
      return item;
    },
    { timeout: 15000 }
  );

/** The candidate picks a choice and ends the attempt: the item is scored. */
async function answer(canvasElement: HTMLElement, choice: string) {
  const item = await itemLoaded(canvasElement);
  const canvas = within(canvasElement);
  const check = canvas.getByShadowText('Check');
  await waitFor(() => expect(check).toBeEnabled(), { timeout: 10000 });
  await userEvent.click(within(item).getByText(choice));
  await userEvent.click(check);
  const scored = item as unknown as { getOutcome(id: string): { value: unknown } | undefined };
  await waitFor(() => expect(scored.getOutcome('SCORE')?.value).toBe(choice === 'Amsterdam' ? '1' : '0'));
}

export const ShowsNothingBeforeTheTestIsSubmitted: Story = {
  render,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await itemLoaded(canvasElement);
    await step('The candidate has not submitted the test: no end-of-test feedback shows', () => {
      expect(canvas.getByTestId('at-end')).toBeEmptyDOMElement();
      expect(canvas.queryByText('Well done')).toBeNull();
      expect(canvas.queryByText('Try again')).toBeNull();
    });
  }
};

export const ShowsTheEndOfTestFeedbackThatAppliesAfterSubmit: Story = {
  render,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('The candidate answers Amsterdam (correct) and checks it', () => answer(canvasElement, 'Amsterdam'));
    await step('Before submitting: no end-of-test feedback yet', () => {
      expect(within(canvas.getByTestId('at-end')).queryByText('Well done')).toBeNull();
    });
    await step('The candidate submits the test: "Well done" shows, "Try again" does not', async () => {
      await userEvent.click(canvas.getByShadowText('Submit test'));
      const atEnd = within(canvas.getByTestId('at-end'));
      await waitFor(() => expect(atEnd.getByRole('heading', { name: 'Well done' })).toBeVisible());
      expect(atEnd.queryByText('Try again')).toBeNull();
    });
    await step('The feedback prints the test outcome: "You scored 1 point"', async () => {
      // query-exception: the printed value is a bare text node in qti-printed-variable's shadow root; no accessible query reaches it
      const printed = canvas.getByTestId('at-end').querySelector('qti-printed-variable');
      expect(printed).not.toBeNull();
      await waitFor(() => expect(printed!.shadowRoot?.textContent?.trim()).toBe('1'));
    });
  }
};

export const ShowsTheOtherFeedbackForAWrongAnswer: Story = {
  render,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('The candidate answers Rotterdam (wrong) and checks it', () => answer(canvasElement, 'Rotterdam'));
    await step('The candidate submits the test: "Try again" shows, "Well done" does not', async () => {
      await userEvent.click(canvas.getByShadowText('Submit test'));
      const atEnd = within(canvas.getByTestId('at-end'));
      await waitFor(() => expect(atEnd.getByRole('heading', { name: 'Try again' })).toBeVisible());
      expect(atEnd.queryByText('Well done')).toBeNull();
    });
  }
};

export const ShowsDuringFeedbackAfterEachScoring: Story = {
  render,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await itemLoaded(canvasElement);
    await step('Before the item is scored: no feedback during the test', () => {
      expect(canvas.getByTestId('during')).toBeEmptyDOMElement();
    });
    await step(
      'The candidate answers Amsterdam and checks it: "You have scored a point" shows before the test is submitted',
      async () => {
        await answer(canvasElement, 'Amsterdam');
        const during = within(canvas.getByTestId('during'));
        await waitFor(() => expect(during.getByText('You have scored a point.')).toBeVisible());
        expect(canvas.getByTestId('at-end')).toBeEmptyDOMElement();
      }
    );
  }
};
