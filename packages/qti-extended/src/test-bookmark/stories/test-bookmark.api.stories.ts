import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/** The test, as far as this story reads it: the candidate's state, where the bookmarks are kept. */
type QtiTest = HTMLElement & {
  state: { session: { navItemRefId?: string; plugins?: Record<string, unknown> } };
};

/**
 * What a host can rely on from `<test-bookmark>` (`plans/host-api.md`): a toggle that marks an item to
 * come back to. The marks are kept in the test's state, so a host that stores `state` keeps them.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Bookmark/test-bookmark/API',
  component: 'test-bookmark',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The bookmarks of the candidate's state: the item-refs marked, in the order they were marked. */
const bookmarks = (test: QtiTest) => test.state.session.plugins?.bookmarks;

export const MarksTheItemOnScreenAndUnmarksIt: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-bookmark>Bookmark</test-bookmark>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<QtiTest>('qti-test')!;
    const bookmark = canvas.getByText('Bookmark');
    await waitFor(() => expect(bookmark).toHaveAttribute('aria-disabled', 'false'), { timeout: 10000 });

    await step('Nothing is bookmarked yet: the button is not pressed', async () => {
      expect(bookmark).toHaveAttribute('aria-pressed', 'false');
      expect(bookmarks(test)).toBeUndefined();
    });

    await step('The candidate bookmarks the item on screen: it is pressed and kept in the state', async () => {
      await userEvent.click(bookmark);
      await waitFor(() => expect(bookmark).toHaveAttribute('aria-pressed', 'true'));
      expect(bookmarks(test)).toEqual(['GS-photosynthesis']);
    });

    await step('The candidate takes the bookmark back: the state keeps no entry', async () => {
      await userEvent.click(bookmark);
      await waitFor(() => expect(bookmark).toHaveAttribute('aria-pressed', 'false'));
      expect(bookmarks(test)).toBeUndefined();
    });
  }
};

export const ItemAttributeMarksThatItemWhileAnotherIsOnScreen: Story = {
  render: () =>
    html`<qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-bookmark item="GS-leaf">Bookmark the leaf</test-bookmark>
        <test-container></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: qti-test has no accessible role or name.
    const test = canvasElement.querySelector<QtiTest>('qti-test')!;
    const bookmark = canvas.getByText('Bookmark the leaf');

    await step('The first item is on screen: the button for the leaf is there and not disabled', async () => {
      expect(bookmark).not.toHaveAttribute('disabled');
    });

    await step('The candidate marks the leaf: the leaf is bookmarked, the item on screen is not', async () => {
      await userEvent.click(bookmark);
      await waitFor(() => expect(bookmarks(test)).toEqual(['GS-leaf']));
    });
  }
};
