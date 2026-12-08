import { html, nothing } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';

/**
 * The requests a plugin sends to `<qti-test>` (`plans/host-api.md` → `<qti-test>` events you
 * send). A plugin is any element inside the test that only sees the page: it sends the request on
 * itself and it bubbles to the test. `qc-test-navigate` and `qc-test-set-outcomes` are in the
 * host API and outcomes stories.
 */
const meta: Meta = {
  title: 'API Reference/Test requests',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

const BASIC_TEST = '/assets/qti-conformance/Basic/T4-T7/assessment.xml';
const SIMULTANEOUS_TEST = '/assets/qti-test-package/assessment-simultaneous.xml';
const SESSION_CONTROL_TEST = '/assets/qti-test-package/assessment-session-control-rules.xml';

const ITEM_1 = 'T1 - Test Entry - Item 1';

const markup = (url: string, startAt?: string) => html`
  <qti-test navigate="item" start-at=${startAt ?? nothing}>
    <test-navigation>
      <span data-testid="plugin"></span>
      <test-container test-url=${url}></test-container>
    </test-navigation>
  </qti-test>
`;

// query-exception: qti-test is the element under test; it has no accessible role or name.
const testOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiTest>('qti-test')!;

/** The plugin sends a request: on itself, bubbling and composed, as `dispatchPublic` does. */
const request = (canvasElement: HTMLElement, name: string, detail?: unknown) =>
  within(canvasElement)
    .getByTestId('plugin')
    .dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

const savedItem = (test: QtiTest, identifier: string) => test.state.test.items.find(i => i.identifier === identifier);

/** `qc-test-end-attempt` ends the attempt of the item on screen: it is scored, as `test-end-attempt` does. */
export const EndAttemptRequestScoresTheItem: StoryObj = {
  render: () => markup(BASIC_TEST),
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    const item = await loadedItem(canvasElement, ITEM_1);

    await step('The candidate chooses the right answer: the item is not scored yet', async () => {
      await userEvent.click(within(item).getByText('Correct'));
      expect(savedItem(test, 't1-test-entry-item1')?.variables.find(v => v.identifier === 'SCORE')?.value).not.toBe(
        '1'
      );
    });
    await step('The plugin asks to end the attempt: the item scores 1', async () => {
      request(canvasElement, 'qc-test-end-attempt');
      await waitFor(() =>
        expect(
          Number(savedItem(test, 't1-test-entry-item1')?.variables.find(v => v.identifier === 'SCORE')?.value)
        ).toBe(1)
      );
    });
  }
};

/** `qc-test-submit` is `submit()`: the test is submitted, and says so with `qc-test-submitted`. */
export const SubmitRequestSubmitsTheTest: StoryObj = {
  render: () => markup(SIMULTANEOUS_TEST),
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    let submitted = 0;
    test.addEventListener('qc-test-submitted', () => submitted++);
    await loadedItem(canvasElement, 'Unattended Luggage');

    await step('The plugin asks to submit: the test is submitted once', async () => {
      request(canvasElement, 'qc-test-submit', {});
      expect(submitted).toBe(1);
    });
  }
};

/** `qc-test-switch-view` sets `view`: the candidate-only rubric block hides from a scorer. */
export const SwitchViewRequestSetsTheView: StoryObj = {
  render: () => markup(BASIC_TEST),
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, ITEM_1);
    const rubric = await within(canvasElement).findByShadowText('candidate rubric block');
    await waitFor(() => expect(rubric).toBeVisible());

    await step('The plugin asks for the scorer view: view is scorer and the candidate rubric block hides', async () => {
      request(canvasElement, 'qc-test-switch-view', 'scorer');
      await waitFor(() => expect(test.view).toBe('scorer'));
      await waitFor(() => expect(rubric).not.toBeVisible());
    });
  }
};

/** `qc-test-update-plugin-state` keeps what a plugin wants remembered in the state, under its name. */
export const PluginStateRequestIsKeptInTheState: StoryObj = {
  render: () => markup(BASIC_TEST),
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    const saved: unknown[] = [];
    test.addEventListener('qc-test-state-changed', e => saved.push(e.detail.session.plugins));
    await loadedItem(canvasElement, ITEM_1);

    await step('The plugin stores its bookmarks: the state saved has them under its name', async () => {
      request(canvasElement, 'qc-test-update-plugin-state', { plugin: 'bookmarks', value: ['t1-test-entry-item1'] });
      await waitFor(() => expect(test.state.session.plugins).toEqual({ bookmarks: ['t1-test-entry-item1'] }));
      expect(saved.at(-1)).toEqual({ bookmarks: ['t1-test-entry-item1'] });
    });
  }
};

/**
 * `qc-test-update-comment` sets the candidate's comment on an item whose session allows it
 * (`allow-comment`); it is kept in the item's state, and `null` clears it.
 */
export const CommentRequestIsKeptWithTheItem: StoryObj = {
  render: () => markup(SESSION_CONTROL_TEST, 'ITM-comment'),
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, 'Unattended Luggage');

    await step('The candidate leaves a comment on the item: it is kept with the item', async () => {
      request(canvasElement, 'qc-test-update-comment', {
        itemId: 'ITM-comment',
        comment: 'The picture does not load.'
      });
      await waitFor(() => expect(savedItem(test, 'ITM-comment')?.comment).toBe('The picture does not load.'));
    });
    await step('The comment cleared with null: the item has none', async () => {
      request(canvasElement, 'qc-test-update-comment', { itemId: 'ITM-comment', comment: null });
      await waitFor(() => expect(savedItem(test, 'ITM-comment')).not.toHaveProperty('comment'));
    });
  }
};
