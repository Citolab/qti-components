import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { candidateIn } from '../../conformance-candidate';
import { NONLINEAR_TEST, SECTIONS_TEST } from './time-limits.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { ComputedContext } from '@qti-components/base';
import type { QtiTest, TestTransformDetail } from '@qti-components/test';

/** Changes the test XML as it loads, before it renders. */
type TestTransform = (event: CustomEvent<TestTransformDetail>) => void;

/**
 * What a candidate experiences under `qti-time-limits` (QTI 3 info model §7.40, §2.8.5): `max-time`
 * on a test part, a section or an item-ref ends what it limits; `min-time` is reported, never
 * enforced (decided 2026-12-01); with `allow-late-submission` nothing ends; and an item's time counts
 * only while the candidate is working on it (§2.2.2.2 `duration`).
 *
 * When a `max-time` runs out, the item on screen is scored as it stands and every item under the limit
 * is closed: the answer stays but cannot be changed, and End Attempt is greyed out. The stories run
 * on a clock they move themselves, so a minute passes in an instant. The suite tests are loaded
 * unmodified; each story adds the time limit it is about as the test loads.
 */
const meta: Meta = {
  title: 'QTI behaviour/Time limits',
  tags: ['!autodocs', 'qti-spec'],
  parameters: { testTimeout: 60000 }
};
export default meta;

type Story = StoryObj;

/**
 * The test's clock, moved by the story: `ahead(ms)` lets that much time pass, then waits a little
 * longer than the test's tick (it checks its limits every second).
 */
let now = 0;
const clock = { now: () => now };
const ahead = async (ms: number) => {
  now += ms;
  await new Promise(resolve => setTimeout(resolve, 1_200));
};

/** The `qc-test-time-up` events the page heard. */
let timeUps: { scope: string; identifier: string }[] = [];
const heard = (event: Event) => timeUps.push((event as CustomEvent).detail);

type Level = { at: 'testPart' | 'section' | 'itemRef'; identifier: string };
type Limit = Level & { minTime?: number; maxTime?: number; late?: boolean };

/** Adds `qti-time-limits` to one level of the test as it loads, where the XSD puts it. */
const withLimit =
  (limit: Limit): TestTransform =>
  ({ detail: { transformer } }) =>
    transformer.fn(xml => {
      const tag = { testPart: 'qti-test-part', section: 'qti-assessment-section', itemRef: 'qti-assessment-item-ref' };
      const owner = [...xml.getElementsByTagName(tag[limit.at])].find(
        element => element.getAttribute('identifier') === limit.identifier
      )!;
      const limits = xml.createElementNS(owner.namespaceURI, 'qti-time-limits');
      if (limit.minTime !== undefined) limits.setAttribute('min-time', String(limit.minTime));
      if (limit.maxTime !== undefined) limits.setAttribute('max-time', String(limit.maxTime));
      if (limit.late) limits.setAttribute('allow-late-submission', 'true');
      // After qti-pre-condition, qti-branch-rule and qti-item-session-control; before everything else.
      const before = [...owner.children].find(
        child => !['qti-pre-condition', 'qti-branch-rule', 'qti-item-session-control'].includes(child.localName)
      );
      owner.insertBefore(limits, before ?? null);
    });

const sectionsTest = (limit: Limit) => {
  now = 1_000_000;
  timeUps = [];
  return html`<div @qc-test-time-up=${heard}>
    <qti-test src=${SECTIONS_TEST} navigate="item" .clock=${clock} @qc-test-transform=${withLimit(limit)}>
      <test-navigation>
        <test-container></test-container>
        <test-end-attempt>End attempt</test-end-attempt>
        <test-next>Next</test-next>
      </test-navigation>
    </qti-test>
  </div>`;
};

/** The item `title` is on screen and its End attempt is enabled: the candidate can answer it. */
const expectOpen = async (canvasElement: HTMLElement, title: string) => {
  const candidate = candidateIn(canvasElement);
  await candidate.sees(title);
  await waitFor(() => expect(candidate.button('End attempt')).resolves.toBeEnabled());
};

/** The item `title` is on screen and closed: its End attempt is greyed out. */
const expectClosed = async (canvasElement: HTMLElement, title: string) => {
  const candidate = candidateIn(canvasElement);
  await candidate.sees(title);
  await waitFor(() => expect(candidate.button('End attempt')).resolves.toBeDisabled());
};

/** The navigation's `computedContext`, which a host reads. */
const computed = (canvasElement: HTMLElement) =>
  // query-exception: computedContext is read off the navigation, which has no accessible name
  (canvasElement.querySelector('test-navigation') as unknown as { computedContext: ComputedContext }).computedContext;

export const SectionMaxTime: Story = {
  name: "When a section's time is up, its items close and the next section opens",
  render: () => sectionsTest({ at: 'section', identifier: 'assessmentSection-1', maxTime: 20 }),
  play: async ({ canvasElement, step }) => {
    const candidate = candidateIn(canvasElement);

    await step('Item 1 of Section 1 (max-time 20 s): the candidate answers it', async () => {
      await candidate.sees('T12 - Sections - Item 1');
      await candidate.choose('Choice 1');
    });

    await step("20 seconds later Section 1's time is up: item 1 is scored as it stands and closed", async () => {
      await ahead(20_000);
      expect(timeUps).toEqual([{ scope: 'section', identifier: 'assessmentSection-1' }]);
      await waitFor(() => expect(candidate.button('End attempt')).resolves.toBeDisabled());
    });

    await step('Items 2 to 4 of Section 1 are closed too', async () => {
      for (const item of [2, 3, 4]) {
        await candidate.press('Next');
        await expectClosed(canvasElement, `T12 - Sections - Item ${item}`);
      }
    });

    await step(
      'Item 5, in Section 2 (allow-skipping false), can be answered: the candidate chooses and may end the attempt',
      async () => {
        await candidate.press('Next');
        await candidate.sees('T12 - Sections - Item 5');
        await candidate.choose('Choice 1');
        await expectOpen(canvasElement, 'T12 - Sections - Item 5');
      }
    );
  }
};

export const ItemRefMaxTime: Story = {
  name: "When an item's time is up, only that item closes",
  render: () => sectionsTest({ at: 'itemRef', identifier: 't12-sections-item-1', maxTime: 10 }),
  play: async ({ canvasElement, step }) => {
    const candidate = candidateIn(canvasElement);

    await step('Item 1 (max-time 10 s) is on screen and can be answered', async () => {
      await expectOpen(canvasElement, 'T12 - Sections - Item 1');
    });

    await step('10 seconds later its time is up: item 1 closes', async () => {
      await ahead(10_000);
      expect(timeUps).toEqual([{ scope: 'item', identifier: 't12-sections-item-1' }]);
      await waitFor(() => expect(candidate.button('End attempt')).resolves.toBeDisabled());
    });

    await step('Item 2 has no limit of its own and can be answered', async () => {
      await candidate.press('Next');
      await expectOpen(canvasElement, 'T12 - Sections - Item 2');
    });
  }
};

export const TestPartMaxTime: Story = {
  name: "When a test part's time is up, all its items close",
  render: () => sectionsTest({ at: 'testPart', identifier: 'testPart-1', maxTime: 15 }),
  play: async ({ canvasElement, step }) => {
    const candidate = candidateIn(canvasElement);

    await step('Item 1 is on screen; the test part has max-time 15 s', async () => {
      await expectOpen(canvasElement, 'T12 - Sections - Item 1');
    });

    await step('15 seconds later the part is closed: item 1 and the next item cannot be answered', async () => {
      await ahead(15_000);
      expect(timeUps).toEqual([{ scope: 'testPart', identifier: 'testPart-1' }]);
      await waitFor(() => expect(candidate.button('End attempt')).resolves.toBeDisabled());
      await candidate.press('Next');
      await expectClosed(canvasElement, 'T12 - Sections - Item 2');
    });
  }
};

export const AllowLateSubmission: Story = {
  name: 'With allow-late-submission, nothing closes: the response is late',
  render: () => sectionsTest({ at: 'section', identifier: 'assessmentSection-1', maxTime: 10, late: true }),
  play: async ({ canvasElement, step }) => {
    const candidate = candidateIn(canvasElement);

    await step("Section 1's 10 seconds pass", async () => {
      await candidate.sees('T12 - Sections - Item 1');
      await ahead(11_000);
    });

    await step('The candidate can still answer item 1 and end the attempt', async () => {
      expect(timeUps).toEqual([]);
      await candidate.choose('Choice 1');
      await expectOpen(canvasElement, 'T12 - Sections - Item 1');
      await candidate.press('End attempt');
    });

    await step('The section is reported expired and late, for the host to decide', async () => {
      const section = computed(canvasElement).testParts[0].sections[0];
      expect(section.time).toMatchObject({ expired: true, timeUp: false, late: true });
    });
  }
};

export const MinTimeIsReported: Story = {
  name: 'min-time in a linear part is reported, not enforced',
  render: () => sectionsTest({ at: 'section', identifier: 'assessmentSection-1', minTime: 30 }),
  play: async ({ canvasElement, step }) => {
    const candidate = candidateIn(canvasElement);
    const sectionTime = () => computed(canvasElement).testParts[0].sections[0].time;

    await step('Before 30 seconds in Section 1, min-time is not met', async () => {
      await candidate.sees('T12 - Sections - Item 1');
      await ahead(10_000);
      expect(sectionTime()).toMatchObject({ minTime: 30, minTimeMet: false });
    });

    await step('The candidate may still go on: nothing is refused', async () => {
      await candidate.press('Next');
      await candidate.sees('T12 - Sections - Item 2');
    });

    await step('After 30 seconds in Section 1, min-time is met', async () => {
      await ahead(20_000);
      expect(sectionTime()).toMatchObject({ minTimeMet: true });
    });
  }
};

export const DurationExcludesSuspendedTime: Story = {
  name: "An item's time counts only while the candidate works on it",
  render: () => {
    now = 1_000_000;
    timeUps = [];
    // Time is kept only in a test with a time limit: the test gets 10 minutes.
    const tenMinutes: TestTransform = ({ detail: { transformer } }) =>
      transformer.fn(xml => {
        const test = xml.documentElement;
        const limits = xml.createElementNS(test.namespaceURI, 'qti-time-limits');
        limits.setAttribute('max-time', '600');
        test.insertBefore(limits, test.querySelector('qti-test-part'));
      });
    return html`<qti-test src=${NONLINEAR_TEST} navigate="item" .clock=${clock} @qc-test-transform=${tenMinutes}>
      <test-navigation>
        <test-container></test-container>
        <test-prev>Previous</test-prev>
        <test-next>Next</test-next>
      </test-navigation>
    </qti-test>`;
  },
  play: async ({ canvasElement, step }) => {
    const candidate = candidateIn(canvasElement);
    const screen = within(canvasElement);
    const qtiTest = canvasElement.querySelector<QtiTest>('qti-test')!;
    const spent = (itemRef: string) => qtiTest.state.session.timing?.items[itemRef]?.spent;
    /** The item is on screen: its text is shown, and it is the item-ref the test is on. */
    const onScreen = async (itemRef: string, text: string | RegExp) => {
      await screen.findByShadowText(text, {}, { timeout: 15000 });
      await waitFor(() => expect(candidate.itemRef()).toBe(itemRef));
    };

    await step('The candidate works on item 1 for 5 seconds', async () => {
      await onScreen('t1-test-entry-item1', 'T1 - Test Entry - Item 1');
      await ahead(5_000);
    });

    await step('Then on item 2 for 3 seconds; item 1 is suspended meanwhile', async () => {
      await candidate.press('Next');
      await onScreen('t1-test-entry-item2', /^Select 0 to N SimpleChoices/);
      await ahead(3_000);
    });

    await step('Back on item 1 for 2 seconds', async () => {
      await candidate.press('Previous');
      await onScreen('t1-test-entry-item1', 'T1 - Test Entry - Item 1');
      await ahead(2_000);
    });

    await step("Item 1's time is 7 seconds, item 2's 3: the time each was suspended does not count", async () => {
      expect(spent('t1-test-entry-item1')).toBe(7_000);
      expect(spent('t1-test-entry-item2')).toBe(3_000);
      expect(qtiTest.state.session.timing?.test.spent).toBe(10_000);
    });
  }
};
