import { html } from 'lit';
import { expect, userEvent, waitFor, within as withinLight } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import {
  getAssessmentItemFromTestContainerByDataTitle,
  getAssessmentItemsFromTestContainer
} from '../../../../../../../tools/testing/test-utils';
import { BRANCH_ON_TEST_OUTCOME_TEST } from './sequencing.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * The order in which a test processes an item the candidate leaves, checked against QTI 3.
 *
 * Info model §2.9: "Outcome processing takes place each time the candidate submits the responses
 * for an item (when in individual submission mode) … the resulting values of the test-level
 * outcomes may be used … to control the behaviour of subsequent parts through the use of
 * pre-conditions and branch rules."
 *
 * Implementation guide §4.5.3, the flow after an attempt ends: (1) response and outcome processing,
 * (2) branch rules, (3) pre-conditions on the target, (4) template processing and presentation.
 *
 * The test: three items in a linear part. The first item's branch rule reads the test outcome
 * `TEST_SCORE` (the sum of the item scores), not the item's own score, and jumps to the third item
 * when it is at least 1. It can fire only when the test's outcome processing ran after the first
 * item was submitted.
 */
const meta: Meta = {
  title: 'QTI behaviour/Processing order between items',
  tags: ['!autodocs', 'qti-spec'],
  parameters: { testTimeout: 30000 }
};
export default meta;

const render = () => html`
  <qti-test navigate="item">
    <test-navigation>
      <test-container test-url=${BRANCH_ON_TEST_OUTCOME_TEST}></test-container>
      <test-end-attempt>End Attempt</test-end-attempt>
      <test-next>Next</test-next>
    </test-navigation>
  </qti-test>
`;

const RIGHT = 'You must stay with your luggage at all times.';
const WRONG = 'Do not let someone else look after your luggage.';

const candidate = async (canvasElement: HTMLElement) => {
  const screen = within(canvasElement);
  await getAssessmentItemsFromTestContainer(canvasElement);
  // query-exception: the test outcome is read from the host element, which has no role
  const test = canvasElement.querySelector('qti-test') as unknown as {
    getOutcome(identifier: string): { value: unknown } | null;
  };
  return {
    answerFirstItem: async (answer: string) => {
      const item = await waitFor(
        () => getAssessmentItemFromTestContainerByDataTitle(canvasElement, 'Unattended Luggage'),
        {
          timeout: 15000
        }
      );
      await userEvent.click(withinLight(item).getByText(answer));
      await userEvent.click(await screen.findByShadowText('End Attempt'));
    },
    next: async () => {
      const next = await screen.findByShadowText('Next');
      await waitFor(() => expect(next).toBeEnabled());
      await userEvent.click(next);
    },
    testScore: () => Number(test.getOutcome('TEST_SCORE')?.value),
    seesItem: (title: string) =>
      waitFor(() => getAssessmentItemFromTestContainerByDataTitle(canvasElement, title), { timeout: 15000 })
  };
};

export const BranchRuleReadsTheTestOutcomeOfThePreviousItem: StoryObj = {
  name: 'A branch rule on a test outcome sees the item the candidate just submitted',
  render,
  play: async ({ canvasElement, step }) => {
    const { answerFirstItem, next, testScore, seesItem } = await candidate(canvasElement);

    await step('Candidate answers the first item right and ends the attempt', () => answerFirstItem(RIGHT));
    await step('The test outcome TEST_SCORE is 1 at once, before Next (§2.9)', async () => {
      await waitFor(() => expect(testScore()).toBe(1));
    });
    await step('Candidate presses Next: the branch rule fires and the third item is shown (§4.5.3)', async () => {
      await next();
      await seesItem('Writing a Postcard');
    });
  }
};

export const BranchRuleOnATestOutcomeThatStaysBelowItsTarget: StoryObj = {
  name: 'A branch rule on a test outcome does not fire when the submitted item keeps it low',
  render,
  play: async ({ canvasElement, step }) => {
    const { answerFirstItem, next, testScore, seesItem } = await candidate(canvasElement);

    await step('Candidate answers the first item wrong and ends the attempt', () => answerFirstItem(WRONG));
    await step('The test outcome TEST_SCORE is 0', async () => {
      await waitFor(() => expect(testScore()).toBe(0));
    });
    await step('Candidate presses Next: nothing branches and the second item is shown', async () => {
      await next();
      await seesItem('Richard III (Take 3)');
    });
  }
};
