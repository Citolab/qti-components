import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import { getAssessmentItemFromItemContainer } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiItem } from '../qti-item';

/** The host API of `<qti-item>` (`plans/host-api.md` → `<qti-item>` methods). */
const meta: Meta = {
  title: 'API Reference/Item host API',
  component: 'qti-item'
};
export default meta;

const CHOICE_ITEM = '/assets/qti-item/example-choice-item.xml';

// query-exception: qti-item is the host element under test; it has no accessible role or name.
const itemOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiItem>('qti-item')!;

/** `setOutcomes` applies scores from a backend or a human scorer, in the shape the item reports them. */
export const SetOutcomesSetsTheScore: StoryObj = {
  render: () => html`
    <qti-item>
      <item-container item-url=${CHOICE_ITEM}></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    const qtiItem = itemOf(canvasElement);
    const assessmentItem = (await waitFor(async () => {
      const item = await getAssessmentItemFromItemContainer(canvasElement);
      if (!item) throw new Error('the item is not loaded yet');
      return item;
    })) as HTMLElement & { getOutcome(id: string): { value: unknown } | undefined };

    await step('A scorer gives a score of 1: the item reports it once and holds it', async () => {
      const reported = new Promise<CustomEvent>(resolve =>
        qtiItem.addEventListener('qc-item-outcomes-changed', e => resolve(e as CustomEvent), { once: true })
      );
      qtiItem.setOutcomes([{ identifier: 'SCORE', value: '1' }]);
      expect((await reported).detail.outcomes).toEqual([{ identifier: 'SCORE', value: '1' }]);
      expect(assessmentItem.getOutcome('SCORE')?.value).toBe('1');
    });
  }
};
