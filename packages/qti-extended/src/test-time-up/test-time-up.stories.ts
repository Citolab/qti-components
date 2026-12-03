import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import '../../../../.storybook/utilities.css';
import { GETTING_STARTED_TEST } from '../getting-started.fixtures';

import type { TestTimeUp } from './test-time-up';
import type { QtiTest } from '@citolab/qti-components/qti-test';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

const { events, args, argTypes } = getStorybookHelpers('test-time-up');

type Story = StoryObj<TestTimeUp & typeof args>;

/**
 * `<test-time-up>` blocks the player when the test's `max-time` (`qti-time-limits`) has run out: a
 * modal covers the test and stays. By then the test itself has scored the item on screen as it stood
 * and closed every item; with `submit` the element also submits the test, once. It reads the test's
 * time, so a page that restores a state whose time was up is blocked again.
 *
 * A time limit on a part, a section or an item does not show it: those close their items, and the
 * candidate goes on with the rest of the test.
 *
 * The Getting started test has no time limit; this story gives it `max-time="30"` (30 seconds).
 */
const meta: Meta<TestTimeUp> = {
  tags: ['autodocs'],
  title: 'QTI Test/Plugins/Time up',
  component: 'test-time-up',
  args,
  argTypes,
  parameters: {
    actions: {
      handles: events
    }
  }
};
export default meta;

/** Gives the test a `max-time` of 30 seconds, as an author would in `qti-time-limits`. */
const thirtySeconds: QtiTest['postLoadTestTransformCallback'] = async transformer =>
  transformer.fn(xml => {
    const test = xml.documentElement;
    const limits = xml.createElementNS(test.namespaceURI, 'qti-time-limits');
    limits.setAttribute('max-time', '30');
    test.insertBefore(limits, test.querySelector('qti-test-part'));
  });

export const Default: Story = {
  render: () =>
    html`<qti-test navigate="item" .postLoadTestTransformCallback=${thirtySeconds}>
      <test-navigation>
        <test-time-up>De tijd is om. Je antwoorden zijn bewaard.</test-time-up>
        <nav class="flex items-center gap-1 mb-2">
          <test-prev>Vorige</test-prev>
          <test-next>Volgende</test-next>
        </nav>
        <test-container
          test-url=${GETTING_STARTED_TEST}
          class="block h-[32rem] overflow-auto border rounded"
        ></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const qtiTest = canvasElement.querySelector<QtiTest>('qti-test')!;
    const canvas = within(canvasElement);

    await step('The candidate works on the test: nothing covers it', async () => {
      await waitFor(
        () =>
          expect(
            // query-exception: the item in the container's shadow root has no accessible name to find it by
            canvasElement.querySelector('test-container')?.shadowRoot?.querySelector('qti-assessment-item')
          ).toBeTruthy(),
        { timeout: 15000 }
      );
      expect(canvas.queryByShadowRole('dialog')).toBeNull();
    });

    await step('The 30 seconds run out: a message covers the test', async () => {
      // The clock jumps a minute ahead instead of the story waiting for it.
      const ahead = Date.now() + 60_000 - performance.now();
      qtiTest.clock = { now: () => ahead + performance.now() };
      expect(await canvas.findByShadowRole('dialog', {}, { timeout: 5000 })).toBeTruthy();
      expect(canvas.getByShadowText('De tijd is om. Je antwoorden zijn bewaard.')).toBeTruthy();
    });
  }
};
