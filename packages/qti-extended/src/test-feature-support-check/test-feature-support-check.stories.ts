import { html } from 'lit';
import { expect, spyOn } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import '../../../../.storybook/utilities.css';
import { GETTING_STARTED_TEST } from '../getting-started.fixtures';

import type { TestFeatureSupportCheck } from './test-feature-support-check';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

const { events, args, argTypes } = getStorybookHelpers('test-feature-support-check');

type Story = StoryObj<TestFeatureSupportCheck & typeof args>;

/**
 * `<test-feature-support-check>` checks once whether this browser supports what a test needs. In a
 * browser that does, it shows nothing. Otherwise it shows a banner where it is placed: red when a
 * required feature is missing (the test does not run reliably), orange when only something optional
 * is (the test runs, but not everything works as intended). The banner names the missing features and
 * the browser with its version.
 *
 * It checks capabilities, never the browser's name. Place it above the test.
 *
 * The stories below run in a current browser, so the older-browser ones make `CSS.supports` say no
 * for a few features first. `pnpm run test:legacy` shows the real thing in Chrome 120.
 */
const meta: Meta<TestFeatureSupportCheck> = {
  tags: ['autodocs'],
  title: 'QTI Test/Plugins/Feature support check',
  component: 'test-feature-support-check',
  args,
  argTypes,
  parameters: {
    actions: {
      handles: events
    }
  }
};
export default meta;

/** Makes `CSS.supports` say no for every check that mentions one of `texts`, until the story ends. */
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

const page = () =>
  html`<test-feature-support-check class="mb-2"></test-feature-support-check>
    <qti-test navigate="item">
      <test-navigation>
        <nav class="flex items-center gap-1 mb-2">
          <test-prev>Vorige</test-prev>
          <test-next>Volgende</test-next>
        </nav>
        <test-container
          test-url=${GETTING_STARTED_TEST}
          class="block h-[24rem] overflow-auto border rounded"
        ></test-container>
      </test-navigation>
    </qti-test>`;

/** In this browser, which supports everything: nothing shows above the test. */
export const Default: Story = {
  render: page,
  play: async ({ canvasElement, step }) => {
    const check = canvasElement.querySelector<TestFeatureSupportCheck>('test-feature-support-check')!;

    await step('The candidate opens the test in a current browser: no banner above it', async () => {
      await check.updateComplete;
      expect(check.status).toBe('supported');
      expect(within(canvasElement).queryByShadowRole('alert')).toBeNull();
      expect(within(canvasElement).queryByShadowRole('status')).toBeNull();
      expect(check.getBoundingClientRect().height).toBe(0);
    });
  }
};

/** A browser without `light-dark()`, `round()` and anchor positioning, as Chrome 120: a red banner. */
export const InAnOlderBrowser: Story = {
  beforeEach: withoutSupportFor('light-dark', 'round(', 'anchor-name', 'position-try-fallbacks'),
  render: page,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The candidate opens the test: a red banner says the browser cannot run it reliably', async () => {
      const banner = await canvas.findByShadowRole('alert');
      expect(banner).toHaveTextContent('cannot run this test reliably');
    });

    await step('The banner names what is missing, required features first', async () => {
      const items = canvas.getAllByShadowRole('listitem').map(item => item.textContent);
      expect(items).toHaveLength(4);
      expect(items[0]).toContain('light-dark()');
      expect(items[3]).toContain('position-try-fallbacks');
    });

    await step('The message reads as part of the banner, not as the warning box of an answer', async () => {
      const banner = await canvas.findByShadowRole('alert');
      // query-exception: the message is a paragraph with no role; its paint is the assertion
      const text = banner.querySelector('p')!;
      expect(getComputedStyle(text).borderTopStyle).toBe('none');
    });
  }
};

/** A browser that only lacks something optional, as Chrome 125: an orange banner; the test runs. */
export const WhenSomethingOptionalIsMissing: Story = {
  beforeEach: withoutSupportFor('position-try-fallbacks'),
  render: page,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The candidate opens the test: an orange banner says not everything works', async () => {
      const banner = await canvas.findByShadowRole('status');
      expect(banner).toHaveTextContent('does not support everything');
      expect(canvas.getAllByShadowRole('listitem')).toHaveLength(1);
    });
  }
};
