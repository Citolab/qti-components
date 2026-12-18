import { html } from 'lit';
import { expect, userEvent } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';
import { SCORING_TEST, SIMULTANEOUS_TEST } from './test-scoring-feedback.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { TestTransformDetail } from '@qti-components/test';

/**
 * What a host can rely on from `<test-scoring-feedback>` (`plans/host-api.md`): one line about the item
 * on screen, its text taken from the `data-text-*` attributes the host gives. The texts are shown in
 * their situation: no response, a machine score above 0 or 0, an informational item, a part that is
 * still in progress. Not covered by a play function: `data-score-unknown` (an `externalMachine` item
 * with no score yet; no fixture item reaches it with a valid response) and `data-text-partially-correct`
 * (the component does not read it at all).
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Scoring/test-scoring-feedback/API',
  component: 'test-scoring-feedback',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The item-ref of the one item in the scoring test. */
const ITEM_REF = 'ref-test-scoring-buttons';

/** Put the one item-ref in the `informational` category, the QTI way: `category` on the item-ref. */
const markInformational = ({ detail }: CustomEvent<TestTransformDetail>) =>
  detail.transformer.fn(xml =>
    xml.querySelector(`qti-assessment-item-ref[identifier="${ITEM_REF}"]`)?.setAttribute('category', 'informational')
  );

export const ShowsNoResponseUntilTheCandidateAnswers: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-scoring-feedback
          data-text-no-response="No response given yet"
          data-text-correct="Correct"
          data-text-incorrect="Incorrect"
        ></test-scoring-feedback>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The candidate has not answered: the feedback says no response is given yet', async () => {
      expect(await canvas.findByShadowText('No response given yet', {}, { timeout: 10000 })).toBeVisible();
      expect(canvas.queryByShadowText('Correct')).toBeNull();
    });
  }
};

export const ShowsCorrectWhenTheEndedAnswerIsRight: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-end-attempt>End attempt</test-end-attempt>
        <test-container></test-container>
        <test-scoring-feedback
          data-text-no-response="No response given yet"
          data-text-correct="Correct"
          data-text-incorrect="Incorrect"
        ></test-scoring-feedback>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step(
      'The candidate chooses Light, the correct answer, types oxygen and ends the attempt: the feedback says Correct',
      async () => {
        // The item has two interactions; it is valid only when both are answered.
        await userEvent.click(await canvas.findByShadowText('Light'));
        await userEvent.type(canvas.getByShadowRole('textbox'), 'oxygen');
        await userEvent.click(canvas.getByText('End attempt'));
        expect(await canvas.findByShadowText('Correct')).toBeVisible();
      }
    );
  }
};

export const ShowsIncorrectWhenTheEndedAnswerIsWrong: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-end-attempt>End attempt</test-end-attempt>
        <test-container></test-container>
        <test-scoring-feedback
          data-text-no-response="No response given yet"
          data-text-correct="Correct"
          data-text-incorrect="Incorrect"
        ></test-scoring-feedback>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step(
      'The candidate chooses Heat, a wrong answer, types oxygen and ends the attempt: the feedback says Incorrect',
      async () => {
        // The item has two interactions; it is valid only when both are answered.
        await userEvent.click(await canvas.findByShadowText('Heat'));
        await userEvent.type(canvas.getByShadowRole('textbox'), 'oxygen');
        await userEvent.click(canvas.getByText('End attempt'));
        expect(await canvas.findByShadowText('Incorrect')).toBeVisible();
      }
    );
  }
};

export const ShowsTheInformationalTextForAnInfoItem: Story = {
  render: () =>
    html`<qti-test
      navigate="item"
      src=${SCORING_TEST}
      info-item-category="informational"
      @qc-test-transform=${markInformational}
    >
      <test-navigation>
        <test-container></test-container>
        <test-scoring-feedback
          data-informational="This is information, there is nothing to score"
        ></test-scoring-feedback>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The item is in the info-item category: the feedback says there is nothing to score', async () => {
      expect(
        await canvas.findByShadowText('This is information, there is nothing to score', {}, { timeout: 10000 })
      ).toBeVisible();
    });
  }
};

export const ShowsInProgressUntilTheSimultaneousPartIsSubmitted: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${SIMULTANEOUS_TEST}>
      <test-navigation>
        <test-container></test-container>
        <test-scoring-feedback data-in-progress="Still being scored"></test-scoring-feedback>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step(
      'The part is submitted simultaneously and not yet submitted: the feedback says still being scored',
      async () => {
        expect(await canvas.findByShadowText('Still being scored', {}, { timeout: 10000 })).toBeVisible();
      }
    );
  }
};
