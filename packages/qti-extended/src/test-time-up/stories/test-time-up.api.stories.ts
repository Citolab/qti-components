import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { TestTimeUp } from '../test-time-up';
import type { QtiTest } from '@citolab/qti-components/qti-test';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on: `submit` asks the test to submit (`qc-test-submit`, after which a test
 * with outcome processing sends `qc-test-submitted`) once when its time is up, the `time-up`
 * attribute and event say the player is blocked, and Escape does not close it.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Time up/test-time-up/API',
  component: 'test-time-up'
};
export default meta;

type Story = StoryObj;

const thirtySeconds: QtiTest['postLoadTestTransformCallback'] = async transformer =>
  transformer.fn(xml => {
    const test = xml.documentElement;
    const limits = xml.createElementNS(test.namespaceURI, 'qti-time-limits');
    limits.setAttribute('max-time', '30');
    test.insertBefore(limits, test.querySelector('qti-test-part'));
  });

/** What the page heard, by event name. */
const heard: Record<string, number> = {};
const count = (event: Event) => (heard[event.type] = (heard[event.type] ?? 0) + 1);

export const SubmitsTheTestOnceWhenTimeIsUp: Story = {
  render: () => {
    for (const name of Object.keys(heard)) delete heard[name];
    return html`<div @qc-test-submit=${count} @qc-test-time-up=${count} @time-up=${count}>
      <qti-test navigate="item" .postLoadTestTransformCallback=${thirtySeconds}>
        <test-navigation>
          <test-time-up submit>De tijd is om.</test-time-up>
          <test-container test-url=${GETTING_STARTED_TEST}></test-container>
        </test-navigation>
      </qti-test>
    </div>`;
  },
  play: async ({ canvasElement, step }) => {
    const qtiTest = canvasElement.querySelector<QtiTest>('qti-test')!;
    const timeUp = canvasElement.querySelector<TestTimeUp>('test-time-up')!;
    const canvas = within(canvasElement);

    await step('Before the 30 seconds are over the test is open and not submitted', async () => {
      await waitFor(
        () =>
          expect(
            // query-exception: the item in the container's shadow root has no accessible name to find it by
            canvasElement.querySelector('test-container')?.shadowRoot?.querySelector('qti-assessment-item')
          ).toBeTruthy(),
        { timeout: 15000 }
      );
      expect(timeUp.hasAttribute('time-up')).toBe(false);
      expect(heard['qc-test-submit']).toBeUndefined();
    });

    await step('The time runs out: the test is blocked and submitted once', async () => {
      const ahead = Date.now() + 60_000 - performance.now();
      qtiTest.clock = { now: () => ahead + performance.now() };
      const dialog = await canvas.findByShadowRole('dialog', {}, { timeout: 5000 });
      expect(timeUp.hasAttribute('time-up')).toBe(true);
      await waitFor(() => expect(heard['qc-test-submit']).toBe(1));
      expect(heard['qc-test-time-up']).toBe(1);
      expect(heard['time-up']).toBe(1);

      await new Promise(resolve => setTimeout(resolve, 2_500));
      expect(heard['qc-test-submit']).toBe(1);

      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      expect(canvas.getByShadowRole('dialog')).toBeTruthy();
    });
  }
};
