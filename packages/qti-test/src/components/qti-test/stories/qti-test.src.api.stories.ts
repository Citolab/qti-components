import { html } from 'lit';
import { expect, spyOn, waitFor, within } from 'storybook/test';

import {
  getAssessmentItemFromTestContainerByDataTitle,
  getAssessmentItemsFromTestContainer
} from '../../../../../../tools/testing/test-utils';
import { ENTRY_TEST, STIMULUS_TEST } from '../test-src.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';

/**
 * `src` on `<qti-test>` (`plans/host-api.md` → `<qti-test>` properties): the URL of the
 * `assessmentTest` XML. The test is told where it comes from; the `test-container` inside only
 * shows it.
 */
const meta: Meta = {
  title: 'API Reference/Test src API',
  component: 'qti-test'
};
export default meta;

const CONFORMANCE_FIRST_ITEM = 'T1 - Test Entry - Item 1';
const STIMULUS_FIRST_ITEM = 'Info Start';

// query-exception: qti-test is the host element under test; it has no accessible role or name.
const testOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiTest>('qti-test')!;

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

const loadedTitles = async (canvasElement: HTMLElement) =>
  (await getAssessmentItemsFromTestContainer(canvasElement)).map(item => item.dataset.title);

/** The whole markup a host needs: the test with its `src`, and a container to show it in. */
export const SrcLoadsTheTest: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${ENTRY_TEST} navigate="item">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The test opens on its first item', async () => {
      await loadedItem(canvasElement, CONFORMANCE_FIRST_ITEM);
    });
    await step('src reads back the URL the test was loaded from', async () => {
      expect(testOf(canvasElement).src).toBe(ENTRY_TEST);
    });
  }
};

/** Assigning another `src` loads that test in the same container. */
export const ChangingSrcLoadsAnotherTest: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${ENTRY_TEST} navigate="item">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, CONFORMANCE_FIRST_ITEM);

    await step('The host points src at another test: its first item opens', async () => {
      test.src = STIMULUS_TEST;
      await loadedItem(canvasElement, STIMULUS_FIRST_ITEM);
      expect(await loadedTitles(canvasElement)).toEqual([STIMULUS_FIRST_ITEM]);
    });
  }
};
