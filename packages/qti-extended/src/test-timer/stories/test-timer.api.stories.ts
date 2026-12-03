import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { TestTimer } from '../test-timer';
import type { QtiTest } from '@citolab/qti-components/qti-test';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on: `scope` picks whose time a timer shows and it hides where that level has
 * no `max-time`; `warn-at` sets the `warning` state; `expired` once the time is over; the time is a
 * `role="timer"` named by the element's content.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Timer/test-timer/API',
  component: 'test-timer'
};
export default meta;

type Story = StoryObj;

/** The test gets `max-time="120"`; its items have no limit of their own. */
const twoMinutes: QtiTest['postLoadTestTransformCallback'] = async transformer =>
  transformer.fn(xml => {
    const test = xml.documentElement;
    const limits = xml.createElementNS(test.namespaceURI, 'qti-time-limits');
    limits.setAttribute('max-time', '120');
    test.insertBefore(limits, test.querySelector('qti-test-part'));
  });

export const ScopeWarnAtAndExpired: Story = {
  render: () =>
    html`<qti-test navigate="item" .postLoadTestTransformCallback=${twoMinutes}>
      <test-navigation>
        <test-timer warn-at="30">Test</test-timer>
        <test-timer scope="item">Item</test-timer>
        <test-container test-url=${GETTING_STARTED_TEST}></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const qtiTest = canvasElement.querySelector<QtiTest>('qti-test')!;
    const canvas = within(canvasElement);
    // query-exception: the hidden attribute and custom states are what this story checks
    const [testTimer, itemTimer] = canvasElement.querySelectorAll<TestTimer>('test-timer');
    const jumpTo = (msAhead: number) => {
      const ahead = Date.now() + msAhead - performance.now();
      qtiTest.clock = { now: () => ahead + performance.now() };
    };

    await step("scope=test shows the test's 2 minutes; scope=item hides, the item has no limit", async () => {
      const timer = await canvas.findByShadowRole('timer', { name: 'Test' }, { timeout: 15000 });
      await waitFor(() => expect(timer.textContent).toMatch(/^(2:00|1:5\d)$/), { timeout: 5000 });
      expect(itemTimer.hidden).toBe(true);
      expect(testTimer.matches(':state(warning)')).toBe(false);
    });

    await step('warn-at="30": with 30 seconds left the timer is in the warning state', async () => {
      jumpTo(95_000);
      await waitFor(() => expect(testTimer.matches(':state(warning)')).toBe(true), { timeout: 5000 });
      expect(testTimer.matches(':state(expired)')).toBe(false);
    });

    await step('The time is over: 0:00, in the expired state', async () => {
      jumpTo(125_000);
      await waitFor(() => expect(testTimer.matches(':state(expired)')).toBe(true), { timeout: 5000 });
      expect(canvas.getByShadowRole('timer', { name: 'Test' }).textContent).toBe('0:00');
    });
  }
};
