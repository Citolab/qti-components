import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import '../../../../.storybook/utilities.css';
import { GETTING_STARTED_TEST } from '../getting-started.fixtures';

import type { TestTimer } from './test-timer';
import type { QtiTest } from '@citolab/qti-components/qti-test';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

const { events, args, argTypes } = getStorybookHelpers('test-timer');

type Story = StoryObj<TestTimer & typeof args>;

/**
 * `<test-timer>` shows the candidate how much time is left of a `max-time` (`qti-time-limits`): the
 * test's by default, or with `scope` the test part's, the section's or the item's. It reads the time
 * the test keeps, so it never counts on its own and is right after a reload. The time is a
 * `role="timer"` labelled by the element's content; from `warn-at` seconds left it is in the
 * `warning` state, and once the time is over in the `expired` state.
 *
 * The Getting started test has no time limit; this story gives it `max-time="600"` (10 minutes).
 */
const meta: Meta<TestTimer> = {
  tags: ['autodocs'],
  title: 'QTI Test/Plugins/Timer',
  component: 'test-timer',
  args,
  argTypes,
  parameters: {
    actions: {
      handles: events
    }
  }
};
export default meta;

/** Gives the test a `max-time` of 10 minutes, as an author would in `qti-time-limits`. */
const tenMinutes: QtiTest['postLoadTestTransformCallback'] = async transformer =>
  transformer.fn(xml => {
    const test = xml.documentElement;
    const limits = xml.createElementNS(test.namespaceURI, 'qti-time-limits');
    limits.setAttribute('max-time', '600');
    test.insertBefore(limits, test.querySelector('qti-test-part'));
  });

export const Default: Story = {
  render: () =>
    html`<qti-test navigate="item" .postLoadTestTransformCallback=${tenMinutes}>
      <test-navigation>
        <nav class="flex items-center gap-2 mb-2">
          <test-prev>Vorige</test-prev>
          <test-next>Volgende</test-next>
          <test-timer warn-at="60">Tijd over</test-timer>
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

    await step('The test starts: the candidate sees the 10 minutes going down', async () => {
      const timer = await canvas.findByShadowRole('timer', { name: 'Tijd over' }, { timeout: 15000 });
      await waitFor(() => expect(timer.textContent).toMatch(/^(10:00|9:5\d)$/), { timeout: 5000 });
    });

    await step('With a minute left the time shows as a warning', async () => {
      const ahead = Date.now() + 9.5 * 60_000 - performance.now();
      qtiTest.clock = { now: () => ahead + performance.now() };
      const timer = canvas.getByShadowRole('timer', { name: 'Tijd over' });
      await waitFor(() => expect(timer.textContent).toMatch(/^0:[0-3]\d$/), { timeout: 5000 });
      // query-exception: the warning is a custom state, which no accessible query reads
      expect(canvasElement.querySelector('test-timer')!.matches(':state(warning)')).toBe(true);
    });
  }
};
