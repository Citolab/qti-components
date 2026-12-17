import { expect, userEvent, waitFor, within } from 'storybook/test';

import { mountWithCorrections } from './mount-with-corrections';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * Regression for #599: the correct response is a copy of the interaction beside the field, and a
 * right answer gets none. Inline choice showed one anyway, so a right answer read the same word twice.
 */
const meta: Meta = {
  title: 'Regression/corrections #599',
  parameters: { controls: { disable: true }, testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** Two fields in one sentence: "hoger" is right in the first, "lager" in the second. */
const DOPPLER = '/assets/api/kennisnet/ITEM006.xml';

type Host = HTMLElement & { configContext: unknown; showCorrectResponse(show: boolean): void };

const mount = (config: object) => {
  const mounted = mountWithCorrections(`<qti-item><item-container item-url="${DOPPLER}"></item-container></qti-item>`);
  const host = mounted.shadowRoot!.querySelector('qti-item') as unknown as Host;
  host.configContext = config;
  return mounted;
};

const loaded = async (canvasElement: HTMLElement) => {
  const root = canvasElement.querySelector('div')!.shadowRoot!;
  const host = root.querySelector('qti-item') as unknown as Host;
  const item = await waitFor(
    () => {
      const found = root.querySelector('item-container')?.shadowRoot?.querySelector<HTMLElement>('qti-assessment-item');
      if (!found) throw new Error('the item is not loaded yet');
      return found;
    },
    { timeout: 15000 }
  );
  // query-exception: a field and its copy are the same element with the same role; only the identifier tells them apart
  const field = (identifier: string) =>
    item.querySelector<HTMLElement>(`qti-inline-choice-interaction[response-identifier="${identifier}"]`);
  return {
    host,
    field,
    choose: async (identifier: string, text: string) => {
      const interaction = field(identifier)!;
      await userEvent.click(
        within(interaction.shadowRoot as unknown as HTMLElement).getByRole('button', { expanded: false })
      );
      await userEvent.click(within(interaction).getByText(text));
    },
    shownIn: (identifier: string) =>
      // query-exception: the closed field shows its answer in the trigger's value part
      field(identifier)?.shadowRoot?.querySelector('[part~="value"]')?.textContent?.trim()
  };
};

const onlyTheWrongFieldGetsTheCorrectResponse: Story['play'] = async ({ canvasElement, step }) => {
  const shown = await loaded(canvasElement);

  await step('Candidate answers "hoger" in both fields: the first is right, the second wrong', async () => {
    await shown.choose('RESPONSE', 'hoger');
    await shown.choose('RESPONSE2', 'hoger');
    await expect(shown.shownIn('RESPONSE')).toBe('hoger');
    await expect(shown.shownIn('RESPONSE2')).toBe('hoger');
  });

  await step('The correct response shows beside the wrong answer only', async () => {
    shown.host.showCorrectResponse(true);
    await waitFor(() => expect(shown.shownIn('RESPONSE2_cr')).toBe('lager'));
    await expect(shown.field('RESPONSE_cr'), 'no copy of a right answer').toBeNull();
    await expect(shown.shownIn('RESPONSE'), "the candidate's answer stays").toBe('hoger');
  });

  await step('The correct response is hidden: the copy goes', async () => {
    shown.host.showCorrectResponse(false);
    await waitFor(() => expect(shown.field('RESPONSE2_cr')).toBeNull());
  });

  await step('The correct response is shown again, still beside the wrong answer only', async () => {
    shown.host.showCorrectResponse(true);
    await waitFor(() => expect(shown.shownIn('RESPONSE2_cr')).toBe('lager'));
    await expect(shown.field('RESPONSE_cr')).toBeNull();
  });
};

export const OnlyAWrongAnswerGetsTheCorrectResponse: Story = {
  render: () => mount({ correctResponseMode: 'full' }),
  play: onlyTheWrongFieldGetsTheCorrectResponse
};

/** An inline field has no room for a mark of its own, so the default mode shows the same copy. */
export const TheDefaultModeDoesTheSame: Story = {
  render: () => mount({}),
  play: onlyTheWrongFieldGetsTheCorrectResponse
};
