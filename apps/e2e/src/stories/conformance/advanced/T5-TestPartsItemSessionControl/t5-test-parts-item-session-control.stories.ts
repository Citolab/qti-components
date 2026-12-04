import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import { candidateIn } from '../../conformance-candidate';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The suite's "T5 - Test Parts - Item Session Control" sample (Advanced profile), loaded unmodified
 * from `public/assets/qti-conformance/Advanced/T5/`: one nonlinear, individual test part whose
 * `qti-item-session-control max-attempts="0"` gives every item unlimited attempts, and three items.
 * The QTI 3 conformance page counts a story without the `todo` tag as tested.
 */
const meta: Meta = {
  title: 'Testing/Conformance/advanced/T5 - Test Parts - Item Session Control',
  parameters: { controls: { disable: true }, a11y: { test: 'off' } },
  render: () => html`
    <qti-test navigate="item">
      <test-navigation>
        <test-container test-url="/assets/qti-conformance/Advanced/T5/assessment.xml"></test-container>
        <test-end-attempt>End attempt</test-end-attempt>
        <test-next>Next</test-next>
      </test-navigation>
    </qti-test>
  `
};
export default meta;

export const T5_L2_D1: Story = {
  name: 'T5-L2-D1',
  parameters: {
    docs: {
      description: {
        story:
          'for assessment.xml testPart-1, for any of the assessment items within the test part is being responded, the number of attempts per AssessmentItem per candidate is unlimited.'
      }
    },
    testTimeout: 120000
  },
  play: async ({ canvasElement, step }) => {
    const candidate = candidateIn(canvasElement);
    const endAttempt = await candidate.button('End attempt');
    const attempts = (itemRef: string) =>
      candidate
        .test()
        .testContext.items.find(item => item.identifier === itemRef)
        ?.variables.find(variable => variable.identifier === 'numAttempts')?.value;

    // The suite's headings, as they are: item 1's lacks the dash after "Test Parts".
    const headings = {
      1: 'T5 - Test Parts Item Session Control - Item 1',
      2: 'T5 - Test Parts - Item Session Control - Item 2'
    };
    for (const item of [1, 2] as const) {
      await step(`Item ${item}: the candidate answers and ends the attempt five times`, async () => {
        await candidate.sees(headings[item]);
        const itemRef = candidate.itemRef()!;
        for (let attempt = 1; attempt <= 5; attempt++) {
          await candidate.choose(attempt % 2 ? 'Choice 1' : 'Choice 2');
          await candidate.press('End attempt');
          await waitFor(() => expect(attempts(itemRef)).toBe(String(attempt)));
        }
      });

      await step(`Item ${item}: after five attempts, End attempt is still enabled`, async () => {
        await waitFor(() => expect(endAttempt).toBeEnabled());
      });

      if (item === 1) await step('The candidate goes to the next item', () => candidate.press('Next'));
    }
  }
};
