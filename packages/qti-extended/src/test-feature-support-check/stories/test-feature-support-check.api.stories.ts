import { html } from 'lit';
import { expect, spyOn } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import type { TestFeatureSupportCheck } from '../test-feature-support-check';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on: the reflected `status` attribute (`supported`, `limited`,
 * `unsupported`), the `missing` list with a stable `id` per feature (for logging), and the
 * `unsupported` and `limited` slots for the host's own message.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Feature support check/test-feature-support-check/API',
  component: 'test-feature-support-check'
};
export default meta;

type Story = StoryObj;

const withoutSupportFor =
  (...texts: string[]) =>
  () => {
    const supports = CSS.supports.bind(CSS);
    const spy = spyOn(CSS, 'supports').mockImplementation(((...checked: [string, string?]) =>
      texts.some(text => checked.join(' ').includes(text))
        ? false
        : supports(...(checked as [string, string]))) as typeof CSS.supports);
    return () => spy.mockRestore();
  };

export const StatusAndMissingForAHost: Story = {
  beforeEach: withoutSupportFor('round(', 'position-try-fallbacks'),
  render: () => html`<test-feature-support-check></test-feature-support-check>`,
  play: async ({ canvasElement, step }) => {
    const check = canvasElement.querySelector<TestFeatureSupportCheck>('test-feature-support-check')!;
    await check.updateComplete;

    await step('status is "unsupported", as an attribute a page can style or read', async () => {
      expect(check.status).toBe('unsupported');
      expect(check.getAttribute('status')).toBe('unsupported');
    });

    await step('missing lists each feature by id and level, required first', async () => {
      expect(check.missing.map(({ id, level }) => `${id}:${level}`)).toEqual([
        'round:required',
        'position-try:optional'
      ]);
    });
  }
};

export const TheHostsOwnMessage: Story = {
  beforeEach: withoutSupportFor('position-try-fallbacks'),
  render: () =>
    html`<test-feature-support-check>
      <span slot="unsupported">Deze browser kan de toets niet goed afnemen.</span>
      <span slot="limited">Deze browser ondersteunt niet alles in deze toets.</span>
    </test-feature-support-check>`,
  play: async ({ canvasElement, step }) => {
    await step('With only something optional missing, the banner shows the "limited" message', async () => {
      const canvas = within(canvasElement);
      await canvas.findByShadowRole('status');
      // The host's messages stay in the page; the banner shows the one assigned to its slot.
      expect(canvas.getByText('Deze browser ondersteunt niet alles in deze toets.').assignedSlot?.name).toBe('limited');
      expect(canvas.getByText('Deze browser kan de toets niet goed afnemen.').assignedSlot).toBeNull();
    });
  }
};
