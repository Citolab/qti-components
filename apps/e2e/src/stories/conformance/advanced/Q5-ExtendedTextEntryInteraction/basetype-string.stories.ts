import { expect, userEvent, waitFor, within as withinLight } from 'storybook/test';
import { html } from 'lit';
import { within } from 'shadow-dom-testing-library';

import { getItemByUri } from '@qti-components/loader';

import { Q5_ADVANCED } from '../../basic/Q5-ExtendedTextEntryInteraction/q5.fixtures';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiExtendedTextInteraction } from '@qti-components/interactions';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The DELIVER criteria of the suite's "Q5 - Extended Text Entry Interaction/baseType-string"
 * (Advanced profile), run against the suite's own items, unmodified: `extended-text-sv-3.xml` (ten
 * interactions: heights, formats, counters) and `extended-text-sv-4.xml` (pattern mask, placeholder).
 */
const meta: Meta<QtiAssessmentItem> = {
  title: 'Testing/Conformance/advanced/Q5 - Extended Text Interaction/baseType-string',
  parameters: { controls: { disable: true } }
};
export default meta;

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const loadItem = (file: string) => async () => ({ xml: await getItemByUri(`${Q5_ADVANCED}${file}`) });

/** The item, and a Submit button that ends the attempt. */
const render: Story['render'] = (_, { loaded: { xml } }) => html`
  <div>${xml}</div>
  <button
    @click=${(e: Event) =>
      (e.target as HTMLElement)
        .parentElement!.querySelector<QtiAssessmentItem>('qti-assessment-item')!
        .processResponse()}
  >
    Submit
  </button>
`;

/** One extended text interaction of the item, by its response identifier, and its text area. */
const candidate = async (canvasElement: HTMLElement, responseIdentifier = 'RESPONSE') => {
  // query-exception: the item element, whose public variables the story reads.
  const item = canvasElement.querySelector<QtiAssessmentItem>('qti-assessment-item')!;
  // query-exception: the item has several interactions; the response identifier names the one under test.
  const interaction = item.querySelector<QtiExtendedTextInteraction>(
    `qti-extended-text-interaction[response-identifier="${responseIdentifier}"]`
  )!;
  await interaction.updateComplete;
  const textarea = await within(interaction).findByShadowRole<HTMLTextAreaElement>('textbox');
  return {
    interaction,
    textarea,
    type: (text: string) => userEvent.type(textarea, text),
    /** Selects what the candidate typed and types over it. */
    retype: (text: string) =>
      userEvent.type(textarea, text, { initialSelectionStart: 0, initialSelectionEnd: textarea.value.length }),
    submit: () => userEvent.click(withinLight(canvasElement).getByRole('button', { name: 'Submit' })),
    response: () => item.variables.find(v => v.identifier === responseIdentifier)?.value
  };
};

const TEXT = 'My town is small. The nicest part is the lake.';

const sv3 = { render, loaders: [loadItem('extended-text-sv-3.xml')] };

/** Play for one plain `qti-height-lines-N` interaction of sv-3. */
const heightLines =
  (responseIdentifier: string, lines: number): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, responseIdentifier);
    await step(`${responseIdentifier}: the text area is ${lines} lines high, for plain text`, async () => {
      expect(c.interaction.classList.contains(`qti-height-lines-${lines}`)).toBe(true);
      expect(c.interaction.format).toBe('plain');
      expect(c.textarea.rows).toBe(lines);
    });
    await step(`Candidate types a sentence and submits: ${responseIdentifier} is the sentence`, async () => {
      await c.type(TEXT);
      await c.submit();
      expect(c.response()).toBe(TEXT);
    });
  };

// ─── STORIES ─────────────────────────────────────────────────────────────────

export const Q5L2D101: Story = {
  name: 'Q5-L2-D101',
  ...sv3,
  play: heightLines('RESPONSE1', 3)
};
export const Q5L2D102: Story = {
  name: 'Q5-L2-D102',
  ...sv3,
  play: heightLines('RESPONSE2', 6)
};
export const Q5L2D103: Story = {
  name: 'Q5-L2-D103',
  ...sv3,
  play: heightLines('RESPONSE3', 15)
};

const MASK_MESSAGE = 'Maximum of 6 digits or decimal points permitted';

export const Q5L2D121: Story = {
  name: 'Q5-L2-D121',
  render,
  loaders: [loadItem('extended-text-sv-4.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);

    await step('The text area is 3 lines high', async () => {
      expect(c.textarea.rows).toBe(3);
    });

    await step('Candidate types 12.5a (pattern-mask: up to 6 digits or points) and submits', async () => {
      await c.type('12.5a');
      await c.submit();
    });

    await step('The pattern mask message is shown, and announced as an alert', async () => {
      const alert = await within(c.interaction).findByShadowRole('alert');
      await waitFor(() => expect(alert).toHaveTextContent(MASK_MESSAGE));
      expect(alert).toBeVisible();
      expect(c.interaction.internals.validity.valid).toBe(false);
    });

    await step('Candidate types 1234567 (seven characters): still refused', async () => {
      await c.retype('1234567');
      await c.submit();
      expect(c.interaction.internals.validity.valid).toBe(false);
    });

    await step('Candidate types 32.98 and submits: accepted, the response is 32.98', async () => {
      await c.retype('32.98');
      await c.submit();
      expect(c.interaction.internals.validity.valid).toBe(true);
      expect(c.response()).toBe('32.98');
    });
  }
};

export const Q5L2D131: Story = {
  name: 'Q5-L2-D131',
  render,
  loaders: [loadItem('extended-text-sv-4.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);

    await step('Before any response the placeholder "Enter a decimal number..." is shown', async () => {
      expect(c.textarea.placeholder).toBe('Enter a decimal number...');
      expect(c.textarea.value).toBe('');
    });

    await step('Submitting without a response: the placeholder is not the response', async () => {
      await c.submit();
      expect(c.response()).not.toBe('Enter a decimal number...');
      expect([null, '']).toContain(c.response());
    });

    await step('Candidate types 32.98: the response replaces the placeholder', async () => {
      await c.type('32.98');
      await c.submit();
      expect(c.textarea.value).toBe('32.98');
      expect(c.response()).toBe('32.98');
    });
  }
};

// ─── NOT YET: rich text and counters (10.x) ──────────────────────────────────

/** Play for an sv-3 interaction that needs rich text entry: `format="xhtml"` renders as plain (Q-58). */
const xhtml =
  (responseIdentifier: string, lines: number): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, responseIdentifier);
    await step(`${responseIdentifier}: ${lines} lines high, for rich text (format xhtml)`, async () => {
      expect(c.interaction.format).toBe('xhtml');
      expect(c.textarea.rows).toBe(lines);
    });
    await step('The candidate gets a rich text field, not a plain text area', async () => {
      expect(c.textarea.tagName).not.toBe('TEXTAREA');
    });
  };

/** Play for an sv-3 interaction with a character counter (`expected-length="200"`). */
const counter =
  (responseIdentifier: string, direction: 'up' | 'down'): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, responseIdentifier);
    const [start, after] = direction === 'down' ? ['200', '195'] : ['0', '5'];
    await step(`The counter (qti-counter-${direction}) starts at ${start}`, async () => {
      expect(c.interaction.classList.contains(`qti-counter-${direction}`)).toBe(true);
      expect(await within(c.interaction).findByShadowText(start)).toBeVisible();
    });
    await step(`Candidate types Hello (5 characters): the counter shows ${after}`, async () => {
      await c.type('Hello');
      expect(await within(c.interaction).findByShadowText(after)).toBeVisible();
    });
  };

// todo: 10.x, rich text entry (plans/ROADMAP.md → Also in 10.x; Q-58)
export const Q5L2D104: Story = {
  name: 'Q5-L2-D104',
  tags: ['todo'],
  ...sv3,
  play: xhtml('RESPONSE4', 3)
};
// todo: 10.x, rich text entry (plans/ROADMAP.md → Also in 10.x; Q-58)
export const Q5L2D105: Story = {
  name: 'Q5-L2-D105',
  tags: ['todo'],
  ...sv3,
  play: xhtml('RESPONSE5', 6)
};
// todo: 10.x, rich text entry (plans/ROADMAP.md → Also in 10.x; Q-58)
export const Q5L2D106: Story = {
  name: 'Q5-L2-D106',
  tags: ['todo'],
  ...sv3,
  play: xhtml('RESPONSE6', 15)
};
// todo: 10.x, character counters (plans/ROADMAP.md → Also in 10.x)
export const Q5L2D107: Story = {
  name: 'Q5-L2-D107',
  tags: ['todo'],
  ...sv3,
  play: counter('RESPONSE7', 'down')
};
// todo: 10.x, character counters (plans/ROADMAP.md → Also in 10.x)
export const Q5L2D108: Story = {
  name: 'Q5-L2-D108',
  tags: ['todo'],
  ...sv3,
  play: counter('RESPONSE8', 'up')
};
// todo: 10.x, character counters and rich text entry (plans/ROADMAP.md → Also in 10.x; Q-58)
export const Q5L2D109: Story = {
  name: 'Q5-L2-D109',
  tags: ['todo'],
  ...sv3,
  play: counter('RESPONSE9', 'down')
};
// todo: 10.x, character counters and rich text entry (plans/ROADMAP.md → Also in 10.x; Q-58)
export const Q5L2D110: Story = {
  name: 'Q5-L2-D110',
  tags: ['todo'],
  ...sv3,
  play: counter('RESPONSE10', 'up')
};
