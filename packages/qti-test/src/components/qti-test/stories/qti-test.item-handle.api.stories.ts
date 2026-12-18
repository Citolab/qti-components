import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';
import { STIMULUS_TEST } from '../test-src.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';

/**
 * `item(identifier)` on `<qti-test>` (`plans/host-api.md` → `<qti-test>` methods): the rendered item
 * for an item-ref, the handle "The item you get from `item(id)`" describes, or `undefined` when that
 * item is not on screen.
 */
const meta: Meta = {
  title: 'API Reference/Test item handle',
  component: 'qti-test'
};
export default meta;

const CHOICE_ITEM = 'Unattended Luggage';
const TEXT_ENTRY_ITEM = 'Richard III (Take 3)';

// query-exception: qti-test is the host element under test; it has no accessible role or name.
const testOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiTest>('qti-test')!;

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

/** The item on screen is the one `item()` returns; an item that is not on screen, or not in the test, is `undefined`. */
export const ItemReturnsTheRenderedItem: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-choice">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    const choice = await loadedItem(canvasElement, CHOICE_ITEM);

    await step('The choice item is on screen: item("ITM-choice") is that item, with its item-ref', async () => {
      const handle = test.item('ITM-choice');
      expect(handle).toBe(choice);
      expect(handle?.assessmentItemRefId).toBe('ITM-choice');
    });
    await step('The text entry item has not been opened: item("ITM-text_entry") is undefined', async () => {
      expect(test.item('ITM-text_entry')).toBeUndefined();
    });
    await step('An item-ref the test does not have: item("NO-SUCH-ITEM") is undefined', async () => {
      expect(test.item('NO-SUCH-ITEM')).toBeUndefined();
    });
    await step('The candidate opens the text entry item: item("ITM-text_entry") is that item', async () => {
      test.navigateTo('item', 'ITM-text_entry');
      const textEntry = await loadedItem(canvasElement, TEXT_ENTRY_ITEM);
      await waitFor(() => expect(test.item('ITM-text_entry')).toBe(textEntry));
    });
  }
};

/** A scorer reads an item's outcome through the handle, after a backend set it. */
export const ItemReadsTheItemsOutcomes: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-choice">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, CHOICE_ITEM);

    await step('A backend gives the choice item a score of 1: item("ITM-choice") reads SCORE 1', async () => {
      test.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'ITM-choice');
      expect(test.item('ITM-choice')?.variables.find(v => v.identifier === 'SCORE')?.value).toBe('1');
    });
  }
};
