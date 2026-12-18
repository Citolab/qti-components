import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on from `<test-item-link>` (`plans/host-api.md`): a click takes the candidate
 * to the item in `item-id`, and `disabled` keeps it there. A stamp template sets `disabled` per link
 * with `?disabled="{{ … }}"`, for a host rule on which questions the candidate may open.
 */
const meta: Meta = {
  title: 'QTI Test/Building blocks/test-item-link/API',
  component: 'test-item-link',
  parameters: { testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The items the links asked the test to go to, in order (`qc-test-navigate`, sent on the click). */
const requested: string[] = [];
const record = (event: Event) => requested.push((event as CustomEvent<{ id: string }>).detail.id);

/**
 * The host's rule here: a question opens only once the one before it is on screen or was. The
 * template disables every link more than one past the item on screen.
 */
export const DisabledLinkDoesNotGoToItsItem: Story = {
  render: () => {
    requested.length = 0;
    return html`<div @qc-test-navigate=${record}>
      <qti-test navigate="item" src=${GETTING_STARTED_TEST}>
        <test-navigation>
          <test-container></test-container>
          <test-stamp>
            <template>
              <p>On item {{ activeItem.index }}</p>
              <template type="repeat" repeat="{{ activeTestpart.items }}">
                <test-item-link item-id="{{ item.instance }}" ?disabled="{{ item.index &gt; activeItem.index + 1 }}"
                  >Item {{ item.index }}</test-item-link
                >
              </template>
            </template>
          </test-stamp>
        </test-navigation>
      </qti-test>
    </div>`;
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    expect(await canvas.findByText('On item 1', {}, { timeout: 10000 })).toBeInTheDocument();
    // The test asked for its first item itself as it opened; only the clicks count from here.
    requested.length = 0;

    await step('On item 1, the link to item 3 is disabled and announced so; the link to item 2 is not', async () => {
      await waitFor(() => expect(canvas.getByText('Item 3')).toBeDisabled());
      expect(canvas.getByText('Item 3')).toHaveAttribute('aria-disabled', 'true');
      expect(canvas.getByRole('button', { name: 'Item 3' })).toBeInTheDocument();
      expect(canvas.getByText('Item 2')).not.toBeDisabled();
      expect(canvas.getByText('Item 2')).toHaveAttribute('aria-disabled', 'false');
    });

    await step('The candidate clicks item 3, then item 2: only item 2 opens', async () => {
      await userEvent.click(canvas.getByText('Item 3'));
      await userEvent.click(canvas.getByText('Item 2'));
      expect(await canvas.findByText('On item 2', {}, { timeout: 5000 })).toBeInTheDocument();
      expect(requested).toEqual(['GS-leaf']);
    });

    await step('On item 2 the link to item 3 is enabled: a click opens item 3', async () => {
      await waitFor(() => expect(canvas.getByText('Item 3')).not.toBeDisabled());
      await userEvent.click(canvas.getByText('Item 3'));
      expect(await canvas.findByText('On item 3', {}, { timeout: 5000 })).toBeInTheDocument();
      expect(requested).toEqual(['GS-leaf', 'GS-steps']);
    });
  }
};
