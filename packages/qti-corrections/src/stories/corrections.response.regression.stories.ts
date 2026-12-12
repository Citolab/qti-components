import { expect, userEvent, waitFor, within } from 'storybook/test';

import { mountWithCorrections } from './mount-with-corrections';
import { GETTING_STARTED_PHOTOSYNTHESIS, GETTING_STARTED_TEST } from './getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * Regression for #255: once candidate correction is shown, a changed answer clears the item's
 * verdicts, whichever way the answer changed. The verdicts are not recomputed for the new answer:
 * the host shows candidate correction again to judge it (host-api.md, 2026-12-04).
 */
const meta: Meta = {
  title: 'Regression/corrections #255',
  parameters: { controls: { disable: true } }
};
export default meta;

type Story = StoryObj;

type Correctable = HTMLElement & {
  showCorrectResponse(show: boolean): void;
  showCandidateCorrection(show: boolean): void;
};

type VerdictHost = HTMLElement & {
  variables: { identifier: string; value: unknown; type: string }[];
  response: string | string[] | null;
};

const verdict = (interaction: Element) => ({
  correct: interaction.matches(':state(candidate-correct)'),
  incorrect: interaction.matches(':state(candidate-incorrect)'),
  partial: interaction.matches(':state(candidate-partial)')
});
const NO_VERDICT = { correct: false, incorrect: false, partial: false };

/** The assessment item in a container, once `selector` (one of its interactions) is in it. */
const loaded = (container: Element | null, selector = 'qti-simple-choice') =>
  waitFor(
    () => {
      const item = container?.shadowRoot?.querySelector<HTMLElement>('qti-assessment-item');
      if (!item?.querySelector(selector)) throw new Error('the item is not loaded yet');
      return item;
    },
    { timeout: 15000 }
  );

export const ANewAnswerClearsTheVerdictsUntilCandidateCorrectionIsShownAgain: Story = {
  parameters: { testTimeout: 30000 },
  render: () =>
    mountWithCorrections(`<qti-item>
  <item-container item-url="${GETTING_STARTED_PHOTOSYNTHESIS}"></item-container>
</qti-item>`),
  play: async ({ canvasElement, step }) => {
    const root = canvasElement.querySelector('div')!.shadowRoot!;
    const qtiItem = root.querySelector('qti-item') as unknown as Correctable;
    const item = (await loaded(root.querySelector<HTMLElement>('item-container'))) as unknown as VerdictHost;
    const light = within(item as unknown as HTMLElement).getByText('Light');
    const interaction = item.querySelector('qti-choice-interaction')!;

    await step('Candidate answers Light, which is right; candidate correction marks it right', async () => {
      await userEvent.click(light);
      qtiItem.showCandidateCorrection(true);
      await waitFor(() => expect(verdict(interaction).correct).toBe(true));
    });

    await step('The host sets the item variables to Heat: the old verdict is cleared', async () => {
      item.variables = item.variables.map(v => (v.identifier === 'RESPONSE' ? { ...v, value: 'heat' } : v));
      await waitFor(() => expect(verdict(interaction)).toEqual(NO_VERDICT));
    });

    await step('Candidate correction shown again judges Heat, which is wrong', async () => {
      qtiItem.showCandidateCorrection(true);
      await waitFor(() => expect(verdict(interaction)).toEqual({ ...NO_VERDICT, incorrect: true }));
    });

    await step('The host sets the interaction response to Light directly: the verdict is cleared', async () => {
      (interaction as unknown as VerdictHost).response = 'light';
      await waitFor(() => expect(verdict(interaction)).toEqual(NO_VERDICT));
    });

    await step('Candidate correction shown again judges Light, which is right', async () => {
      qtiItem.showCandidateCorrection(true);
      await waitFor(() => expect(verdict(interaction).correct).toBe(true));
    });
  }
};

export const ATextEntryAnswerChangeClearsItsVerdict: Story = {
  parameters: { testTimeout: 30000 },
  render: () =>
    mountWithCorrections(`<qti-item>
  <item-container item-url="/assets/api/kennisnet/ITEM003.xml"></item-container>
</qti-item>`),
  play: async ({ canvasElement, step }) => {
    const root = canvasElement.querySelector('div')!.shadowRoot!;
    const qtiItem = root.querySelector('qti-item') as unknown as Correctable;
    const item = (await loaded(
      root.querySelector<HTMLElement>('item-container'),
      'qti-text-entry-interaction'
    )) as unknown as VerdictHost;
    const interaction = item.querySelector<HTMLElement>('qti-text-entry-interaction')!;
    const field = within(interaction.shadowRoot as unknown as HTMLElement).getByRole('textbox');

    await step('Candidate types the right word; candidate correction marks it right', async () => {
      await userEvent.type(field, 'refractie');
      await userEvent.tab();
      await waitFor(() => expect((interaction as unknown as VerdictHost).response).toBe('refractie'));
      qtiItem.showCandidateCorrection(true);
      await waitFor(() => expect(verdict(interaction).correct).toBe(true));
    });

    await step('The host sets the item variables to another word: the verdict is cleared', async () => {
      item.variables = item.variables.map(v => (v.identifier === 'RESPONSE' ? { ...v, value: 'spiegeling' } : v));
      await waitFor(() => expect(verdict(interaction)).toEqual(NO_VERDICT));
    });

    await step('Candidate correction shown again judges the new word, which is wrong', async () => {
      await waitFor(() => expect((interaction as unknown as VerdictHost).response).toBe('spiegeling'));
      qtiItem.showCandidateCorrection(true);
      await waitFor(() => expect(verdict(interaction)).toEqual({ ...NO_VERDICT, incorrect: true }));
    });

    await step('The host writes the interaction response directly: the verdict is cleared', async () => {
      qtiItem.showCandidateCorrection(true);
      (interaction as unknown as VerdictHost).response = 'refractie';
      await waitFor(() => expect(verdict(interaction)).toEqual(NO_VERDICT));
    });
  }
};

export const ATestStateAnswerChangeClearsTheVerdicts: Story = {
  parameters: { testTimeout: 60000 },
  render: () =>
    mountWithCorrections(`<qti-test navigate="item">
  <test-navigation>
    <test-container test-url="${GETTING_STARTED_TEST}"></test-container>
  </test-navigation>
</qti-test>`),
  play: async ({ canvasElement, step }) => {
    const root = canvasElement.querySelector('div')!.shadowRoot!;
    const test = root.querySelector('qti-test') as unknown as Correctable & {
      state: {
        test: { items: { identifier: string; variables: { identifier: string; value: unknown; type?: string }[] }[] };
      };
    };
    const item = await loaded(root.querySelector<HTMLElement>('test-container'), 'qti-choice-interaction');
    const interaction = item.querySelector<HTMLElement>('qti-choice-interaction')!;
    const light = within(item as unknown as HTMLElement).getByText('Light');

    await step('Candidate answers Light, which is right; candidate correction marks it right', async () => {
      await userEvent.click(light);
      test.showCandidateCorrection(true);
      await waitFor(() => expect(verdict(interaction).correct).toBe(true));
    });

    await step('The host assigns a state in which the answer is Heat: the verdict is cleared', async () => {
      const state = test.state;
      const items = state.test.items.map(i =>
        i.identifier === 'GS-photosynthesis'
          ? { ...i, variables: i.variables.map(v => (v.identifier === 'RESPONSE' ? { ...v, value: 'heat' } : v)) }
          : i
      );
      test.state = { ...state, test: { ...state.test, items } } as typeof state;
      await waitFor(() => expect(verdict(interaction)).toEqual(NO_VERDICT));
    });
  }
};

/**
 * Not a change: an item that renders while candidate correction holds gets its answer back from the
 * test's state, and that restore must not take the verdicts away (found by qti-player's wikiwijs
 * review on 10.0.0-next.79).
 */
export const AnItemShownAgainKeepsItsVerdictsWhileCandidateCorrectionHolds: Story = {
  parameters: { testTimeout: 60000 },
  render: () =>
    mountWithCorrections(`<qti-test navigate="item">
  <test-navigation>
    <test-container test-url="${GETTING_STARTED_TEST}"></test-container>
  </test-navigation>
</qti-test>`),
  play: async ({ canvasElement, step }) => {
    const root = canvasElement.querySelector('div')!.shadowRoot!;
    const test = root.querySelector('qti-test') as unknown as Correctable & {
      navigateTo(type: 'item', id: string): void;
    };
    const container = root.querySelector<HTMLElement>('test-container');
    const first = await loaded(container, 'qti-choice-interaction');

    await step('Candidate answers Heat on the first item, which is wrong, and goes to the next item', async () => {
      await userEvent.click(within(first as unknown as HTMLElement).getByText('Heat'));
      test.navigateTo('item', 'GS-leaf');
      await waitFor(
        () => {
          const item = container?.shadowRoot?.querySelector('qti-assessment-item');
          if (item?.getAttribute('identifier') === first.getAttribute('identifier')) throw new Error('still on item 1');
        },
        { timeout: 15000 }
      );
    });

    await step('Candidate correction is shown, and the candidate goes back to the first item', async () => {
      test.showCandidateCorrection(true);
      test.navigateTo('item', 'GS-photosynthesis');
    });

    await step('The first item shows Heat again, marked wrong', async () => {
      const item = await waitFor(
        () => {
          const shown = container?.shadowRoot?.querySelector<HTMLElement>('qti-assessment-item');
          if (shown?.getAttribute('identifier') !== first.getAttribute('identifier')) throw new Error('not back yet');
          if (!shown.querySelector('qti-choice-interaction')) throw new Error('not rendered yet');
          return shown;
        },
        { timeout: 15000 }
      );
      const interaction = item.querySelector('qti-choice-interaction')!;
      await waitFor(() => expect((interaction as unknown as VerdictHost).response).toBe('heat'));
      await waitFor(() => expect(verdict(interaction)).toEqual({ ...NO_VERDICT, incorrect: true }), { timeout: 5000 });
    });
  }
};
