import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { SUBMITTABLE_TEST } from './test-submit.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on from `<test-submit>` (`plans/host-api.md`): a button that submits the test.
 * The test is scored, and `qc-test-submitted` says so; where the candidate goes next is the host's.
 */
const meta: Meta = {
  title: 'QTI behaviour/test-submit/API',
  component: 'test-submit',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The test, as far as this story reads it: whether its items are loaded. */
type Test = HTMLElement & { state: { test: { items: unknown[] } } };

export const SubmitsTheTestOnceAndSaysSo: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${SUBMITTABLE_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-submit>Submit test</test-submit>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;
    let submitted = 0;
    test.addEventListener('qc-test-submitted', () => submitted++);
    await waitFor(() => expect(test.state.test.items.length).toBeGreaterThan(0), { timeout: 10000 });

    await step('The candidate has not submitted: the test has sent no submission', () => {
      expect(submitted).toBe(0);
    });

    await step('The candidate submits the test: the test is scored and submitted once', async () => {
      await userEvent.click(canvas.getByText('Submit test'));
      await waitFor(() => expect(submitted).toBe(1));
    });
  }
};
