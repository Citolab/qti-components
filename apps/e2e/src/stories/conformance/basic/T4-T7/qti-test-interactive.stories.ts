import { html, render } from 'lit';
import { expect, userEvent, waitFor, within as withinLight } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { TEST_STRUCTURES_TEST } from './test-structures.fixtures';

import type { ComputedContext } from '@qti-components/base';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiTest } from '@qti-components/test';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * "T4 and T7 - Test Structures": the suite's test "T1 - test entry", one test with one part
 * (`navigation-mode="linear"`, `submission-mode="individual"`) and one visible section of four
 * items. In a linear part the candidate takes the items in order: Previous stays disabled, a jump
 * ahead is refused, and Next ends the item's attempt (QTI 3 info model §2.8.2).
 */
const meta: Meta = {
  title: 'Testing/Conformance/basic/T4 and T7 - Test Structures',
  tags: ['!autodocs']
};
export default meta;

const ITEMS = ['t1-test-entry-item1', 't1-test-entry-item2', 't1-test-entry-item3', 't1-test-entry-item4'];
const HAIKU = 'Gentle rain descends';

const structuresTest = () => html`
  <qti-test navigate="item">
    <test-navigation>
      <test-container test-url=${TEST_STRUCTURES_TEST}></test-container>
      <test-prev>Previous</test-prev>
      <test-next>Next</test-next>
      <test-item-link item-id="t1-test-entry-item3">Question 3</test-item-link>
    </test-navigation>
  </qti-test>
`;

/** What the candidate can do and see, and the variables the test holds for each item. */
const candidate = async (canvasElement: HTMLElement) => {
  const screen = within(canvasElement);
  const previous = await screen.findByShadowText('Previous');
  const next = await screen.findByShadowText('Next');
  // query-exception: the host element, whose public `state` the story reads.
  const test = canvasElement.querySelector<QtiTest>('qti-test')!;
  let item: QtiAssessmentItem;

  /** A variable of an item as the saved state holds it. */
  const variableOf = (itemRef: string, identifier: string) =>
    test.state.test.items.find(i => i.identifier === itemRef)?.variables.find(v => v.identifier === identifier)?.value;

  /** Waits until the item is on screen. */
  const on = async (itemRef: string) => {
    item = await waitFor(
      () => {
        // query-exception: the item-ref names which question is on screen.
        const shown = canvasElement
          .querySelector('test-container')
          ?.shadowRoot?.querySelector<
            HTMLElement & { assessmentItem?: QtiAssessmentItem }
          >(`qti-assessment-item-ref[identifier="${itemRef}"]`)?.assessmentItem;
        if (!shown?.itemContext || test.state.session.navItemRefId !== itemRef) {
          throw new Error(`${itemRef} is not on screen yet`);
        }
        return shown;
      },
      { timeout: 15000 }
    );
    await item.updateComplete;
  };

  return {
    test,
    previous,
    on,
    variableOf,
    /** The navigation's `computedContext`, which a host reads. */
    computed: () =>
      // query-exception: computedContext is read off the navigation, which has no accessible name
      (canvasElement.querySelector('test-navigation') as unknown as { computedContext: ComputedContext })
        .computedContext,
    goTo: async (text: string) => userEvent.click(await screen.findByShadowText(text)),
    choose: async (text: string) => {
      await userEvent.click(withinLight(item).getByText(text));
      await item.updateComplete;
    },
    type: async (text: string) => {
      await userEvent.type(await within(item).findByShadowRole('textbox'), text);
      await userEvent.tab();
      await item.updateComplete;
    },
    textbox: async () => (await within(item).findByShadowRole('textbox')) as HTMLInputElement | HTMLTextAreaElement,
    moveOn: async () => {
      await waitFor(() => expect(next).toBeEnabled());
      await userEvent.click(next);
    }
  };
};

export const T4L1D1: Story = {
  name: 'T4-L1-D1',
  render: structuresTest,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);

    await step('The test opens with its identifier, title and one part, on the first item', async () => {
      await c.on(ITEMS[0]);
      expect(c.computed().identifier).toBe('t1-test-entry');
      expect(c.computed().title).toBe('T1 - test entry');
      expect(c.computed().testParts.map(p => p.identifier)).toEqual(['testPart-1']);
    });
  }
};

export const T4L1D2: Story = {
  name: 'T4-L1-D2',
  render: structuresTest,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    let refused = 0;
    c.test.addEventListener('qc-test-navigation-failed', () => refused++);

    await step('The part is linear, with individual submission', async () => {
      await c.on(ITEMS[0]);
      expect(c.computed().testParts[0]).toMatchObject({ navigationMode: 'linear', submissionMode: 'individual' });
    });

    await step('Item 1: Previous is disabled, and a jump to question 3 is refused', async () => {
      await c.on(ITEMS[0]);
      expect(c.previous).toBeDisabled();
      await c.goTo('Question 3');
      await waitFor(() => expect(refused).toBe(1));
      expect(c.test.state.session.navItemRefId).toBe(ITEMS[0]);
    });

    await step('Candidate chooses "Correct" and presses Next: the attempt ends with score 1', async () => {
      await c.choose('Correct');
      await c.moveOn();
      await c.on(ITEMS[1]);
      expect(c.variableOf(ITEMS[0], 'numAttempts')).toBe('1');
      expect(Number(c.variableOf(ITEMS[0], 'SCORE'))).toBe(1);
    });

    await step('The other items come in order, and Previous stays disabled', async () => {
      for (const itemRef of ITEMS.slice(1)) {
        await c.on(itemRef);
        expect(c.previous).toBeDisabled();
        if (itemRef !== ITEMS.at(-1)) await c.moveOn();
      }
    });
  }
};

export const T7L1D1: Story = {
  name: 'T7-L1-D1',
  render: structuresTest,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);

    await step('The one section is visible, active, and holds the four items in order', async () => {
      await c.on(ITEMS[0]);
      const [section] = c.computed().testParts[0].sections;
      expect(c.computed().testParts[0].sections).toHaveLength(1);
      expect(section).toMatchObject({
        identifier: 'assessmentSection-1',
        title: 'Section 1',
        visible: true,
        active: true
      });
      expect(section.content.map(i => i.identifier)).toEqual(ITEMS);
    });
  }
};

export const T7L1D2: Story = {
  name: 'T7-L1-D2',
  render: structuresTest,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);

    await step('Item 1, a choice with single cardinality: candidate chooses "Correct"', async () => {
      await c.on(ITEMS[0]);
      await c.choose('Correct');
      await c.moveOn();
    });

    await step('Item 2, a choice with multiple cardinality: candidate chooses A and B', async () => {
      await c.on(ITEMS[1]);
      await c.choose('choice_a');
      await c.choose('choice_b');
      await c.moveOn();
    });

    await step('Item 3, a text entry: candidate types "jumps"', async () => {
      await c.on(ITEMS[2]);
      await c.type('jumps');
      await c.moveOn();
    });

    await step('Item 4, an extended text: candidate types a line of a haiku', async () => {
      await c.on(ITEMS[3]);
      await c.type(HAIKU);
    });

    await step('Each response is held as given', async () => {
      await waitFor(() => expect(c.variableOf(ITEMS[3], 'RESPONSE')).toBe(HAIKU));
      expect(c.variableOf(ITEMS[0], 'RESPONSE')).toBe('correct');
      expect(c.variableOf(ITEMS[1], 'RESPONSE')).toEqual(['choice_a', 'choice_b']);
      expect(c.variableOf(ITEMS[2], 'RESPONSE')).toBe('jumps');
    });
  }
};

export const T14L1D1: Story = {
  name: 'T14-L1-D1',
  render: structuresTest,
  play: async ({ canvasElement, step }) => {
    const first = await candidate(canvasElement);

    await step('Candidate answers items 1 to 3, and types in item 4 without moving on', async () => {
      await first.on(ITEMS[0]);
      await first.choose('Correct');
      await first.moveOn();
      await first.on(ITEMS[1]);
      await first.choose('choice_a');
      await first.choose('choice_c');
      await first.moveOn();
      await first.on(ITEMS[2]);
      await first.type('jumps');
      await first.moveOn();
      await first.on(ITEMS[3]);
      await first.type(HAIKU);
      await waitFor(() => expect(first.variableOf(ITEMS[3], 'RESPONSE')).toBe(HAIKU));
    });

    const saved = JSON.parse(JSON.stringify(first.test.state));

    await step('Close the browser and open the test again with the saved state', async () => {
      canvasElement.replaceChildren();
      const page = document.createElement('div');
      canvasElement.append(page);
      render(structuresTest(), page);
      // query-exception: the host assigns the saved state on the host element.
      canvasElement.querySelector<QtiTest>('qti-test')!.state = saved;
    });

    const second = await candidate(canvasElement);

    await step('The candidate is back on item 4, with the text typed there', async () => {
      await second.on(ITEMS[3]);
      await waitFor(async () => expect((await second.textbox()).value).toBe(HAIKU));
    });

    await step('Every response is restored', async () => {
      expect(second.variableOf(ITEMS[0], 'RESPONSE')).toBe('correct');
      expect(second.variableOf(ITEMS[1], 'RESPONSE')).toEqual(['choice_a', 'choice_c']);
      expect(second.variableOf(ITEMS[2], 'RESPONSE')).toBe('jumps');
      expect(second.variableOf(ITEMS[3], 'RESPONSE')).toBe(HAIKU);
    });
  }
};
