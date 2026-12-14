import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * The `--button-*` slots a host sets on a neutral test control (`plans/host-api.md` → Styling,
 * item 3; CONTRACT §8). Each is set on an ancestor and reaches the control's look.
 */
const meta: Meta = {
  title: 'API Reference/Test prev',
  component: 'test-prev',
  parameters: { testTimeout: 30000 }
};
export default meta;

/** The element that draws the control, inside the control's own shadow root. */
const drawnControl = (host: Element): HTMLElement => {
  // query-exception: the look is painted on a shadow-part; no accessible query reaches it.
  return host.shadowRoot!.querySelector<HTMLElement>('[part="button"]')!;
};

/** The neutral look: the box, the radius, the fill, the text colour and the border follow the slots. */
export const ButtonSlotsPaintTheNeutralControl: StoryObj = {
  render: () => html`
    <div
      style="--button-size: 100px; --button-border-radius: 9px; --button-background-color: rgb(1, 2, 3); --button-color: rgb(4, 5, 6); --button-border-color: rgb(7, 8, 9)"
    >
      <test-prev>previous</test-prev>
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The control is 100px high, with 9px corners', async () => {
      const control = drawnControl(canvasElement.querySelector<HTMLElement>('test-prev')!);
      await waitFor(() => {
        const style = getComputedStyle(control);
        expect(style.minBlockSize).toBe('100px');
        expect(style.borderTopLeftRadius).toBe('9px');
      });
    });
    await step('The control is filled rgb(1, 2, 3), its text rgb(4, 5, 6) and its border rgb(7, 8, 9)', async () => {
      const control = drawnControl(canvasElement.querySelector<HTMLElement>('test-prev')!);
      await waitFor(() => {
        const style = getComputedStyle(control);
        expect(style.backgroundColor).toBe('rgb(1, 2, 3)');
        expect(style.color).toBe('rgb(4, 5, 6)');
        expect(style.borderTopColor).toBe('rgb(7, 8, 9)');
      });
    });
  }
};

/** A control still reads its old `--test-button-*` names where the new ones are not set. */
export const OldButtonNamesStillPaintTheControl: StoryObj = {
  render: () => html`
    <div style="--test-button-background-color: rgb(16, 17, 18); --test-button-color: rgb(19, 20, 21)">
      <test-prev>previous</test-prev>
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The control is filled rgb(16, 17, 18) and its text is rgb(19, 20, 21), as before', async () => {
      const control = drawnControl(canvasElement.querySelector<HTMLElement>('test-prev')!);
      await waitFor(() => {
        const style = getComputedStyle(control);
        expect(style.backgroundColor).toBe('rgb(16, 17, 18)');
        expect(style.color).toBe('rgb(19, 20, 21)');
      });
    });
  }
};

/** The box slots of 10.0: inner space, edge width, least width, and where the content sits. */
export const ButtonBoxSlotsShapeTheControl: StoryObj = {
  render: () => html`
    <div
      style="--button-padding-inline: 3px; --button-border-width: 4px; --button-min-inline-size: 200px; --button-justify-content: flex-start; --button-gap: 5px"
    >
      <test-prev>previous</test-prev>
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The control has 3px inner space at its sides, a 4px edge and is at least 200px wide', async () => {
      const control = drawnControl(canvasElement.querySelector<HTMLElement>('test-prev')!);
      await waitFor(() => {
        const style = getComputedStyle(control);
        expect(style.paddingInlineStart).toBe('3px');
        expect(style.paddingInlineEnd).toBe('3px');
        expect(style.borderTopWidth).toBe('4px');
        expect(style.minInlineSize).toBe('200px');
      });
    });
    await step('Its content sits at the start, 5px apart', async () => {
      const control = drawnControl(canvasElement.querySelector<HTMLElement>('test-prev')!);
      await waitFor(() => {
        const style = getComputedStyle(control);
        expect(style.justifyContent).toBe('flex-start');
        expect(style.columnGap).toBe('5px');
      });
    });
  }
};
