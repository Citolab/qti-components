import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host calls on `<test-lock>` (`plans/host-api.md` → `<test-lock>`): `unlock()`, for a host
 * that unlocks from its own screen, such as a proctor's action elsewhere.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Lock/test-lock/API',
  component: 'test-lock',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The lock, as far as a host uses it. */
type Lock = HTMLElement & { unlock(): void };

/** The test, as far as this story reads it: where the lock is kept. */
type Test = HTMLElement & { state: { session: { plugins?: Record<string, unknown> } } };

/**
 * Without a `code` only the host unlocks: `unlock()` opens the test again, keeps how often the
 * candidate left, and says so once.
 */
export const UnlockOpensTheTestAgain: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-lock>Locked: ask the proctor.</test-lock>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: the host elements under test have no accessible role or name.
    const lock = canvasElement.querySelector<Lock>('test-lock')!;
    // query-exception: as above.
    const test = canvasElement.querySelector<Test>('qti-test')!;
    const unlocked: Event[] = [];
    lock.addEventListener('unlock', event => unlocked.push(event));

    // The test must be running before leaving it counts.
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 10000 });

    await step(
      'The candidate leaves the page: the test is locked, with no way for the candidate to unlock it',
      async () => {
        // Leaving the window is not something a user event can do here; the lock listens for this.
        window.dispatchEvent(new Event('blur'));
        const dialog = await canvas.findByShadowRole('dialog', {}, { timeout: 5000 });
        // No code field and no unlock button: only the host can unlock.
        expect(within(dialog).queryByShadowRole('button')).toBeNull();
      }
    );

    await step('The host calls unlock(): the test opens, and the state keeps one time away', async () => {
      lock.unlock();
      await waitFor(() => expect(canvas.queryByShadowRole('dialog')).toBeNull());
      expect(unlocked).toHaveLength(1);
      expect(test.state.session.plugins?.lock).toEqual({ locked: false, times: 1 });
    });

    await step('unlock() on an open test changes nothing and says nothing', async () => {
      lock.unlock();
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(unlocked).toHaveLength(1);
      expect(test.state.session.plugins?.lock).toEqual({ locked: false, times: 1 });
    });
  }
};
