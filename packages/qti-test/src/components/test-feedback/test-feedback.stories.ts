import { html } from 'lit';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import { FEEDBACK_TEST } from './test-feedback.fixtures';

import type { TestFeedback } from './test-feedback';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

const { events, args, argTypes, template } = getStorybookHelpers('test-feedback');

type Story = StoryObj<TestFeedback & typeof args>;

/**
 * `<test-feedback>` shows the test's feedback (`qti-test-feedback`) where the host places it. QTI
 * decides when it applies; where it shows is the host's.
 *
 * - **`access="atEnd"`** (the default) shows the end-of-test feedback whose outcome matches, once the
 *   test is submitted (`<test-submit>` or `qtiTest.submit()`).
 * - **`access="during"`** shows the during-the-test feedback after each run of the test's outcome
 *   processing, for example right after the candidate ends an attempt.
 *
 * The feedback's content is copied into the element, so the page's CSS styles it and a
 * `qti-printed-variable` in it prints the test's outcome. The element is hidden while nothing applies.
 *
 * Try it: answer the question, press **Check**, then **Submit test**.
 */
const meta: Meta<TestFeedback> = {
  tags: ['autodocs'],
  title: 'QTI Test/Plugins/Test feedback',
  component: 'test-feedback',
  args,
  argTypes,
  parameters: {
    actions: {
      handles: events
    }
  }
};
export default meta;

export const Default: Story = {
  tags: ['no-tests'],
  render: args =>
    html`<qti-test navigate="item" src=${FEEDBACK_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-end-attempt>Check</test-end-attempt>
        <test-submit>Submit test</test-submit>
        <test-feedback access="during"></test-feedback>
        ${template(args)}
      </test-navigation>
    </qti-test>`
};
