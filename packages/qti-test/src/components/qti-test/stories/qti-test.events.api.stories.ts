import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';

/**
 * The events a host listens to on `<qti-test>` (`plans/host-api.md` → `<qti-test>` events you
 * listen to): one listener on the test hears them all. What leads up to each event (a linear
 * route, a branch rule, a time limit) has its own stories; these pin the event and its `detail`.
 */
const meta: Meta = {
  title: 'API Reference/Test events',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

const BASIC_TEST = '/assets/test-entry/assessment.xml';
const EXIT_TEST = '/assets/qti-test-package/assessment-linear-exit-test.xml';
const LINEAR_TEST = '/assets/qti-test-package/assessment-linear-precondition.xml';
const SIMULTANEOUS_TEST = '/assets/qti-test-package/assessment-simultaneous.xml';

const ITEM_1 = 'T1 - Test Entry - Item 1';
const ITEM_2 = 'T1 - Choice Interaction - Multiple Cardinality';

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

/** Every event of these names the test sends, in the order sent. */
const listen = (test: QtiTest, ...names: string[]) => {
  const heard = fn<(event: CustomEvent) => void>();
  for (const name of names) test.addEventListener(name, heard as unknown as EventListener);
  return {
    heard,
    named: (name: string) => heard.mock.calls.map(([event]) => event).filter(event => event.type === name)
  };
};

/**
 * A test made before it is in the page, so the listeners hear its first navigation too. `limits`
 * adds a test-wide `qti-time-limits max-time` in seconds.
 */
const placeTest = (
  canvasElement: HTMLElement,
  url: string,
  events: string[],
  limits?: number,
  withoutItems = false
) => {
  const test = document.createElement('qti-test') as QtiTest;
  test.setAttribute('navigate', 'item');
  if (limits || withoutItems) {
    test.postLoadTestTransformCallback = (async transformer =>
      transformer.fn(xml => {
        const assessmentTest = xml.documentElement;
        // A part with no item-ref: nothing is opened, so a hand-in opens no item.
        if (withoutItems) xml.querySelectorAll('qti-assessment-item-ref').forEach(itemRef => itemRef.remove());
        if (limits) {
          const timeLimits = xml.createElementNS(assessmentTest.namespaceURI, 'qti-time-limits');
          timeLimits.setAttribute('max-time', String(limits));
          assessmentTest.insertBefore(timeLimits, assessmentTest.querySelector('qti-test-part'));
        }
      })) as QtiTest['postLoadTestTransformCallback'];
  }
  test.innerHTML = `
    <test-navigation>
      <test-container test-url="${url}"></test-container>
      <test-end-attempt>End attempt</test-end-attempt>
      <test-next>Next</test-next>
    </test-navigation>`;
  const listened = listen(test, ...events);
  canvasElement.append(test);
  return { test, ...listened };
};

/**
 * A navigation is announced when it starts (`qc-test-navigation-started`, for a spinner) and when
 * its items are on screen (`qc-test-navigated`); each item that renders sends `qc-item-rendered`
 * with the item itself, for a host to decorate.
 */
export const NavigationIsAnnouncedFromStartToRendered: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const { test, heard, named } = placeTest(canvasElement, BASIC_TEST, [
      'qc-test-navigation-started',
      'qc-test-navigated',
      'qc-item-rendered'
    ]);
    await loadedItem(canvasElement, ITEM_1);

    await step('The host goes to the second item: started, then rendered, then navigated', async () => {
      heard.mockClear();
      test.navigateTo('item', 't1-test-entry-item2');
      const item = await loadedItem(canvasElement, ITEM_2);
      await waitFor(() => expect(named('qc-test-navigated')).toHaveLength(1));

      expect(named('qc-test-navigation-started')[0].detail).toEqual({ type: 'item', id: 't1-test-entry-item2' });
      expect(named('qc-test-navigated')[0].detail).toEqual({ type: 'item', id: 't1-test-entry-item2' });
      expect(named('qc-item-rendered')[0].detail).toBe(item);
      expect(heard.mock.calls.map(([event]) => event.type)).toEqual([
        'qc-test-navigation-started',
        'qc-item-rendered',
        'qc-test-navigated'
      ]);
    });
  }
};

/**
 * A navigation that may not go through sends `qc-test-navigation-failed`, and the item on screen
 * stays: in a linear part the candidate cannot jump past the next item.
 */
export const RefusedNavigationFailsAndTheItemStays: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const { test, named } = placeTest(canvasElement, LINEAR_TEST, ['qc-test-navigation-failed', 'qc-test-navigated']);
    await loadedItem(canvasElement, 'Unattended Luggage');
    const navigatedBefore = named('qc-test-navigated').length;

    await step('The host asks for the third item from the first: the navigation fails', async () => {
      test.navigateTo('item', 'ITM-extended_text');
      await waitFor(() => expect(named('qc-test-navigation-failed')).toHaveLength(1));
      expect(named('qc-test-navigation-failed')[0].detail).toMatchObject({
        itemId: 'ITM-extended_text',
        message: expect.stringContaining('linear')
      });
    });
    await step('The first item is still on screen', async () => {
      expect(await loadedItem(canvasElement, 'Unattended Luggage')).toBeTruthy();
      expect(named('qc-test-navigated')).toHaveLength(navigatedBefore);
    });
  }
};

/**
 * In a linear test, a branch rule that exits the test passes over the items after it
 * (`qc-test-items-skipped`) and the test has no next item (`qc-test-end-reached`): where a host
 * shows its result screen.
 */
export const ExitingTheTestSkipsTheRestAndReachesTheEnd: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const { named } = placeTest(canvasElement, EXIT_TEST, ['qc-test-items-skipped', 'qc-test-end-reached']);
    const canvas = within(canvasElement);
    const item = await loadedItem(canvasElement, 'Unattended Luggage');

    await step('The candidate answers right and ends the attempt (the branch rule exits on a score of 1)', async () => {
      await userEvent.click(within(item).getByText('You must stay with your luggage at all times.'));
      await userEvent.click(canvas.getByShadowText('End attempt'));
      await waitFor(() => expect(canvas.getByShadowText('Next')).toBeEnabled());
    });
    await step('Next: the text entry item is skipped and the end is reached', async () => {
      await userEvent.click(canvas.getByShadowText('Next'));
      await waitFor(() => expect(named('qc-test-end-reached')).toHaveLength(1));
      expect(named('qc-test-end-reached')[0].detail).toEqual({});
      await waitFor(() => expect(named('qc-test-items-skipped')).toHaveLength(1));
      expect(named('qc-test-items-skipped')[0].detail).toEqual({ ids: ['ITM-text_entry'] });
    });
  }
};

/** The test's `max-time` runs out: `qc-test-time-up` names the level whose time is up, once. */
export const TimeUpNamesTheLimitThatRanOut: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const { test, named } = placeTest(canvasElement, BASIC_TEST, ['qc-test-time-up'], 30);
    await loadedItem(canvasElement, ITEM_1);

    await step('Within the 30 seconds nothing is sent', async () => {
      expect(named('qc-test-time-up')).toHaveLength(0);
    });
    await step('A minute later the test-wide limit is up, and is announced once', async () => {
      const ahead = Date.now() + 60_000 - performance.now();
      test.clock = { now: () => ahead + performance.now() };
      await waitFor(() => expect(named('qc-test-time-up')).toHaveLength(1), { timeout: 5000 });
      expect(named('qc-test-time-up')[0].detail).toEqual({ scope: 'test', identifier: 't1-test-entry' });
      await new Promise(resolve => setTimeout(resolve, 1500));
      expect(named('qc-test-time-up')).toHaveLength(1);
    });
  }
};

/**
 * `submit()` in a part with simultaneous submission: the part is submitted first
 * (`qc-test-part-submitted`, with the items the candidate opened), then the test
 * (`qc-test-submitted`), whose outcomes are final.
 */
export const SubmitAnnouncesThePartThenTheTest: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const { test, heard, named } = placeTest(canvasElement, SIMULTANEOUS_TEST, [
      'qc-test-part-submitted',
      'qc-test-submitted'
    ]);
    await loadedItem(canvasElement, 'Unattended Luggage');

    await step('The host submits: the part, with the one item opened, then the test', async () => {
      expect(test.submit()).toBe(true);
      expect(named('qc-test-part-submitted')[0].detail).toEqual({ testPart: 'test-part-1', items: ['ITM-choice'] });
      expect(named('qc-test-submitted')[0].detail).toEqual({});
      expect(heard.mock.calls.map(([event]) => event.type)).toEqual(['qc-test-part-submitted', 'qc-test-submitted']);
    });
  }
};

/**
 * A part handed in before any item was opened is still submitted: `qc-test-part-submitted` carries
 * `items: []`, the test state records the part as submitted, and a second `submit()` sends no
 * second part event (`plans/qti-decisions.md`, decided 2026-12-11; issue #558).
 */
export const HandInWithNoItemOpenedSubmitsThePart: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    const { test, named } = placeTest(
      canvasElement,
      SIMULTANEOUS_TEST,
      ['qc-test-part-submitted', 'qc-test-submitted'],
      undefined,
      true
    );

    await step('The candidate hands in the part before any item was opened', async () => {
      await waitFor(() => expect(test.submit()).toBe(true));
      expect(named('qc-test-part-submitted')[0].detail).toEqual({ testPart: 'test-part-1', items: [] });
    });

    await step('The state records that the part was handed in', async () => {
      expect(test.state.session.submittedParts).toEqual(['test-part-1']);
    });

    await step('A second hand-in of the same part sends no second part event', async () => {
      test.submit();
      expect(named('qc-test-part-submitted')).toHaveLength(1);
    });
  }
};
