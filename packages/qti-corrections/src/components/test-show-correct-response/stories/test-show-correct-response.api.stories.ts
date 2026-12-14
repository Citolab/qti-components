import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { mountWithCorrections } from '../../../stories/mount-with-corrections';
import { GETTING_STARTED_TEST } from '../../../stories/getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * What a host can rely on from `<test-show-correct-response>` (`plans/host-api.md`): a button that shows
 * and hides the answer key of the active item. Its three labels come from `show-correct-text`,
 * `hide-correct-text` and `no-correct-response-text`; the last one is shown, and the button disabled, for an
 * item with no correct response.
 */
const meta: Meta = {
  title: 'Corrections/test-show-correct-response/API',
  parameters: { controls: { disable: true }, testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The button, as the host sees it: its `shown` and `disabled` state. */
type ShowButton = HTMLElement & { shown: boolean; disabled: boolean };

/** A choice is marked as the answer key when the correction paints it so. */
const answerKey = (choice: Element) => choice.matches(':state(answer-key)');

/** The markup the stories share: the test with the button in its navigation, and the labels a host gives. */
const markup = `<qti-test navigate="item" src="${GETTING_STARTED_TEST}">
  <test-navigation>
    <test-container></test-container>
    <test-show-correct-response show-correct-text="Show the answer" hide-correct-text="Hide the answer" no-correct-response-text="No answer"></test-show-correct-response>
  </test-navigation>
</qti-test>`;

export const ShowsAndHidesTheAnswerKeyWithItsLabels: Story = {
  render: () => mountWithCorrections(markup),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: the button is inside the mounted demo's shadow root and has no accessible name yet.
    const button = canvasElement
      .querySelector('div')!
      .shadowRoot!.querySelector<ShowButton>('test-show-correct-response')!;
    const light = await canvas.findByShadowText('Light', {}, { timeout: 15000 });
    await waitFor(() => expect(button.disabled).toBe(false));

    await step(
      'The candidate has not asked for the answer: the button says Show the answer, no choice is marked',
      async () => {
        expect(canvas.getByShadowText('Show the answer')).toBeVisible();
        expect(answerKey(light)).toBe(false);
      }
    );

    await step(
      'The candidate shows the answer: the button says Hide the answer, and Light is marked as the answer',
      async () => {
        await userEvent.click(canvas.getByShadowText('Show the answer'));
        await waitFor(() => expect(answerKey(light)).toBe(true));
        expect(button.shown).toBe(true);
        expect(canvas.getByShadowText('Hide the answer')).toBeVisible();
      }
    );

    await step('The candidate hides it again: the button says Show the answer and the mark is gone', async () => {
      await userEvent.click(canvas.getByShadowText('Hide the answer'));
      await waitFor(() => expect(answerKey(light)).toBe(false));
      expect(canvas.getByShadowText('Show the answer')).toBeVisible();
    });
  }
};

export const ItemWithoutCorrectResponseDisablesTheButton: Story = {
  render: () => mountWithCorrections(markup),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: the button is inside the mounted demo's shadow root and has no accessible name yet.
    const button = canvasElement
      .querySelector('div')!
      .shadowRoot!.querySelector<ShowButton>('test-show-correct-response')!;
    // query-exception: the test is inside the mounted demo's shadow root and has no accessible name.
    const test = canvasElement.querySelector('div')!.shadowRoot!.querySelector('qti-test')!;
    // The items' correct responses and mappings are taken out when the test loads, before the first item shows.
    (test as unknown as { postLoadTransformCallback: unknown }).postLoadTransformCallback = (transformer: {
      fn: (change: (xml: XMLDocument) => void) => unknown;
    }) =>
      transformer.fn(xml => {
        for (const name of ['qti-correct-response', 'qti-mapping']) {
          for (const element of [...xml.getElementsByTagName(name)]) element.remove();
        }
      });
    await canvas.findByShadowText('Which energy source does photosynthesis use?', {}, { timeout: 15000 });

    await step('The item has no correct response: the button says No answer and is disabled', async () => {
      await waitFor(() => expect(button.disabled).toBe(true));
      expect(canvas.getByShadowText('No answer')).toBeVisible();
    });

    await step('A press on the disabled button shows nothing', async () => {
      await userEvent.click(canvas.getByShadowText('No answer'));
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(button.shown).toBe(false);
      expect(canvas.getByShadowText('No answer')).toBeVisible();
    });
  }
};

/** The look the host sets with the `--button-*` slots: neutral, and selected while the answer key is shown. */
const slotMarkup = `<qti-test navigate="item" src="${GETTING_STARTED_TEST}">
  <test-navigation>
    <test-container></test-container>
    <test-show-correct-response
      style="--button-background-color: rgb(200, 201, 202); --button-selected-background-color: rgb(1, 2, 3); --button-selected-color: rgb(4, 5, 6)"
      show-correct-text="Show the answer" hide-correct-text="Hide the answer"></test-show-correct-response>
  </test-navigation>
</qti-test>`;

export const TheLookFollowsTheSlotsAndTheToggle: Story = {
  render: () => mountWithCorrections(slotMarkup),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // query-exception: the button is inside the mounted demo's shadow root and has no accessible name yet.
    const button = canvasElement
      .querySelector('div')!
      .shadowRoot!.querySelector<ShowButton>('test-show-correct-response')!;
    // query-exception: the box the control paints is in the button's own shadow root.
    const box = () => button.shadowRoot!.querySelector('div')!;
    await canvas.findByShadowText('Light', {}, { timeout: 15000 });
    await waitFor(() => expect(button.disabled).toBe(false));

    await step('The answer key is not shown: the neutral slot paints the box, the selected look is off', async () => {
      expect(getComputedStyle(box()).backgroundColor).toBe('rgb(200, 201, 202)');
    });

    await step('The answer key is shown: the box takes the selected slots', async () => {
      await userEvent.click(canvas.getByShadowText('Show the answer'));
      await waitFor(() => expect(button.shown).toBe(true));
      expect(getComputedStyle(box()).backgroundColor).toBe('rgb(1, 2, 3)');
      expect(getComputedStyle(box()).color).toBe('rgb(4, 5, 6)');
    });

    await step('The answer key is hidden again: the neutral look is back', async () => {
      await userEvent.click(canvas.getByShadowText('Hide the answer'));
      await waitFor(() => expect(button.shown).toBe(false));
      expect(getComputedStyle(box()).backgroundColor).toBe('rgb(200, 201, 202)');
    });
  }
};
