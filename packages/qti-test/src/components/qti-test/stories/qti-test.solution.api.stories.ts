import { ContextEvent } from '@lit/context';
import { html, render } from 'lit';
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { computedContext } from '@qti-components/base';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';
import { itemsInOrder } from '../../../computed-tree';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { ComputedContext } from '@qti-components/base';
import type { QtiTest } from '../qti-test';

/**
 * `showSolution(show, itemId?)` on `<qti-test>` (`plans/host-api.md` → `<qti-test>` methods, Decided
 * "The solution state"; qti-decisions.md Q-56). QTI's `show-solution` only allows a closed item to
 * enter the solution state (info model §7.19, §2.2.1); the host asks for it, and asks to leave it.
 * These stories follow the item session's state; what the interactions show there is the
 * interactions' own stories.
 */
const meta: Meta = {
  title: 'API Reference/Test solution state',
  component: 'qti-test'
};
export default meta;

/** One attempt per item, the solution allowed, except on FREE. */
const SOLUTION_TEST = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="solution" title="Solution">
  <qti-test-part identifier="tp" navigation-mode="nonlinear" submission-mode="individual">
    <qti-item-session-control max-attempts="1" show-solution="true"/>
    <qti-assessment-section identifier="s" title="S" visible="true">
      <qti-assessment-item-ref identifier="REQ" href="/assets/api/kennisnet/ITEM001.xml"/>
      <qti-assessment-item-ref identifier="FREE" href="/assets/qti-conformance/Basic/T4-T7/items/text-entry.xml">
        <qti-item-session-control show-solution="false"/>
      </qti-assessment-item-ref>
    </qti-assessment-section>
  </qti-test-part>
</qti-assessment-test>`;

const CHOICE_ITEM = 'Meerkeuzevraag één antwoord';
const TEXT_ENTRY_ITEM = 'T1 - Text Entry Interaction';

const hostOf = (canvasElement: HTMLElement) => within(canvasElement).getByTestId('host');

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

/** The lifecycle state of each item session, read the way a component inside the test reads it. */
const lifecycleOf = (canvasElement: HTMLElement, instance: string) => {
  // query-exception: the context is asked for from inside the test, where a control reads it; the
  // control's host element has no role of its own.
  const consumer = hostOf(canvasElement).querySelector<HTMLElement>('test-end-attempt')!;
  let value: ComputedContext | undefined;
  consumer.dispatchEvent(new ContextEvent(computedContext, consumer, v => (value = v), false));
  return (value?.testParts ?? []).flatMap(itemsInOrder).find(item => item.instance === instance)?.lifecycle;
};

/** The End attempt button, inside its control. */
const endAttemptButton = (canvasElement: HTMLElement) =>
  withinShadow(hostOf(canvasElement)).findByShadowText('End attempt');

const warningsAbout = (warn: ReturnType<typeof spyOn>, text: string) =>
  warn.mock.calls.filter(call => String(call[0]).includes(text));

const mountSolutionTest = async (canvasElement: HTMLElement) => {
  const host = hostOf(canvasElement);
  host.replaceChildren();
  const container = document.createElement('div');
  render(
    html`<qti-test navigate="item">
      <test-navigation>
        <test-container .testXML=${SOLUTION_TEST}></test-container>
        <test-end-attempt>End attempt</test-end-attempt>
      </test-navigation>
    </qti-test>`,
    container
  );
  // query-exception: qti-test is the host element under test; it has no accessible role or name.
  const test = container.querySelector<QtiTest>('qti-test')!;
  const loaded = new Promise(resolve => test.addEventListener('qc-test-rendered', resolve, { once: true }));
  host.append(container);
  await loaded;
  return test;
};

/**
 * A closed item whose `show-solution` is true enters the solution state on request, keeps it when
 * the candidate leaves the item and comes back, and leaves it on request.
 */
export const ShowSolutionEntersAndLeavesTheSolutionState: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const test = await mountSolutionTest(canvasElement);
    const item = await loadedItem(canvasElement, CHOICE_ITEM);

    await step('Candidate answers Tin (Sn) and ends the one attempt: the item is closed', async () => {
      await userEvent.click(within(item).getByText('Tin (Sn)'));
      await userEvent.click(await endAttemptButton(canvasElement));
      await waitFor(() => expect(lifecycleOf(canvasElement, 'REQ')).toBe('closed'));
    });
    await step('showSolution(true) puts the closed item in the solution state', async () => {
      test.showSolution(true);
      await waitFor(() => expect(lifecycleOf(canvasElement, 'REQ')).toBe('solution'));
    });
    await step('Candidate goes to the next item and comes back: the solution state holds', async () => {
      test.navigateTo('item', 'FREE');
      await loadedItem(canvasElement, TEXT_ENTRY_ITEM);
      test.navigateTo('item', 'REQ');
      await loadedItem(canvasElement, CHOICE_ITEM);
      await waitFor(() => expect(lifecycleOf(canvasElement, 'REQ')).toBe('solution'));
    });
    await step('showSolution(false) closes the item again', async () => {
      test.showSolution(false);
      await waitFor(() => expect(lifecycleOf(canvasElement, 'REQ')).toBe('closed'));
    });
    await step('showSolution(true, "REQ") from another item enters it by its identifier', async () => {
      test.navigateTo('item', 'FREE');
      await loadedItem(canvasElement, TEXT_ENTRY_ITEM);
      test.showSolution(true, 'REQ');
      await waitFor(() => expect(lifecycleOf(canvasElement, 'REQ')).toBe('solution'));
    });
  }
};

/**
 * The solution state is refused, with a warning and nothing changed, for an item the candidate is
 * still answering and for a closed item whose `show-solution` is false.
 */
export const ShowSolutionIsRefusedOtherwise: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const test = await mountSolutionTest(canvasElement);
    await loadedItem(canvasElement, CHOICE_ITEM);
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await step('The candidate is still answering: showSolution(true) is refused', async () => {
        await waitFor(() => expect(lifecycleOf(canvasElement, 'REQ')).toBe('interacting'));
        test.showSolution(true);
        expect(warningsAbout(warn, 'showSolution')).toHaveLength(1);
        expect(lifecycleOf(canvasElement, 'REQ')).toBe('interacting');
      });
      await step('FREE (show-solution false) is answered and closed: showSolution(true) is refused', async () => {
        test.navigateTo('item', 'FREE');
        const item = await loadedItem(canvasElement, TEXT_ENTRY_ITEM);
        await userEvent.type(await withinShadow(item).findByShadowRole('textbox'), 'York');
        await userEvent.click(await endAttemptButton(canvasElement));
        await waitFor(() => expect(lifecycleOf(canvasElement, 'FREE')).toBe('closed'));
        test.showSolution(true);
        expect(warningsAbout(warn, 'showSolution')).toHaveLength(2);
        expect(lifecycleOf(canvasElement, 'FREE')).toBe('closed');
      });
      await step('showSolution(false) on an item that is not in the solution state is refused too', async () => {
        test.showSolution(false, 'REQ');
        expect(warningsAbout(warn, 'showSolution')).toHaveLength(3);
        expect(lifecycleOf(canvasElement, 'REQ')).not.toBe('solution');
      });
    } finally {
      warn.mockRestore();
    }
  }
};
