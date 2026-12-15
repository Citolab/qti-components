import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { candidateIn } from '../../conformance-candidate';
import { S5_TEST } from './s5-rubric-block-in-sections.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The delivery criteria of the suite's "S5 - Rubric Block in Sections" sample (Advanced profile), on its
 * own test, unmodified: one linear, individual test part of three sections, each with one item and a
 * candidate rubric block ("Rubric Block for **Section N**", `use="instructions"`). Each story takes the
 * candidate through the test and checks, on every item, which section's rubric block is on screen.
 */
const meta: Meta = {
  title: 'Testing/Conformance/advanced/S5 Rubric Block in Sections',
  parameters: { controls: { disable: true }, testTimeout: 60000 },
  render: () => html`
    <qti-test src=${S5_TEST} navigate="item">
      <test-navigation>
        <test-container></test-container>
        <test-next>Next</test-next>
      </test-navigation>
    </qti-test>
  `
};
export default meta;

/** The paragraph of section `n`'s rubric block; its text is split by the `<strong>`, so it is matched whole. */
const rubricText = (n: number) => (_: string, element: Element | null) =>
  element?.tagName === 'P' && element.textContent?.replace(/\s+/g, ' ').trim() === `Rubric Block for Section ${n}`;

/** The rubric blocks of sections 1 to 3 that the candidate can see now. */
const visibleRubrics = (canvasElement: HTMLElement) =>
  [1, 2, 3].filter(n =>
    within(canvasElement)
      .queryAllByShadowText(rubricText(n))
      .some(p => p.checkVisibility())
  );

/**
 * Takes the candidate to item `n`, then checks that the rubric block of its section, and only that one,
 * is on screen with it.
 */
const rubricBlockShowsWithItem = async (
  canvasElement: HTMLElement,
  step: (label: string, play: () => Promise<void>) => Promise<void> | void,
  n: number
) => {
  const candidate = candidateIn(canvasElement);
  for (let before = 1; before < n; before++) {
    await candidate.sees(`S5 - Rubric Block in Sections - Item ${before}`);
    await candidate.press('Next');
  }
  await step(`Question ${n} is on screen, with "Rubric Block for Section ${n}" and no other rubric block`, async () => {
    await candidate.sees(`S5 - Rubric Block in Sections - Item ${n}`);
    await expect(candidate.section()).toBe(`assessmentSection-${n}`);
    await waitFor(() => expect(visibleRubrics(canvasElement)).toEqual([n]), { timeout: 15000 });
  });
};

const description = (n: number) => ({
  docs: {
    description: {
      story: `from assessment.xml, the first rubric block with content "Rubric Block for **Section ${n}**" is displayed in the context to a candidate in relation to the questions within the section (Question ${n}). The rubric block content may be presented prior to the question(s), or on the same screen as the question(s) within the section.`
    }
  }
});

export const S5_L2_D1: Story = {
  name: 'S5-L2-D1',
  parameters: description(1),
  play: ({ canvasElement, step }) => rubricBlockShowsWithItem(canvasElement, step, 1)
};

export const S5_L2_D2: Story = {
  name: 'S5-L2-D2',
  parameters: description(2),
  play: ({ canvasElement, step }) => rubricBlockShowsWithItem(canvasElement, step, 2)
};

export const S5_L2_D3: Story = {
  name: 'S5-L2-D3',
  // a11y-todo: phase B1 (roadmap 6, naming rule Q-35) the text entry's input has no accessible name (axe "label")
  tags: ['a11y-todo'],
  parameters: description(3),
  play: ({ canvasElement, step }) => rubricBlockShowsWithItem(canvasElement, step, 3)
};
