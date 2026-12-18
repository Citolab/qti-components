import { expect, userEvent, waitFor, within } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { mountWithCorrections } from './mount-with-corrections';
import { GETTING_STARTED_PHOTOSYNTHESIS, GETTING_STARTED_TEST } from './getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on (host-api.md → `<qti-test>` and `<qti-item>` methods):
 * `showCorrectResponse(show)` and `showCandidateCorrection(show)` on the `qti-test` and `qti-item`
 * that `@citolab/qti-components/corrections` registers. The host calls the host element; it never
 * reaches into a container's shadow root for the item.
 */
const meta: Meta = {
  title: 'Corrections/API',
  parameters: { controls: { disable: true } }
};
export default meta;

type Story = StoryObj;

/** Structural type: the correction classes reach the story through the scoped registry. */
type Correctable = HTMLElement & {
  showCorrectResponse(show: boolean): void;
  showCandidateCorrection(show: boolean): void;
};

const loaded = (container: Element | null, label: string) =>
  waitFor(
    () => {
      const item = container?.shadowRoot?.querySelector<HTMLElement>('qti-assessment-item');
      if (!item?.querySelector('qti-simple-choice')) throw new Error(`${label} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

const answerKey = (choice: Element) => choice.matches(':state(answer-key)');

export const TestShowsTheAnswerKeyUntilAskedOtherwise: Story = {
  parameters: { testTimeout: 30000 },
  render: () =>
    mountWithCorrections(`<qti-test navigate="item">
  <test-navigation>
    <test-container test-url="${GETTING_STARTED_TEST}"></test-container>
    <test-prev>Previous</test-prev>
    <test-next>Next</test-next>
  </test-navigation>
</qti-test>`),
  play: async ({ canvasElement, step }) => {
    const root = canvasElement.querySelector('div')!.shadowRoot!;
    const test = root.querySelector('qti-test') as unknown as Correctable;
    const container = root.querySelector('test-container');
    const light = within(await loaded(container, 'the first item')).getByText('Light');

    await step('showCorrectResponse(true) marks the correct choice', async () => {
      test.showCorrectResponse(true);
      await waitFor(() => expect(answerKey(light)).toBe(true));
    });

    await step('it holds when the candidate moves on and back', async () => {
      await userEvent.click(root.querySelector('test-next')!);
      await userEvent.click(root.querySelector('test-prev')!);
      const again = within(await loaded(container, 'the first item')).getByText('Light');
      await waitFor(() => expect(answerKey(again)).toBe(true));
    });

    await step('showCorrectResponse(false) takes it away', async () => {
      test.showCorrectResponse(false);
      const now = within(await loaded(container, 'the first item')).getByText('Light');
      await waitFor(() => expect(answerKey(now)).toBe(false));
    });
  }
};

export const ItemShowsTheAnswerKeyAndTheVerdicts: Story = {
  parameters: { testTimeout: 30000 },
  render: () =>
    mountWithCorrections(`<qti-item src="${GETTING_STARTED_PHOTOSYNTHESIS}">
  <item-container></item-container>
</qti-item>`),
  play: async ({ canvasElement, step }) => {
    const root = canvasElement.querySelector('div')!.shadowRoot!;
    const qtiItem = root.querySelector('qti-item') as unknown as Correctable;
    const item = await loaded(root.querySelector('item-container'), 'the item');
    const light = within(item).getByText('Light');
    const interaction = item.querySelector('qti-choice-interaction')!;

    await step('showCorrectResponse(true) marks the correct choice, (false) takes it away', async () => {
      qtiItem.showCorrectResponse(true);
      await waitFor(() => expect(answerKey(light)).toBe(true));
      qtiItem.showCorrectResponse(false);
      await waitFor(() => expect(answerKey(light)).toBe(false));
    });

    await step('showCandidateCorrection(true) marks the candidate answer right', async () => {
      await userEvent.click(light);
      qtiItem.showCandidateCorrection(true);
      await waitFor(() => expect(interaction.matches(':state(candidate-correct)')).toBe(true));
      qtiItem.showCandidateCorrection(false);
      await waitFor(() => expect(interaction.matches(':state(candidate-correct)')).toBe(false));
    });
  }
};

/**
 * The correction controls placed inside `<qti-item>` ask it with `qc-item-show-correct-response` and
 * `qc-item-show-candidate-correction`; the corrections' `<qti-item>` answers them.
 */
export const ControlsAskTheItemForTheAnswerKeyAndTheVerdicts: Story = {
  parameters: { testTimeout: 30000 },
  render: () =>
    mountWithCorrections(`<qti-item src="${GETTING_STARTED_PHOTOSYNTHESIS}">
  <item-container></item-container>
  <item-show-correct-response></item-show-correct-response>
  <item-show-candidate-correction></item-show-candidate-correction>
</qti-item>`),
  play: async ({ canvasElement, step }) => {
    const root = canvasElement.querySelector('div')!.shadowRoot!;
    const qtiItem = root.querySelector('qti-item')!;
    const item = await loaded(root.querySelector('item-container'), 'the item');
    const light = within(item).getByText('Light');
    const interaction = item.querySelector('qti-choice-interaction')!;
    const requests: string[] = [];
    for (const name of ['qc-item-show-correct-response', 'qc-item-show-candidate-correction'] as const)
      qtiItem.addEventListener(name, e => requests.push(`${e.type} ${JSON.stringify(e.detail)}`));

    await step('The candidate presses Show correct response: the correct choice is marked', async () => {
      await userEvent.click(await withinShadow(qtiItem as HTMLElement).findByShadowText('Show correct response'));
      await waitFor(() => expect(answerKey(light)).toBe(true));
      expect(requests).toEqual(['qc-item-show-correct-response {"show":true}']);
    });

    await step('The candidate chooses Light and presses Show candidate correction: it is marked right', async () => {
      await userEvent.click(light);
      await userEvent.click(await withinShadow(qtiItem as HTMLElement).findByShadowText('Show candidate correction'));
      await waitFor(() => expect(interaction.matches(':state(candidate-correct)')).toBe(true));
      expect(requests.at(-1)).toBe('qc-item-show-candidate-correction {"show":true}');
    });
  }
};
