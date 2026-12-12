import { expect, userEvent, within as withinLight } from 'storybook/test';
import { html } from 'lit';
import { within } from 'shadow-dom-testing-library';

import { getItemByUri } from '@qti-components/loader';

import { Q5_BASIC } from './q5.fixtures';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiExtendedTextInteraction } from '@qti-components/interactions';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The DELIVER criteria of the suite's "Q5 - Extended Text Entry Interaction/baseType-string"
 * (Basic profile), run against the suite's own items, unmodified.
 */
const meta: Meta<QtiAssessmentItem> = {
  title: 'Testing/Conformance/basic/Q5 - Extended Text Interaction/baseType-string',
  parameters: { controls: { disable: true } }
};
export default meta;

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const loadItem = (file: string) => async () => ({ xml: await getItemByUri(`${Q5_BASIC}${file}`) });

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

/** The item's one extended text interaction and its text area. */
const candidate = async (canvasElement: HTMLElement) => {
  // query-exception: the item element, whose public variables the story reads.
  const item = canvasElement.querySelector<QtiAssessmentItem>('qti-assessment-item')!;
  // query-exception: the interaction is not a form control in the light DOM; its class is the vocabulary under test.
  const interaction = item.querySelector<QtiExtendedTextInteraction>('qti-extended-text-interaction')!;
  await interaction.updateComplete;
  const textarea = await within(interaction).findByShadowRole<HTMLTextAreaElement>('textbox');
  return {
    interaction,
    textarea,
    type: (text: string) => userEvent.type(textarea, text),
    submit: () => userEvent.click(withinLight(canvasElement).getByRole('button', { name: 'Submit' })),
    response: () => item.variables.find(v => v.identifier === 'RESPONSE')
  };
};

const HAIKU = `Leaves fall, softly gold,
Wind whispers through empty trees,
Autumn's quiet song.`;

/** Play for a `qti-height-lines-N` item: the field is N lines high, and the text typed is the response. */
const heightLines =
  (lines: number): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step(`The text area is ${lines} lines high (qti-height-lines-${lines})`, async () => {
      expect(c.interaction.classList.contains(`qti-height-lines-${lines}`)).toBe(true);
      expect(c.textarea.rows).toBe(lines);
    });
    await step('Candidate types a haiku and submits: the response is the haiku', async () => {
      await c.type(HAIKU);
      await c.submit();
      expect(c.response()?.value).toBe(HAIKU);
    });
  };

// ─── STORIES ─────────────────────────────────────────────────────────────────

export const Q5L1D1: Story = {
  name: 'Q5-L1-D1',
  render,
  loaders: [loadItem('base-type-string.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step('Candidate types a letter, removes it and submits: the response is empty', async () => {
      await c.type('T');
      await userEvent.keyboard('{Backspace}');
      await c.submit();
      // The item declares RESPONSE string, single: an empty response is NULL or "".
      expect([null, '']).toContain(c.response()?.value);
    });
  }
};

export const Q5L1D2: Story = {
  name: 'Q5-L1-D2',
  render,
  loaders: [loadItem('base-type-string.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step('Candidate types "response" and submits: the response is "response"', async () => {
      await c.type('response');
      await c.submit();
      // The item declares RESPONSE string, single: one string, not a list.
      expect(c.response()?.value).toBe('response');
    });
  }
};

export const Q5L1D101: Story = {
  name: 'Q5-L1-D101',
  render,
  loaders: [loadItem('extended-text-sv-1.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step('No qti-height-lines class: the text area is shown at the player default size', async () => {
      expect([...c.interaction.classList].some(name => name.startsWith('qti-height-lines-'))).toBe(false);
      expect(c.textarea).toBeVisible();
    });
    await step('Candidate types a haiku and submits: the response is the haiku', async () => {
      await c.type(HAIKU);
      await c.submit();
      expect(c.response()?.value).toBe(HAIKU);
    });
  }
};

export const Q5L1D102: Story = {
  name: 'Q5-L1-D102',
  render,
  loaders: [loadItem('extended-text-sv-2a.xml')],
  play: heightLines(3)
};

export const Q5L1D103: Story = {
  name: 'Q5-L1-D103',
  render,
  loaders: [loadItem('extended-text-sv-2b.xml')],
  play: heightLines(6)
};

export const Q5L1D104: Story = {
  name: 'Q5-L1-D104',
  render,
  loaders: [loadItem('extended-text-sv-2c.xml')],
  play: heightLines(15)
};
