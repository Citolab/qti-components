import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { SHOWCASE_TEST } from '../../showcase.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on from `<test-character-sheet characters="…">` (`plans/host-api.md`): the sheet
 * offers exactly the characters the host gives, and a pick types the character into the answer field
 * the candidate was writing in. The button is disabled until such a field has had focus.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Character sheet/test-character-sheet/API',
  component: 'test-character-sheet',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The test, as far as this story reads it: the candidate's state, where the answers are kept. */
type Test = HTMLElement & {
  state: { test: { items: { identifier: string; variables: { identifier: string; value?: unknown }[] }[] } };
};

/** The answer the candidate has given to an item, as the test keeps it. */
const response = (test: Test, item: string) =>
  String(
    test.state.test.items.find(i => i.identifier === item)?.variables.find(v => v.identifier === 'RESPONSE')?.value ??
      ''
  );

export const SheetOffersExactlyTheGivenCharactersAndTypesThePick: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${SHOWCASE_TEST} start-at="ITEM003">
      <test-navigation>
        <test-character-sheet characters="é ë ü">Characters</test-character-sheet>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: the sheet's keys are inside its shadow root and have no accessible role in the sheet.
    const sheet = canvasElement.querySelector('test-character-sheet')!;
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<Test>('qti-test')!;
    const button = canvas.getByText('Characters');
    await canvas.findByShadowRole('textbox', {}, { timeout: 10000 });

    await step('No answer field has had focus yet: the sheet button is disabled', async () => {
      expect(button).toHaveAttribute('aria-disabled', 'true');
    });

    await step('The candidate writes in an answer field: the sheet button is enabled', async () => {
      await userEvent.click(await canvas.findByShadowRole('textbox'));
      await waitFor(() => expect(button).toHaveAttribute('aria-disabled', 'false'));
    });

    await step('The candidate opens the sheet: it offers exactly é, ë and ü', async () => {
      await userEvent.click(button);
      await waitFor(() => expect(sheet).toHaveAttribute('open'));
      // query-exception: the keys are plain buttons in the sheet's shadow root; the sheet lists them by part.
      const keys = [...(sheet.shadowRoot?.querySelectorAll('[part="key"]') ?? [])].map(key => key.textContent?.trim());
      expect(keys).toEqual(['é', 'ë', 'ü']);
    });

    await step('The candidate picks é: it is typed into the answer field and recorded as the response', async () => {
      await userEvent.click(await canvas.findByShadowRole('button', { name: 'é' }));
      await waitFor(() => expect(response(test, 'ITEM003')).toBe('é'));
      expect((await canvas.findByShadowRole('textbox')) as HTMLInputElement).toHaveValue('é');
    });
  }
};
