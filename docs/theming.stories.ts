import { expect, waitFor } from 'storybook/test';

import '../.storybook/utilities.css';
import { GETTING_STARTED_TEST } from '../packages/qti-test/src/components/qti-test/getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * The demos on the "Theming" page (`theming.mdx`), hidden from the sidebar (`!dev`): the page is the
 * entry. Each is the Getting started test in an element with `data-qti-theme`, so one page can show
 * several themes. The theme editor (`apps/e2e/src/stories/theming/`) is under the same title in the lab.
 */
const meta: Meta = {
  title: 'Implementation/Theming',
  tags: ['!dev'],
  parameters: { controls: { disable: true } }
};
export default meta;

/** The markup as an element, so the demo and its shown source are the player itself. */
const mount = (style: string) => {
  const template = document.createElement('template');
  template.innerHTML = `
    <div data-qti-theme="demo" style="${style}">
      <qti-test src="${GETTING_STARTED_TEST}" navigate="item">
        <test-navigation class="flex flex-col gap-2">
          <test-container class="block h-80 overflow-auto"></test-container>
          <nav class="flex justify-between">
            <test-prev>Previous</test-prev>
            <test-next>Next</test-next>
          </nav>
        </test-navigation>
      </qti-test>
    </div>`.trim();
  return document.importNode(template.content, true);
};

const themed = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('[data-qti-theme="demo"]')!;

/** The item body, once the test shows its first item. */
const itemBody = (canvasElement: HTMLElement) =>
  waitFor(
    () => {
      const body = canvasElement.querySelector('test-container')?.shadowRoot?.querySelector('qti-item-body');
      if (!body) throw new Error('The item is not loaded yet');
      return body;
    },
    { timeout: 15000 }
  );

/** No theme: the defaults. */
export const Default: StoryObj = {
  render: () => mount('')
};

/** A brand: its colours and its corners. */
export const Brand: StoryObj = {
  render: () =>
    mount(
      '--qc-color-primary: #7c3aed; --qc-color-primary-content: #fff; --qc-color-neutral: #7c3aed; --qc-color-neutral-content: #fff; --qc-radius-field: 999px'
    ),
  play: async ({ canvasElement, step }) => {
    await step('The item takes the brand colour', async () => {
      const body = await itemBody(canvasElement);
      expect(getComputedStyle(body).getPropertyValue('--qti-color-primary').trim()).toBe('#7c3aed');
    });
  }
};

/** Dark: no second set of colours, only the page's `color-scheme`. */
export const Dark: StoryObj = {
  render: () => mount('color-scheme: dark; background: Canvas; color: CanvasText'),
  play: async ({ canvasElement, step }) => {
    await step('The item follows the color-scheme', async () => {
      const body = await itemBody(canvasElement);
      expect(getComputedStyle(body).colorScheme).toBe('dark');
      expect(getComputedStyle(themed(canvasElement)).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    });
  }
};
