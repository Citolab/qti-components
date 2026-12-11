import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';

/**
 * What a host hears on `<qti-test>` when an attempt ends in a navigation: `qc-item-attempt-ended`
 * for each item whose attempt ended, with its counted attempt (`plans/host-api.md` → `<qti-item>`
 * events, which reach the test). Next in a linear part and the submit of a simultaneous part both
 * end attempts.
 */
const meta: Meta = {
  title: 'API Reference/Test events',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

const LINEAR_TEST = '/assets/qti-test-package/assessment-linear-precondition.xml';
const SIMULTANEOUS_TEST = '/assets/qti-test-package/assessment-simultaneous.xml';
/** The title of ITM-choice, the one item both tests present first. */
const FIRST_ITEM = 'Unattended Luggage';

/** The identifier of the rendered item with this title, read from the item itself. */
const identifierOf = async (canvasElement: HTMLElement, title: string) => {
  const item = await waitFor(
    async () => {
      const found = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!found) throw new Error(`${title} is not rendered yet`);
      return found;
    },
    { timeout: 15000 }
  );
  return (item as HTMLElement & { identifier: string }).identifier;
};

const placeTest = (canvasElement: HTMLElement, url: string) => {
  const test = document.createElement('qti-test') as QtiTest;
  test.setAttribute('navigate', 'item');
  test.innerHTML = `
    <test-navigation>
      <test-container test-url="${url}"></test-container>
      <test-next>Next</test-next>
    </test-navigation>`;
  canvasElement.append(test);
  return test;
};

export const LinearNextAnnouncesTheEndedAttemptOnce: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const test = placeTest(canvasElement, LINEAR_TEST);
    const attemptEnded = fn<(event: CustomEvent) => void>();
    test.addEventListener('qc-item-attempt-ended', attemptEnded as EventListener);
    const item = await identifierOf(canvasElement, FIRST_ITEM);

    await step('The candidate presses Next on the first item: its attempt ends and it is announced once', async () => {
      await waitFor(() => expect(canvas.getByShadowText('Next')).toBeEnabled());
      await userEvent.click(canvas.getByShadowText('Next'));
      await waitFor(() => expect(attemptEnded).toHaveBeenCalledTimes(1));
      expect(attemptEnded.mock.calls[0][0].detail).toEqual(expect.objectContaining({ item, numAttempts: 1 }));
    });
  }
};

export const SubmitAnnouncesEachOpenedItemBeforeThePart: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const test = placeTest(canvasElement, SIMULTANEOUS_TEST);
    const heard: string[] = [];
    const attemptEnded = fn<(event: CustomEvent) => void>();
    test.addEventListener('qc-item-attempt-ended', e => {
      attemptEnded(e as CustomEvent);
      heard.push(e.type);
    });
    test.addEventListener('qc-test-part-submitted', () => heard.push('qc-test-part-submitted'));
    const item = await identifierOf(canvasElement, FIRST_ITEM);

    await step(
      'The host submits the part: the one item opened is announced, before the part is submitted',
      async () => {
        expect(test.submit()).toBe(true);
        expect(attemptEnded).toHaveBeenCalledTimes(1);
        expect(attemptEnded.mock.calls[0][0].detail).toEqual(expect.objectContaining({ item, numAttempts: 1 }));
        expect(heard).toEqual(['qc-item-attempt-ended', 'qc-test-part-submitted']);
      }
    );
  }
};
