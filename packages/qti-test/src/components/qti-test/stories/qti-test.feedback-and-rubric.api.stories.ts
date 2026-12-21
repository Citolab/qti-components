import { html, render } from 'lit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { FEEDBACK_AND_RUBRIC_TEST } from '../feedback-and-rubric.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { FeedbackEventDetail, RubricPlacement } from '@qti-components/elements';

/**
 * The events that let a host place an item's feedback and instructions itself, on `<qti-test>`
 * (`plans/host-api.md` → Hooks): `qc-item-feedback-show`, `qc-item-feedback-hidden` and
 * `qc-item-rubric-place`. Cancelled, the item leaves the content to the host.
 */
const meta: Meta = {
  title: 'API Reference/Test feedback and instructions',
  component: 'qti-test',
  parameters: { testTimeout: 30000 }
};
export default meta;

const QUESTION = 'What is the capital of the Netherlands?';
const FEEDBACK = 'The government sits there, but it is not the capital.';
const INSTRUCTIONS = 'Choose one answer.';

/** The test, made before it is in the page so the listeners hear its first event. */
const place = async (canvasElement: HTMLElement, cancel: (event: Event) => void = () => {}) => {
  const container = document.createElement('div');
  render(
    html`<qti-test navigate="item" src=${FEEDBACK_AND_RUBRIC_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-end-attempt>Check</test-end-attempt>
      </test-navigation>
    </qti-test>`,
    container
  );
  // query-exception: qti-test has no accessible role or name.
  const host = container.querySelector('qti-test')!;
  const shown = fn<(event: CustomEvent<FeedbackEventDetail>) => void>();
  const hidden = fn<(event: CustomEvent<FeedbackEventDetail>) => void>();
  const rubric = fn<(event: CustomEvent<RubricPlacement>) => void>();
  host.addEventListener('qc-item-feedback-show', cancel);
  host.addEventListener('qc-item-rubric-place', cancel);
  host.addEventListener('qc-item-feedback-show', shown);
  host.addEventListener('qc-item-feedback-hidden', hidden);
  host.addEventListener('qc-item-rubric-place', rubric);
  within(canvasElement).getByTestId('host').append(container);
  await withinShadow(canvasElement).findByShadowText(QUESTION, {}, { timeout: 15000 });
  return { shown, hidden, rubric };
};

const choose = async (canvasElement: HTMLElement, name: string) =>
  userEvent.click(await withinShadow(canvasElement).findByShadowText(name));

const check = async (canvasElement: HTMLElement) =>
  userEvent.click(await withinShadow(canvasElement).findByShadowText('Check'));

/** Whether the first text stands above the second. */
const isAbove = (first: Element, second: Element) =>
  first.getBoundingClientRect().bottom <= second.getBoundingClientRect().top;

export const FeedbackShowsAndIsHiddenAgain: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const { shown, hidden } = await place(canvasElement);
    const feedback = withinShadow(canvasElement).getByShadowText(FEEDBACK);

    await step('A wrong answer: qc-item-feedback-show comes once and the feedback shows', async () => {
      await choose(canvasElement, 'The Hague');
      await check(canvasElement);
      await waitFor(() => expect(feedback.checkVisibility()).toBe(true));
      expect(shown).toHaveBeenCalledTimes(1);
      const { element, ...detail } = shown.mock.calls[0][0].detail;
      expect(detail).toEqual({
        kind: 'block',
        identifier: 'the-hague',
        outcomeIdentifier: 'FEEDBACK',
        item: 'capital-item'
      });
      expect(element).toContainElement(feedback);
      expect(hidden).not.toHaveBeenCalled();
    });

    await step('The right answer: the feedback is gone and qc-item-feedback-hidden says so', async () => {
      await choose(canvasElement, 'Amsterdam');
      await check(canvasElement);
      await waitFor(() => expect(feedback.checkVisibility()).toBe(false));
      expect(hidden).toHaveBeenCalledTimes(1);
      expect(hidden.mock.calls[0][0].cancelable).toBe(false);
      expect(hidden.mock.calls[0][0].detail).toEqual(shown.mock.calls[0][0].detail);
    });
  }
};

export const CancelledTheHostShowsTheFeedback: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const { shown, hidden } = await place(canvasElement, event => event.preventDefault());
    const feedback = withinShadow(canvasElement).getByShadowText(FEEDBACK);

    await step('qc-item-feedback-show is cancelled: the feedback stays hidden, its text is there to use', async () => {
      await choose(canvasElement, 'The Hague');
      await check(canvasElement);
      await waitFor(() => expect(shown).toHaveBeenCalledTimes(1));
      expect(feedback.checkVisibility()).toBe(false);
      expect(shown.mock.calls[0][0].detail.element).toHaveTextContent(FEEDBACK);
    });

    await step('The right answer: qc-item-feedback-hidden tells the host to take its feedback away', async () => {
      await choose(canvasElement, 'Amsterdam');
      await check(canvasElement);
      await waitFor(() => expect(hidden).toHaveBeenCalledTimes(1));
      expect(hidden.mock.calls[0][0].detail).toEqual(shown.mock.calls[0][0].detail);
      expect(feedback.checkVisibility()).toBe(false);
    });

    await step('The wrong answer again: qc-item-feedback-show asks the host again', async () => {
      await choose(canvasElement, 'The Hague');
      await check(canvasElement);
      await waitFor(() => expect(shown).toHaveBeenCalledTimes(2));
      expect(hidden).toHaveBeenCalledTimes(1);
      expect(feedback.checkVisibility()).toBe(false);
    });
  }
};

export const InstructionsGoAboveTheQuestion: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const { rubric } = await place(canvasElement);

    await step('qc-item-rubric-place: nobody takes the instructions, they are placed', async () => {
      expect(rubric).toHaveBeenCalledTimes(1);
      const { className, element } = rubric.mock.calls[0][0].detail;
      expect(className).toBe('qti-rubric-discretionary-placement');
      const instructions = withinShadow(canvasElement).getByShadowText(INSTRUCTIONS);
      expect(element).toContainElement(instructions);
      expect(element).toHaveAttribute('slot', 'qti-rubric-block');
      expect(isAbove(instructions, withinShadow(canvasElement).getByShadowText(QUESTION))).toBe(true);
    });
  }
};

export const CancelledTheInstructionsStayWhereTheyAre: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const { rubric } = await place(canvasElement, event => event.preventDefault());

    await step('qc-item-rubric-place is cancelled: the instructions are not placed', async () => {
      expect(rubric).toHaveBeenCalledTimes(1);
      const { element } = rubric.mock.calls[0][0].detail;
      expect(element).not.toHaveAttribute('slot');
      const instructions = withinShadow(canvasElement).getByShadowText(INSTRUCTIONS);
      expect(isAbove(withinShadow(canvasElement).getByShadowText(QUESTION), instructions)).toBe(true);
    });
  }
};
