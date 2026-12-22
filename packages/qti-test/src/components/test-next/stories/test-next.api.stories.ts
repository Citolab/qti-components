import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * The filled look of `test-next` (`plans/host-api.md` → Styling, item 3; CONTRACT §8): the
 * `--button-primary-*` slots, set on an ancestor. Hover and press are not asserted here: they need
 * a real pointer.
 */
const meta: Meta = {
  title: 'API Reference/Test next',
  component: 'test-next',
  parameters: { testTimeout: 30000 }
};
export default meta;

/** The element that draws the control, inside the control's own shadow root. */
const drawnControl = (host: Element): HTMLElement => {
  // query-exception: the look is painted on a shadow-part; no accessible query reaches it.
  return host.shadowRoot!.querySelector<HTMLElement>('[part="button"]')!;
};

export const PrimarySlotsPaintTheFilledControl: StoryObj = {
  render: () => html`
    <div style="--button-primary-background-color: rgb(10, 11, 12); --button-primary-color: rgb(13, 14, 15)">
      <test-next>next</test-next>
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The filled control is rgb(10, 11, 12) with text rgb(13, 14, 15)', async () => {
      const control = drawnControl(canvasElement.querySelector<HTMLElement>('test-next')!);
      await waitFor(() => {
        const style = getComputedStyle(control);
        expect(style.backgroundColor).toBe('rgb(10, 11, 12)');
        expect(style.color).toBe('rgb(13, 14, 15)');
      });
    });
  }
};
