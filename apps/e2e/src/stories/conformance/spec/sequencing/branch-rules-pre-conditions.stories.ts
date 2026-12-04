import { html } from 'lit';
import { expect, userEvent, waitFor, within as withinLight } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import {
  getAssessmentItemFromTestContainerByDataTitle,
  getAssessmentItemsFromTestContainer
} from '../../../../../../../tools/testing/test-utils';
import {
  ITEM_BRANCH_RULE_TEST,
  ITEM_PRE_CONDITION_TEST,
  PART_BRANCH_RULE_TEST,
  PART_PRE_CONDITION_TEST,
  SECTIONS_TEST
} from './rules.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '@qti-components/test';

/**
 * Branch rules and pre-conditions on items, sections and test parts, checked against QTI 3
 * implementation guide §4.5.3:
 *
 * - "qti-pre-condition and qti-branch-rules on sections and item references are only considered
 *   when the sections and item references are in linear test parts … qti-pre-condition and
 *   qti-branch-rule on TestParts are always considered because TestParts within an assessment are
 *   implicitly linear."
 * - Branch rules on sections and test parts "are evaluated when the end of the section or test
 *   part is reached: item-level branch rules first, then section-level branch rules (in reverse),
 *   then test-part level branch rules."
 * - Then "evaluate preconditions on the target test part, section, or item, skipping to the next
 *   item after the target if any precondition evaluates to false."
 *
 * Every story: the candidate answers the choice item "Unattended Luggage", ends the attempt and
 * presses Next; the rules read its score, and the story checks which item is shown next. The 1EdTech
 * suite has no criterion for these, so they are `spec/` stories.
 */
const meta: Meta = {
  title: 'QTI behaviour/Branch rules and pre-conditions',
  tags: ['!autodocs', 'qti-spec'],
  parameters: { testTimeout: 30000 }
};
export default meta;

const testAt = (url: string) => () => html`
  <qti-test navigate="item">
    <test-navigation>
      <test-container test-url=${url}></test-container>
      <test-end-attempt>End Attempt</test-end-attempt>
      <test-next>Next</test-next>
      <test-item-link item-id="ITM-text_entry">On to the next part</test-item-link>
    </test-navigation>
  </qti-test>
`;

const RIGHT = 'You must stay with your luggage at all times.';
const WRONG = 'Do not let someone else look after your luggage.';
const SECOND = 'Richard III (Take 3)';
const THIRD = 'Writing a Postcard';
const NEXT_PART = 'On to the next part';

/**
 * The candidate answers the first item, ends the attempt and moves on: with Next inside a test
 * part, or, at the end of a part, with the link to the first item of the next one (Next stays inside
 * the part until roadmap 1 T7). Either way the test asks the rules where to go.
 */
const answerAndGoOn = async (canvasElement: HTMLElement, answer: string, moveOn = 'Next') => {
  const screen = within(canvasElement);
  await getAssessmentItemsFromTestContainer(canvasElement);
  const item = await waitFor(() => getAssessmentItemFromTestContainerByDataTitle(canvasElement, 'Unattended Luggage'), {
    timeout: 15000
  });
  await userEvent.click(withinLight(item).getByText(answer));
  await userEvent.click(await screen.findByShadowText('End Attempt'));
  const next = await screen.findByShadowText(moveOn);
  await waitFor(() => expect(next).toBeEnabled());
  await userEvent.click(next);
};

/**
 * §4.5.3 step 4: template processing and presentation come only after the branch rules and
 * pre-conditions settled on the target, so an item passed over is never rendered, and its template
 * processing never runs. An item that was presented is no longer `not_attempted`.
 */
const neverPresented = (canvasElement: HTMLElement, itemRef: string) => {
  // query-exception: the host element whose public `testContext` holds each item's completion status.
  const test = canvasElement.querySelector<QtiTest>('qti-test')!;
  const status = test.testContext.items
    .find(item => item.identifier === itemRef)
    ?.variables.find(variable => variable.identifier === 'completionStatus')?.value;
  expect(status).toBe('not_attempted');
};

const shows = async (canvasElement: HTMLElement, title: string): Promise<void> => {
  await waitFor(() => getAssessmentItemFromTestContainerByDataTitle(canvasElement, title), { timeout: 15000 });
};

export const ItemBranchRule: StoryObj = {
  name: 'A branch rule on an item jumps forward after that item',
  render: testAt(ITEM_BRANCH_RULE_TEST),
  play: async ({ canvasElement, step }) => {
    await step('Candidate answers right and presses Next', () => answerAndGoOn(canvasElement, RIGHT));
    await step('The branch rule fires: the third item is shown, the second is passed over', () =>
      shows(canvasElement, THIRD)
    );
    await step('The second item was never shown, so its template processing never ran', () =>
      neverPresented(canvasElement, 'ITM-text_entry')
    );
  }
};

export const ItemPreCondition: StoryObj = {
  name: 'A false pre-condition on an item skips it',
  render: testAt(ITEM_PRE_CONDITION_TEST),
  play: async ({ canvasElement, step }) => {
    await step('Candidate answers right and presses Next', () => answerAndGoOn(canvasElement, RIGHT));
    await step('The second item is only for a wrong answer: the third is shown', () => shows(canvasElement, THIRD));
    await step('The second item was never shown, so its template processing never ran', () =>
      neverPresented(canvasElement, 'ITM-text_entry')
    );
  }
};

export const SectionBranchRule: StoryObj = {
  name: 'A branch rule on a section fires at the end of that section',
  render: testAt(SECTIONS_TEST),
  play: async ({ canvasElement, step }) => {
    await step('Candidate answers right, the last item of section 1, and presses Next', () =>
      answerAndGoOn(canvasElement, RIGHT)
    );
    await step("Section 1's branch rule jumps to section 3, though section 2's pre-condition holds", () =>
      shows(canvasElement, THIRD)
    );
  }
};

export const SectionPreCondition: StoryObj = {
  name: 'A false pre-condition on a section skips the whole section',
  render: testAt(SECTIONS_TEST),
  play: async ({ canvasElement, step }) => {
    await step('Candidate answers wrong and presses Next: no branch rule fires', () =>
      answerAndGoOn(canvasElement, WRONG)
    );
    await step("Section 2's pre-condition needs a right answer: section 3 is shown", () => shows(canvasElement, THIRD));
  }
};

export const PartPreConditionAfterNonlinearPart: StoryObj = {
  name: 'A false pre-condition on a test part skips it, also after a nonlinear part',
  render: testAt(PART_PRE_CONDITION_TEST),
  play: async ({ canvasElement, step }) => {
    await step('Candidate answers right in the nonlinear first part and goes on to the next part', () =>
      answerAndGoOn(canvasElement, RIGHT, NEXT_PART)
    );
    await step('Part 2 is only for a wrong answer: part 3 is shown', () => shows(canvasElement, THIRD));
  }
};

export const PartPreConditionThatHolds: StoryObj = {
  name: 'A true pre-condition on a test part shows it',
  render: testAt(PART_PRE_CONDITION_TEST),
  play: async ({ canvasElement, step }) => {
    await step('Candidate answers wrong in the nonlinear first part and goes on to the next part', () =>
      answerAndGoOn(canvasElement, WRONG, NEXT_PART)
    );
    await step('Part 2 is shown', () => shows(canvasElement, SECOND));
  }
};

export const PartBranchRuleAfterNonlinearPart: StoryObj = {
  name: 'A branch rule on a nonlinear test part fires at the end of that part',
  render: testAt(PART_BRANCH_RULE_TEST),
  play: async ({ canvasElement, step }) => {
    await step('Candidate answers right in the nonlinear first part and goes on to the next part', () =>
      answerAndGoOn(canvasElement, RIGHT, NEXT_PART)
    );
    await step("Part 1's branch rule jumps to part 3", () => shows(canvasElement, THIRD));
  }
};
