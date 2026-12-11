import { html } from 'lit';
import { expect, fn, waitFor } from 'storybook/test';

import { getAssessmentItemFromItemContainer } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiItem } from '../qti-item';

/**
 * What a standalone `<qti-item>` host hears when an attempt ends (`plans/host-api.md` → `<qti-item>`
 * events): `qc-item-attempt-ended`, on the item and on the `<qti-item>` around it.
 */
const meta: Meta = {
  title: 'API Reference/Item host API',
  component: 'qti-item',
  parameters: { testTimeout: 30000 }
};
export default meta;

const CHOICE_ITEM = '/assets/qti-item/example-choice-item.xml';

type Item = HTMLElement & {
  identifier: string;
  processResponse(countNumAttempts?: boolean): boolean;
};

const loadedItem = async (canvasElement: HTMLElement) =>
  (await waitFor(
    async () => {
      const item = await getAssessmentItemFromItemContainer(canvasElement);
      if (!item) throw new Error('the item is not loaded yet');
      return item;
    },
    { timeout: 15000 }
  )) as unknown as Item;

export const AttemptEndedIsAnnouncedOnlyForACountedAttempt: StoryObj = {
  render: () => html`
    <qti-item>
      <item-container item-url=${CHOICE_ITEM}></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    // query-exception: qti-item has no accessible role or name.
    const qtiItem = canvasElement.querySelector<QtiItem>('qti-item')!;
    const item = await loadedItem(canvasElement);
    const attemptEnded = fn<(event: CustomEvent) => void>();
    qtiItem.addEventListener('qc-item-attempt-ended', attemptEnded as EventListener);

    await step('A scorer gives a score with setOutcomes(): the score is applied, no attempt is announced', async () => {
      qtiItem.setOutcomes([{ identifier: 'SCORE', value: '1' }]);
      expect(attemptEnded).not.toHaveBeenCalled();
    });

    await step('processResponse(false) scores without counting an attempt: nothing is announced', async () => {
      expect(item.processResponse(false)).toBe(true);
      expect(attemptEnded).not.toHaveBeenCalled();
    });

    await step('processResponse() ends the attempt: the item announces it once, with its one attempt', async () => {
      expect(item.processResponse()).toBe(true);
      await waitFor(() => expect(attemptEnded).toHaveBeenCalledTimes(1));
      expect(attemptEnded.mock.calls[0][0].detail).toEqual(
        expect.objectContaining({ item: item.identifier, numAttempts: 1 })
      );
    });
  }
};
