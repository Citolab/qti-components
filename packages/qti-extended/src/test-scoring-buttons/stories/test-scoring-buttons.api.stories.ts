import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { SCORING_TEST } from '../test-scoring-buttons.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { ItemTransformDetail } from '@qti-components/elements';

/**
 * What a host can rely on from `<test-scoring-buttons>` (`plans/host-api.md`): for a scorer, a row of
 * score buttons from 0 up to the item's `MAXSCORE`. A click writes that score to the item's `SCORE`. The
 * buttons work only on an item the item itself declares scored by hand (`external-scored="human"`).
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Scoring/test-scoring-buttons/API',
  component: 'test-scoring-buttons',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The test, as far as this story reads it: the item's `SCORE` in the candidate's state. */
type Test = HTMLElement & {
  state: { test: { items: { identifier: string; variables: { identifier: string; value?: unknown }[] }[] } };
};

/** The item-ref of the one item in the fixture test. */
const ITEM_REF = 'ref-test-scoring-buttons';

/** The score of the item, as the test keeps it. */
const scoreOf = (test: Test) =>
  Number(
    test.state.test.items.find(i => i.identifier === ITEM_REF)?.variables.find(v => v.identifier === 'SCORE')?.value
  );

/** Mark the item as scored by hand, the QTI way: `external-scored` on its SCORE declaration. */
const markScoredByHand = ({ detail }: CustomEvent<ItemTransformDetail>) =>
  detail.transformer.fn(xml =>
    [...xml.getElementsByTagName('qti-outcome-declaration')]
      .find(declaration => declaration.getAttribute('identifier') === 'SCORE')
      ?.setAttribute('external-scored', 'human')
  );

const scoringTest = (transform?: typeof markScoredByHand) =>
  html`<qti-test navigate="item" src=${SCORING_TEST} @qc-item-transform=${transform}>
    <test-navigation>
      <test-container></test-container>
      <test-scoring-buttons>
        <template>
          <template type="repeat" repeat="{{ scores }}">
            <label>
              <input type="radio" name="score" value="{{ item }}" ?disabled="{{ disabled }}" />
              <span>{{ item }}</span>
            </label>
          </template>
          <p>{{ graded ? 'Graded' : 'Not graded' }}</p>
        </template>
      </test-scoring-buttons>
    </test-navigation>
  </qti-test>`;

export const ScorerGivesTheItemAScoreWithOneButton: Story = {
  render: () => scoringTest(markScoredByHand),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;

    await step('The item is scored by hand: the scorer sees the buttons 0 to 3, all enabled', async () => {
      const buttons = await canvas.findAllByRole('radio', {}, { timeout: 10000 });
      expect(buttons.map(button => (button as HTMLInputElement).value)).toEqual(['0', '1', '2', '3']);
      for (const button of buttons) expect(button).toBeEnabled();
      expect(canvas.getByText('Not graded')).toBeInTheDocument();
    });

    await step('The scorer gives the item 2: the item scores 2, and the button is checked', async () => {
      await userEvent.click(canvas.getByRole('radio', { name: '2' }));
      await waitFor(() => expect(scoreOf(test)).toBe(2));
      expect(canvas.getByRole('radio', { name: '2' })).toBeChecked();
      expect(await canvas.findByText('Graded')).toBeInTheDocument();
    });
  }
};

export const MachineScoredItemKeepsTheButtonsDisabled: Story = {
  render: () => scoringTest(),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;

    await step('The item is not scored by hand: every score button is disabled', async () => {
      const buttons = await canvas.findAllByRole('radio', {}, { timeout: 10000 });
      expect(buttons).toHaveLength(4);
      for (const button of buttons) expect(button).toBeDisabled();
    });

    await step('A press on a disabled button does not change the score', async () => {
      const before = scoreOf(test);
      await userEvent.click(canvas.getByRole('radio', { name: '3' }));
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(scoreOf(test)).toBe(before);
    });
  }
};
