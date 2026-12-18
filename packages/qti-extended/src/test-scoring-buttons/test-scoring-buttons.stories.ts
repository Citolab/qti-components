import { expect, userEvent } from 'storybook/test';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';
import { html } from 'lit';
import { within } from 'shadow-dom-testing-library';

import { getAssessmentTest } from '../../../../tools/testing/test-utils';
import { SCORING_TEST } from './test-scoring-buttons.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { ItemTransformDetail } from '@qti-components/elements';
import type { TestScoringButtons } from './test-scoring-buttons';

const { events, args, argTypes, template } = getStorybookHelpers('test-scoring-buttons');

type Story = StoryObj<TestScoringButtons & typeof args>;

/**
 * The **scoring** plugin is for a scorer who marks an item by hand.
 *
 * - `<test-scoring-buttons>` stamps its `<template>` with `scores` (0 up to the item's `MAXSCORE`), the
 *   current `score` and `disabled` (the buttons only work for items scored by a human). Clicking an
 *   `<input>` writes that value to the item's `SCORE` through `qc-test-update-outcome`.
 * - `<test-scoring-feedback>` shows a line for the active item: no response, correct or incorrect from
 *   its `SCORE`, or an informational text. The texts come from `data-text-*` attributes.
 *
 * Both read `computedContext` and use only the public requests, so they sit anywhere inside
 * `<test-navigation>`.
 */
const meta: Meta<TestScoringButtons> = {
  tags: ['autodocs'],
  title: 'QTI Test/Plugins/Scoring/test-scoring-buttons',
  component: 'test-scoring-buttons',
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
  render: args =>
    html` <qti-test navigate="item">
      <test-navigation>
        <test-container test-url=${SCORING_TEST}></test-container>
        ${template(
          args,
          html`<template>
            <template type="repeat" repeat="{{ scores }}">
              <label>
                <input type="radio" ?checked="{{item == score}}" name="scoring-buttons" value="{{item}}" />
                <span>{{ item }}</span>
              </label>
            </template>
          </template>`
        )}
        <test-next>Volgende</test-next>
        <test-stamp>
          <template> {{ item.score }} </template>
        </test-stamp>
      </test-navigation>
    </qti-test>`
};

/** The item-ref of the one item in the fixture test. */
const ITEM_REF = 'ref-test-scoring-buttons';

/** Mark the item as scored by hand, the QTI way: `external-scored` on its SCORE declaration. */
const markScoredByHand = ({ detail }: CustomEvent<ItemTransformDetail>) =>
  detail.transformer.fn(xml =>
    [...xml.getElementsByTagName('qti-outcome-declaration')]
      .find(declaration => declaration.getAttribute('identifier') === 'SCORE')
      ?.setAttribute('external-scored', 'human')
  );

const scoringTest = ({ transform, itemData = [] }: { transform?: typeof markScoredByHand; itemData?: unknown[] }) =>
  html`<qti-test navigate="item" @qc-item-transform=${transform}>
    <test-navigation .initContext=${itemData}>
      <test-container test-url=${SCORING_TEST}></test-container>
      <test-scoring-buttons>
        <template>
          <template type="repeat" repeat="{{ scores }}">
            <label>
              <input type="radio" name="score" value="{{ item }}" ?disabled="{{ disabled }}" />
              <span>{{ item }}</span>
            </label>
          </template>
        </template>
      </test-scoring-buttons>
    </test-navigation>
  </qti-test>`;

/** The item says `external-scored="human"`, so the scorer can give it 0 to 3 points. */
export const HandScoredItemEnablesTheButtons: Story = {
  render: () => scoringTest({ transform: markScoredByHand }),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('The item declares its score external-scored="human": every score button works', async () => {
      const buttons = await canvas.findAllByRole('radio', {}, { timeout: 5000 });
      expect(buttons.map(button => (button as HTMLInputElement).value)).toEqual(['0', '1', '2', '3']);
      for (const button of buttons) expect(button).toBeEnabled();
    });
  }
};

/** Only the item decides that it is scored by hand: the host's own data for it does not. */
export const HostDataDoesNotMakeAnItemHandScored: Story = {
  render: () => scoringTest({ itemData: [{ identifier: ITEM_REF, externalScored: 'human' }] }),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('The host says "human", the item does not: the score buttons stay disabled', async () => {
      const buttons = await canvas.findAllByRole('radio', {}, { timeout: 5000 });
      expect(buttons).toHaveLength(4);
      for (const button of buttons) expect(button).toBeDisabled();
    });
  }
};

export const Test: Story = {
  render: Default.render,
  play: async ({ canvasElement }) => {
    const assessmentTest = await getAssessmentTest(canvasElement);
    expect(assessmentTest).toBeInTheDocument();
    // // 2 Assume the candidate rubric is not visible
    // const rubricElement = await canvas.findByShadowText('candidate rubric block');
    // expect(rubricElement).toBeVisible();
    // // 3 Select the candidate view

    // // 4 Wait for the candidate rubric to be visible
    // expect(rubricElement).toBeVisible();
    // // 5 Assume correctResponse is not set
    // const firstChoiceElement = await canvas.findByShadowText('Correct');
    // const afterStyle = getComputedStyle(firstChoiceElement, '::after');
    // expect(afterStyle.content).toBe('none');
    // // 6 Set the view to scorer
    // await userEvent.click(switchElement);
    // expect(afterStyle.content).not.toBe('none');
  }
};
