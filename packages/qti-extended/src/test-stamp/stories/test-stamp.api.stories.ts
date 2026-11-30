import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a `<test-stamp>` template and a host can rely on: `view`, `test.title`,
 * `activeTestpart.items` (every item of the part the candidate is in, in the order they take them),
 * `activeTestpart.sections` and `activeItem`, and the `qc-stamp-context-updated` event with that
 * view as its detail.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Stamp/test-stamp/API',
  component: 'test-stamp'
};
export default meta;

type Story = StoryObj;

/** The part of the stamp's view this story checks (the documented contract). */
type StampContext = {
  test: { title: string };
  activeItem: { index?: number | null };
  activeTestpart: { items: { identifier: string }[]; sections: { identifier: string; title: string }[] };
};

/** What the stamp sent, by event name. */
const received: Record<string, StampContext[]> = {};
const record = (event: Event) => (received[event.type] ??= []).push((event as CustomEvent<StampContext>).detail);

export const TemplateAndEventShowWhereTheCandidateIs: Story = {
  render: () => {
    for (const name of Object.keys(received)) delete received[name];
    return html`<div @qc-stamp-context-updated=${record} @qti-stamp-context-updated=${record}>
      <qti-test navigate="item">
        <test-navigation>
          <test-container test-url=${GETTING_STARTED_TEST}></test-container>
          <test-stamp>
            <template>
              <p>{{ test.title }}: item {{ activeItem.index }} of {{ activeTestpart.items.length }} ({{ view }})</p>
              <template type="repeat" repeat="{{ activeTestpart.items }}">
                <test-item-link item-id="{{ item.instance }}">Item {{ item.index }}</test-item-link>
              </template>
            </template>
          </test-stamp>
        </test-navigation>
      </qti-test>
    </div>`;
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('The test opens on its first item: the stamp shows item 1 of 3, for the candidate', async () => {
      expect(
        await canvas.findByText('Getting started: item 1 of 3 (candidate)', {}, { timeout: 5000 })
      ).toBeInTheDocument();
    });

    await step('The candidate goes to item 3 through the stamped link: the stamp follows', async () => {
      await userEvent.click(await canvas.findByText('Item 3'));
      expect(
        await canvas.findByText('Getting started: item 3 of 3 (candidate)', {}, { timeout: 5000 })
      ).toBeInTheDocument();
    });

    await step(
      'Each update is sent as qc-stamp-context-updated, and under its old qti- name with the same view',
      async () => {
        await waitFor(() => expect(received['qc-stamp-context-updated']?.at(-1)?.activeItem.index).toBe(3));
        const last = received['qc-stamp-context-updated'].at(-1)!;
        expect(last.test.title).toBe('Getting started');
        expect(last.activeTestpart.items.map(item => item.identifier)).toEqual([
          'GS-photosynthesis',
          'GS-leaf',
          'GS-steps'
        ]);
        expect(last.activeTestpart.sections.map(section => [section.identifier, section.title])).toEqual([
          ['section-1', 'Photosynthesis']
        ]);
        expect(received['qti-stamp-context-updated']?.at(-1)).toBe(last);
      }
    );
  }
};
