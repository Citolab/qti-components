import { ContextEvent } from '@lit/context';
import { html } from 'lit';
import { expect, spyOn, waitFor } from 'storybook/test';

import { computedContext } from '@qti-components/base';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';
import { STIMULUS_TEST } from '../test-src.fixtures';
import { itemsInOrder } from '../../../computed-tree';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { ComputedContext } from '@qti-components/base';
import type { QtiTest } from '../qti-test';

/**
 * `setOutcomes` and `itemData` on `<qti-test>` (`plans/host-api.md` → `<qti-test>` methods and
 * properties): scores from a backend or a human scorer go in as `[{ identifier, value }]`, the shape
 * `qc-item-outcomes-changed` sends; the host's own per-item fields go in as `itemData`.
 */
const meta: Meta = {
  title: 'API Reference/Test outcomes and item data',
  component: 'qti-test'
};
export default meta;

const SIMULTANEOUS_TEST = '/assets/qti-test-package/assessment-simultaneous.xml';
const CHOICE_ITEM = 'Unattended Luggage';
const TEXT_ENTRY_ITEM = 'Richard III (Take 3)';

// query-exception: qti-test is the host element under test; it has no accessible role or name.
const testOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiTest>('qti-test')!;

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item as HTMLElement & { getOutcome(id: string): { value: unknown } | undefined };
    },
    { timeout: 15000 }
  );

const loadedTest = (canvasElement: HTMLElement) =>
  waitFor(
    () => {
      const test = testOf(canvasElement);
      if (!test.getOutcome('TEST_SCORE')) throw new Error('the test is not loaded yet');
      return test;
    },
    { timeout: 15000 }
  );

/** An item's outcome as the test state holds it. */
const savedOutcome = (test: QtiTest, itemRef: string, identifier: string) =>
  test.state?.test.items.find(i => i.identifier === itemRef)?.variables?.find(v => v.identifier === identifier)?.value;

const warningsAbout = (warn: ReturnType<typeof spyOn>, name: string) =>
  warn.mock.calls.filter(call => String(call[0]).includes(name));

/** Without `itemId`, `setOutcomes` sets the test's own outcomes. */
export const SetOutcomesOnTheTest: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${SIMULTANEOUS_TEST}>
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = await loadedTest(canvasElement);
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await step('A backend sends the test score: TEST_SCORE is 5', async () => {
        test.setOutcomes([{ identifier: 'TEST_SCORE', value: '5' }]);
        expect(test.getOutcome('TEST_SCORE').value).toBe('5');
      });
      await step('An outcome the test does not declare is skipped with a warning', async () => {
        test.setOutcomes([{ identifier: 'NOT_DECLARED', value: '1' }]);
        expect(test.getOutcome('NOT_DECLARED')).toBeFalsy();
        expect(warningsAbout(warn, 'NOT_DECLARED')).toHaveLength(1);
      });
    } finally {
      warn.mockRestore();
    }
  }
};

/** With `itemId`, it sets the outcomes of the item on screen, which reports them as it always does. */
export const SetOutcomesOnTheItemOnScreen: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-choice">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    const item = await loadedItem(canvasElement, CHOICE_ITEM);

    await step('A scorer gives the item on screen a score of 1: the item and the saved state show it', async () => {
      const reported = new Promise<CustomEvent>(resolve =>
        test.addEventListener('qc-item-outcomes-changed', e => resolve(e as CustomEvent), { once: true })
      );
      test.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'ITM-choice');
      expect((await reported).detail.outcomes).toEqual([{ identifier: 'SCORE', value: '1' }]);
      expect(item.getOutcome('SCORE')?.value).toBe('1');
      await waitFor(() => expect(savedOutcome(test, 'ITM-choice', 'SCORE')).toBe('1'));
    });
  }
};

/** An item that is not on screen takes the outcomes into the saved state, and shows them once it opens. */
export const SetOutcomesOnAnItemNotOnScreen: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-choice">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, CHOICE_ITEM);

    await step('A backend scores the text entry item, not on screen: the saved state has its score', async () => {
      test.setOutcomes([{ identifier: 'SCORE', value: '2' }], 'ITM-text_entry');
      expect(savedOutcome(test, 'ITM-text_entry', 'SCORE')).toBe('2');
    });
    await step('The candidate opens it: the item shows the score', async () => {
      test.navigateTo('item', 'ITM-text_entry');
      const item = await loadedItem(canvasElement, TEXT_ENTRY_ITEM);
      await waitFor(() => expect(item.getOutcome('SCORE')?.value).toBe('2'));
    });
  }
};

/** A plugin inside the test asks for the same with `qc-test-set-outcomes`. */
export const SetOutcomesRequestFromAPlugin: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-choice">
      <test-container></test-container>
      <div data-testid="plugin"></div>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    const item = await loadedItem(canvasElement, CHOICE_ITEM);
    // query-exception: the plugin is a plain element standing in for one; it has no role.
    const plugin = canvasElement.querySelector('[data-testid="plugin"]')!;

    await step('A scoring plugin sends a score of 1 for the item on screen: the item has it', async () => {
      plugin.dispatchEvent(
        new CustomEvent('qc-test-set-outcomes', {
          bubbles: true,
          composed: true,
          detail: { outcomes: [{ identifier: 'SCORE', value: '1' }], itemId: 'ITM-choice' }
        })
      );
      expect(item.getOutcome('SCORE')?.value).toBe('1');
    });
  }
};

/** The computed items, read the way a plugin reads them. */
const computedItems = (canvasElement: HTMLElement) => {
  // query-exception: the container is where a plugin would read the context from; it has no role.
  const consumer = canvasElement.querySelector<HTMLElement>('test-container')!;
  let value: ComputedContext | undefined;
  consumer.dispatchEvent(new ContextEvent(computedContext, consumer, v => (value = v), false));
  return (value?.testParts ?? []).flatMap(itemsInOrder);
};

/** `itemData` puts the host's own fields under `data` on each item plugins and stamps read. */
export const ItemDataReachesTheItems: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-choice">
      <test-navigation><test-container></test-container></test-navigation>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, CHOICE_ITEM);

    await step('The host names the choice item "Vraag A": the item carries it under data', async () => {
      test.itemData = [{ identifier: 'ITM-choice', name: 'Vraag A' }];
      await waitFor(() =>
        expect(computedItems(canvasElement).find(i => i.identifier === 'ITM-choice')?.data).toEqual({ name: 'Vraag A' })
      );
    });
    await step('Replacing itemData replaces the fields', async () => {
      test.itemData = [{ identifier: 'ITM-choice', name: 'Vraag B' }];
      await waitFor(() =>
        expect(computedItems(canvasElement).find(i => i.identifier === 'ITM-choice')?.data).toEqual({ name: 'Vraag B' })
      );
    });
  }
};
