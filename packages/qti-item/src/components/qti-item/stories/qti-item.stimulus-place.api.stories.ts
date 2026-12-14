import { html, render } from 'lit';
import { expect, fn, waitFor, within } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { ITEM_WITH_STIMULUS_SLOT } from '../stimulus-place.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { StimulusPlaceDetail } from '@qti-components/elements';

/**
 * `qc-item-stimulus-place` on a standalone `<qti-item>` (`plans/host-api.md` → `<qti-item>` events):
 * the item refers to a text in a file of its own, and asks before it loads it into its
 * `data-stimulus-idref` slot. Cancelled, the slot stays empty and the text is the host's to place.
 */
const meta: Meta = {
  title: 'API Reference/Item stimulus placement',
  component: 'qti-item',
  parameters: { testTimeout: 30000 }
};
export default meta;

/** The item, made before it is in the page so `listen` hears it ask. */
const placeItem = (canvasElement: HTMLElement, cancel: boolean) => {
  const container = document.createElement('div');
  render(
    html`<qti-item>
      <item-container item-url=${ITEM_WITH_STIMULUS_SLOT}></item-container>
    </qti-item>`,
    container
  );
  // query-exception: qti-item has no accessible role or name.
  const qtiItem = container.querySelector('qti-item')!;
  const placed = fn<(event: CustomEvent<StimulusPlaceDetail>) => void>();
  qtiItem.addEventListener('qc-item-stimulus-place', event => {
    if (cancel) event.preventDefault();
    placed(event);
  });
  within(canvasElement).getByTestId('host').append(container);
  return placed;
};

/** The slot the item has for the text. */
const slotOf = (canvasElement: HTMLElement) =>
  // query-exception: the slot is an empty div with only `data-stimulus-idref`; no role or text names it
  canvasElement.querySelector('item-container')!.shadowRoot!.querySelector('[data-stimulus-idref="Stimulus1"]');

export const NotCaughtTheTextGoesInTheItemSlot: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const placed = placeItem(canvasElement, false);

    await step('qc-item-stimulus-place: the item asks once, with the text it refers to', async () => {
      await waitFor(() => expect(placed).toHaveBeenCalledTimes(1), { timeout: 15000 });
      const { identifier, href, item, element } = placed.mock.calls[0][0].detail;
      expect(identifier).toBe('Stimulus1');
      expect(href).toMatch(/\/qti-assessment-stimulus-ref\/unbelievableNight[.]xml$/);
      expect(item).toBe('unbelievable-night-item2');
      expect(element.localName).toBe('qti-assessment-stimulus-ref');
    });

    await step('Nobody takes it: the text shows in the slot of the item', async () => {
      const title = await withinShadow(canvasElement).findByShadowText('An Unbelievable Night', {}, { timeout: 15000 });
      expect(slotOf(canvasElement)).toContainElement(title);
    });
  }
};

export const CancelledTheItemLeavesItsSlotEmpty: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const placed = placeItem(canvasElement, true);

    await step('qc-item-stimulus-place is cancelled: the item does not load the text', async () => {
      await waitFor(() => expect(placed).toHaveBeenCalledTimes(1), { timeout: 15000 });
      await withinShadow(canvasElement).findByShadowText('Where did the crocodile come from?', {}, { timeout: 15000 });
      // Give a load that should not happen the time to land.
      await new Promise(resolve => setTimeout(resolve, 500));
      expect(slotOf(canvasElement)).toBeEmptyDOMElement();
    });
  }
};
