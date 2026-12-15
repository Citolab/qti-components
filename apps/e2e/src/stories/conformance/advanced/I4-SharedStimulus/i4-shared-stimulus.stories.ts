import { html } from 'lit';
import { expect, waitFor, within as withinLight } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { candidateIn } from '../../conformance-candidate';
import { I4_TEST } from './i4-shared-stimulus.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The delivery criteria of the suite's "I4 Shared Stimulus" sample (Advanced profile), on its own test,
 * unmodified: a linear part of three items that refer to one passage, "An Unbelievable Night"
 * (`qti-assessment-stimulus-ref` `Stimulus1`). Item 2 names the place for it, a `data-stimulus-idref` slot
 * in the left column of its two-column layout; items 1 and 3 name none.
 *
 * Where a text goes when the item names no place is the delivery platform's choice (impl §3.7.7; Q-67 in
 * `plans/qti-decisions.md`). The story is that platform: it puts a reading-text column of its own in the
 * test, a `data-stimulus-idref="Stimulus1"` element above the item, which the test fills when the item on
 * screen has no slot.
 */
const meta: Meta = {
  title: 'Testing/Conformance/advanced/I4 Shared Stimulus',
  parameters: { controls: { disable: true }, testTimeout: 60000 },
  render: () => html`
    <qti-test src=${I4_TEST} navigate="item">
      <test-navigation>
        <aside aria-label="Reading text"><div data-stimulus-idref="Stimulus1"></div></aside>
        <test-container></test-container>
        <test-next>Next</test-next>
      </test-navigation>
    </qti-test>
  `
};
export default meta;

const QUESTIONS = [
  'Why did Anina call the flamingos?',
  'Where did the crocodile come from?',
  'Why do you think the crocodile stopped eating?'
] as const;

const PASSAGE = 'An Unbelievable Night';

/** The candidate's view of the test: the question on screen, the passage, and the host's reading-text column. */
const candidate = (canvasElement: HTMLElement) => {
  const screen = within(canvasElement);
  const column = withinLight(canvasElement).getByRole('complementary', { name: 'Reading text' });
  // query-exception: the item area is the test-container, which has no role or name of its own.
  const itemArea = () => canvasElement.querySelector<HTMLElement>('test-container')!;
  return {
    ...candidateIn(canvasElement),
    column,
    itemArea,
    /** Waits until question `n` (1-based) is on screen and visible. */
    seesQuestion: async (n: number) =>
      waitFor(
        async () => {
          // Item 2's catalog (`qti-catalog-info`, not supported yet) repeats the question text, which shows below
          // the item until #592 is fixed; the question is the copy in the item body.
          const copies = await screen.findAllByShadowText(QUESTIONS[n - 1]);
          const inBody = copies.filter(copy => copy.closest('qti-item-body') && copy.checkVisibility());
          expect(inBody).toHaveLength(1);
          return inBody[0];
        },
        { timeout: 15000 }
      ),
    /** Every heading of the passage now on the page, wherever it is placed. */
    passages: () => screen.queryAllByShadowRole('heading', { name: PASSAGE }),
    /** Waits until the passage heading is on screen and visible, and returns it. */
    seesPassage: async () =>
      waitFor(
        () => {
          const visible = screen.queryAllByShadowRole('heading', { name: PASSAGE }).filter(h => h.checkVisibility());
          expect(visible).toHaveLength(1);
          return visible[0];
        },
        { timeout: 15000 }
      )
  };
};

const description = (story: string) => ({ docs: { description: { story } } });

export const I4_L2_D1: Story = {
  name: 'I4-L2-D1',
  // a11y-todo: https://github.com/1EdTech/qti-conformance/issues/209 the passage's xml:lang="eng" is not a BCP 47 tag ("en"; axe "valid-lang")
  tags: ['a11y-todo'],
  parameters: description(
    'The passage unbelievableNight.xml (stimulus) is presented and available to candidates while responding to any of the 3 questions associated with the stimulus.'
  ),
  play: async ({ canvasElement, step }) => {
    const c = candidate(canvasElement);
    for (const n of [1, 2, 3]) {
      await step(`Question ${n} is on screen, and so is the passage "${PASSAGE}"`, async () => {
        await c.seesQuestion(n);
        const heading = await c.seesPassage();
        await expect(heading).toBeVisible();
        await expect(
          await within(heading.closest('qti-assessment-stimulus')!).findByText('by Franz Hohler')
        ).toBeVisible();
      });
      if (n < 3) await c.press('Next');
    }
  }
};

export const I4_L2_D2: Story = {
  name: 'I4-L2-D2',
  // a11y-todo: https://github.com/1EdTech/qti-conformance/issues/209 the passage's xml:lang="eng" is not a BCP 47 tag ("en"; axe "valid-lang")
  tags: ['a11y-todo'],
  parameters: description(
    'For Item 1 and Item 3, in the absence of a data-stimulus-idref in the qti-item-body, delivery platforms may insert the shared stimulus in platform-default location(s).'
  ),
  play: async ({ canvasElement, step }) => {
    const c = candidate(canvasElement);
    await step('Question 1 names no place for the passage: it is in the reading-text column', async () => {
      await c.seesQuestion(1);
      const heading = await c.seesPassage();
      await expect(c.column).toContainElement(heading);
      await expect(c.itemArea().shadowRoot!.contains(heading)).toBe(false);
    });
    await c.press('Next');
    await c.seesQuestion(2);
    await c.press('Next');
    await step('Question 3 names no place either: the passage is in the reading-text column again', async () => {
      await c.seesQuestion(3);
      const heading = await c.seesPassage();
      await expect(c.column).toContainElement(heading);
      await expect(c.itemArea().shadowRoot!.contains(heading)).toBe(false);
    });
  }
};

export const I4_L2_D101: Story = {
  name: 'I4-L2-D101',
  // a11y-todo: https://github.com/1EdTech/qti-conformance/issues/209 the passage's xml:lang="eng" is not a BCP 47 tag ("en"; axe "valid-lang")
  tags: ['a11y-todo'],
  parameters: description(
    'For Item 2, the presence of a data-stimulus-idref in the qti-item-body requires delivery platforms to insert the shared stimulus at that exact location in the qti-item-body.  Consequently, the shared stimulus must be presented in the left column of the two-column layout, while the stem is presented in the right column of the two-column layout.'
  ),
  play: async ({ canvasElement, step }) => {
    const c = candidate(canvasElement);
    await c.seesQuestion(1);
    await c.press('Next');
    const question = await c.seesQuestion(2);
    const heading = await c.seesPassage();

    await step('The passage is in the place item 2 names for it, and nowhere else', async () => {
      // query-exception: the place is an empty div with only `data-stimulus-idref`; no role or text names it.
      const slot = c.itemArea().shadowRoot!.querySelector('qti-assessment-item [data-stimulus-idref="Stimulus1"]')!;
      await expect(slot).toContainElement(heading);
      await expect(c.passages()).toHaveLength(1);
      await expect(c.column).not.toContainElement(heading);
    });

    await step('The passage is in the left column and the question in the right column', async () => {
      // Measured by what it draws: the stimulus element itself may have no box of its own.
      const drawn = document.createRange();
      drawn.selectNodeContents(heading.closest('qti-assessment-stimulus')!);
      const passage = drawn.getBoundingClientRect();
      await expect(passage.height).toBeGreaterThan(0);
      // The prompt element draws no box of its own; its text does.
      const range = document.createRange();
      range.selectNodeContents(question);
      const stem = range.getBoundingClientRect();
      await expect(stem.width).toBeGreaterThan(0);
      await expect(passage.right).toBeLessThanOrEqual(stem.left);
      await expect(passage.top).toBeLessThan(stem.bottom);
      await expect(stem.top).toBeLessThan(passage.bottom);
    });
  }
};
