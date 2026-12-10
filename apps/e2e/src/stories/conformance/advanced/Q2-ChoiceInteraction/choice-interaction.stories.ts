import { expect, userEvent, waitFor, within as withinLight } from 'storybook/test';
import { html } from 'lit';
import { within } from 'shadow-dom-testing-library';

import { getItemByUri } from '@qti-components/loader';
import { qtiTransformItem } from '@qti-components/transformers';

import { Q2_ADVANCED } from './q2.fixtures';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiChoiceInteraction } from '@qti-components/interactions';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The DELIVER criteria of the suite's "Q2 - Choice Interaction" (Advanced profile), run against the
 * suite's own items, unmodified: the shared vocabulary for choices (hidden input control,
 * orientation, stacking in columns), the min and max selection messages, and two invalid examples.
 * Layout is read from where the choices are drawn, in a 1280 px wide window.
 */
const meta: Meta<QtiAssessmentItem> = {
  title: 'Testing/Conformance/advanced/Q2 - Choice Interaction',
  parameters: { controls: { disable: true } }
};
export default meta;

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const loadItem = (file: string) => async () => ({ xml: await getItemByUri(`${Q2_ADVANCED}${file}`) });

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

/** One choice interaction of the item, by its response identifier, and where its choices are drawn. */
const candidate = async (canvasElement: HTMLElement, responseIdentifier: string) => {
  // query-exception: the item element, whose public variables the story reads.
  const item = canvasElement.querySelector<QtiAssessmentItem>('qti-assessment-item')!;
  // query-exception: the item has several interactions; the response identifier names the one under test.
  const interaction = item.querySelector<QtiChoiceInteraction>(
    `qti-choice-interaction[response-identifier="${responseIdentifier}"]`
  )!;
  await interaction.updateComplete;
  // query-exception: the choices in document order, whose drawn positions are the layout under test.
  const choices = [...interaction.querySelectorAll<HTMLElement>('qti-simple-choice')];

  /** Each choice's column and row, counted from the distinct left and top edges of all choices. */
  const grid = () => {
    const rects = choices.map(choice => choice.getBoundingClientRect());
    const lefts = [...new Set(rects.map(r => Math.round(r.left)))].sort((a, b) => a - b);
    const tops = [...new Set(rects.map(r => Math.round(r.top)))].sort((a, b) => a - b);
    return {
      columns: lefts.length,
      rows: tops.length,
      cells: rects.map(r => ({ column: lefts.indexOf(Math.round(r.left)), row: tops.indexOf(Math.round(r.top)) }))
    };
  };

  return {
    interaction,
    choices,
    grid,
    choose: async (count: number) => {
      for (const choice of choices.slice(0, count)) await userEvent.click(choice);
    },
    submit: () => userEvent.click(withinLight(canvasElement).getByRole('button', { name: 'Submit' })),
    message: () => within(interaction).findByShadowRole('alert'),
    response: () => item.variables.find(v => v.identifier === responseIdentifier)?.value
  };
};

type Candidate = Awaited<ReturnType<typeof candidate>>;

/** The choices are drawn in `columns` columns, filling each row left to right ("Z" order). */
const expectRowsFirst = (c: Candidate, columns: number) => {
  const { cells } = c.grid();
  expect(c.grid().columns).toBe(Math.min(columns, c.choices.length));
  cells.forEach((cell, i) => expect(cell).toEqual({ column: i % columns, row: Math.floor(i / columns) }));
};

/**
 * The choices are drawn in at most `columns` columns, filling each column top to bottom (reverse "N"
 * order). The rows are as many as `columns` columns need, so 4 choices in 3 columns take 2 rows and
 * fill 2 of the columns.
 */
const expectColumnsFirst = (c: Candidate, columns: number) => {
  const rows = Math.ceil(c.choices.length / columns);
  const { cells } = c.grid();
  expect(c.grid().columns).toBe(Math.ceil(c.choices.length / rows));
  cells.forEach((cell, i) => expect(cell).toEqual({ column: Math.floor(i / rows), row: i % rows }));
};

/** Play: the interaction draws its choices in `columns` columns, where the window allows. */
const stacking =
  (responseIdentifier: string, columns: number): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, responseIdentifier);
    await step(`${responseIdentifier}: the ${c.choices.length} choices are in ${columns} column(s)`, async () => {
      expect(c.interaction.classList.contains(`qti-choices-stacking-${columns}`)).toBe(true);
      expect(c.grid().columns).toBe(Math.min(columns, c.choices.length));
    });
  };

/** Play: stacking with an orientation, which also fixes the order of the choices in the grid. */
const stackingOriented =
  (responseIdentifier: string, columns: number, orientation: 'horizontal' | 'vertical'): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, responseIdentifier);
    const order = orientation === 'horizontal' ? 'row by row, left to right' : 'column by column, top to bottom';
    await step(`${responseIdentifier}: ${columns} column(s), the choices in order ${order}`, async () => {
      expect(c.interaction.classList.contains(`qti-orientation-${orientation}`)).toBe(true);
      if (orientation === 'horizontal') expectRowsFirst(c, columns);
      else expectColumnsFirst(c, columns);
    });
  };

/** Play: `qti-orientation-*` alone. */
const orientation =
  (responseIdentifier: string, direction: 'horizontal' | 'vertical'): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, responseIdentifier);
    const label = direction === 'horizontal' ? 'side by side, left to right' : 'each below the one before';
    await step(`${responseIdentifier}: the choices are ${label}`, async () => {
      if (direction === 'horizontal') expectRowsFirst(c, c.choices.length);
      else expectColumnsFirst(c, 1);
    });
  };

/** Play: `qti-input-control-hidden`, and with `qti-labels-none` no label either. */
const controlHidden =
  (responseIdentifier: string, labelsNone: boolean): Story['play'] =>
  async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, responseIdentifier);
    await step(`${responseIdentifier}: no choice shows an input control`, async () => {
      for (const choice of c.choices) {
        // query-exception: the control box has no role or name; its part is what the class hides.
        expect(choice.shadowRoot!.querySelector('[part="control"]')).not.toBeVisible();
      }
    });
    if (labelsNone) {
      await step(`${responseIdentifier}: no choice shows a label (qti-labels-none)`, async () => {
        // query-exception: the label is the choice's marker part, which has no role.
        for (const choice of c.choices) expect(choice.shadowRoot!.querySelector('[part="marker"]')).toBeNull();
      });
    }
    await step('Candidate selects the first choice: it is the response', async () => {
      await c.choose(1);
      await c.submit();
      const identifier = c.choices[0].getAttribute('identifier');
      expect([c.response()].flat()).toEqual([identifier]);
    });
  };

/** Loads an invalid example through the transform, as a host does, keeping the error it throws. */
const loadInvalid = (file: string) => async () => {
  const uri = `${Q2_ADVANCED}${file}`;
  const source = await (await fetch(uri)).text();
  try {
    const api = await qtiTransformItem().load(uri);
    return { source, xml: api.validateBindings().htmlDoc().firstElementChild, error: null };
  } catch (error) {
    return { source, xml: null, error: error as Error };
  }
};

/** What a host does with it: shows the item, or the exception that rejected it. */
const renderInvalid: Story['render'] = (_, { loaded: { xml, error } }) =>
  error ? html`<p role="alert">${error.message}</p>` : xml;

// ─── MULTIPLE CARDINALITY ────────────────────────────────────────────────────

export const Q2L2D101: Story = {
  name: 'Q2-L2-D101',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4a.xml')],
  play: controlHidden('RESPONSE1', false)
};

export const Q2L2D102: Story = {
  name: 'Q2-L2-D102',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4a.xml')],
  play: controlHidden('RESPONSE2', true)
};

export const Q2L2D103: Story = {
  name: 'Q2-L2-D103',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4b.xml')],
  play: orientation('RESPONSE1', 'horizontal')
};

export const Q2L2D104: Story = {
  name: 'Q2-L2-D104',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4b.xml')],
  play: orientation('RESPONSE2', 'vertical')
};

export const Q2L2D105: Story = {
  name: 'Q2-L2-D105',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE1', 5)
};

export const Q2L2D106: Story = {
  name: 'Q2-L2-D106',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE2', 4)
};

export const Q2L2D107: Story = {
  name: 'Q2-L2-D107',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE3', 3)
};

export const Q2L2D108: Story = {
  name: 'Q2-L2-D108',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE4', 2)
};

export const Q2L2D109: Story = {
  name: 'Q2-L2-D109',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE5', 1)
};

export const Q2L2D110: Story = {
  name: 'Q2-L2-D110',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE6', 2, 'horizontal')
};

export const Q2L2D111: Story = {
  name: 'Q2-L2-D111',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE7', 3, 'horizontal')
};

export const Q2L2D112: Story = {
  name: 'Q2-L2-D112',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE8', 2, 'vertical')
};

export const Q2L2D113: Story = {
  name: 'Q2-L2-D113',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE9', 3, 'vertical')
};

export const Q2L2D114: Story = {
  name: 'Q2-L2-D114',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4d.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, 'RESPONSE1');
    await step('The choices are in 3 columns', async () => expect(c.grid().columns).toBe(3));
    await step('Candidate selects three choices (max-choices 2) and submits', async () => {
      await c.choose(3);
      await c.submit();
    });
    await step('The item\'s own message "You\'ve selected too many!" is shown, as an alert', async () => {
      const message = await c.message();
      await waitFor(() => expect(message).toHaveTextContent("You've selected too many!"));
      expect(message).toBeVisible();
    });
  }
};

export const Q2L2D115: Story = {
  name: 'Q2-L2-D115',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4d.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, 'RESPONSE2');
    await step('The choices are in 3 columns', async () => expect(c.grid().columns).toBe(3));
    await step('Candidate selects three choices (max-choices 2) and submits', async () => {
      await c.choose(3);
      await c.submit();
    });
    await step("The player's own message is shown, as an alert", async () => {
      const message = await c.message();
      await waitFor(() => expect(message.textContent?.trim()).not.toBe(''));
      expect(message).toBeVisible();
    });
  }
};

export const Q2L2D116: Story = {
  name: 'Q2-L2-D116',
  render,
  loaders: [loadItem('multiple-cardinality-sv-4d.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, 'RESPONSE3');
    await step('The choices are in 3 columns', async () => expect(c.grid().columns).toBe(3));
    await step('Candidate selects one choice (min-choices 2) and submits', async () => {
      await c.choose(1);
      await c.submit();
    });
    await step('The item\'s own message "Not enough selected! …" is shown, as an alert', async () => {
      const message = await c.message();
      await waitFor(() => expect(message).toHaveTextContent('Not enough selected! Please select at least two.'));
      expect(message).toBeVisible();
    });
  }
};

// ─── SINGLE CARDINALITY ──────────────────────────────────────────────────────

export const Q2L2D201: Story = {
  name: 'Q2-L2-D201',
  render,
  loaders: [loadItem('single-cardinality-sv-4a.xml')],
  play: controlHidden('RESPONSE1', false)
};

export const Q2L2D202: Story = {
  name: 'Q2-L2-D202',
  render,
  loaders: [loadItem('single-cardinality-sv-4a.xml')],
  play: controlHidden('RESPONSE2', true)
};

export const Q2L2D203: Story = {
  name: 'Q2-L2-D203',
  render,
  loaders: [loadItem('single-cardinality-sv-4b.xml')],
  play: orientation('RESPONSE1', 'horizontal')
};

export const Q2L2D204: Story = {
  name: 'Q2-L2-D204',
  render,
  loaders: [loadItem('single-cardinality-sv-4b.xml')],
  play: orientation('RESPONSE2', 'vertical')
};

export const Q2L2D205: Story = {
  name: 'Q2-L2-D205',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE1', 4)
};

export const Q2L2D206: Story = {
  name: 'Q2-L2-D206',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE2', 3)
};

export const Q2L2D207: Story = {
  name: 'Q2-L2-D207',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE3', 2)
};

export const Q2L2D208: Story = {
  name: 'Q2-L2-D208',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stacking('RESPONSE4', 1)
};

export const Q2L2D209: Story = {
  name: 'Q2-L2-D209',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE5', 4, 'horizontal')
};

export const Q2L2D210: Story = {
  name: 'Q2-L2-D210',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE6', 3, 'horizontal')
};

export const Q2L2D211: Story = {
  name: 'Q2-L2-D211',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE7', 2, 'horizontal')
};

export const Q2L2D212: Story = {
  name: 'Q2-L2-D212',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE8', 1, 'horizontal')
};

export const Q2L2D213: Story = {
  name: 'Q2-L2-D213',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE9', 4, 'vertical')
};

export const Q2L2D214: Story = {
  name: 'Q2-L2-D214',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE10', 3, 'vertical')
};

export const Q2L2D215: Story = {
  name: 'Q2-L2-D215',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE11', 2, 'vertical')
};

export const Q2L2D216: Story = {
  name: 'Q2-L2-D216',
  render,
  loaders: [loadItem('single-cardinality-sv-4c.xml')],
  play: stackingOriented('RESPONSE12', 1, 'vertical')
};

/** The criterion names qti-choices-stacking-3; the suite's sv-4d item has no stacking class, so only the message is checked. */
export const Q2L2D221: Story = {
  name: 'Q2-L2-D221',
  render,
  loaders: [loadItem('single-cardinality-sv-4d.xml')],
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement, 'RESPONSE1');
    await step('Candidate submits without a choice (min-choices 1)', async () => {
      await c.submit();
    });
    await step('The item\'s own message "Not enough selected! …" is shown, as an alert', async () => {
      const message = await c.message();
      await waitFor(() => expect(message).toHaveTextContent('Not enough selected! You must select one choice.'));
      expect(message).toBeVisible();
    });
  }
};

// ─── INVALID EXAMPLES ────────────────────────────────────────────────────────

/** A negative test: it passes when the item is rejected (`.claude/rules/tests.md`). */
export const Q2L2D51: Story = {
  name: 'Q2-L2-D51',
  render: renderInvalid,
  loaders: [loadInvalid('choice-interaction-invalid-cardinality.xml')],
  play: async ({ canvasElement, loaded: { error }, step }) => {
    await step('max-choices 2 on a single-cardinality response: the item is rejected', async () => {
      expect(error).toBeInstanceOf(Error);
      expect(error.message).toMatch(/^QTI validation error: .*max-choices 2 requires multiple cardinality/);
    });
    await step('The host shows the validation error', async () => {
      expect(withinLight(canvasElement).getByRole('alert')).toHaveTextContent('QTI validation error');
    });
  }
};

/**
 * A negative test: it passes when the item is rejected (`.claude/rules/tests.md`). Validity is
 * qti-convert's, not the player's (`plans/qti-import.md`): the transform does not check min-choices
 * against max-choices, so this waits for qti-convert to reject the item.
 */
// todo: https://github.com/Citolab/qti-convert/issues/1
export const Q2L2D52: Story = {
  name: 'Q2-L2-D52',
  tags: ['todo'],
  render: renderInvalid,
  loaders: [loadInvalid('choice-interaction-invalid-minchoices.xml')],
  play: async ({ canvasElement, loaded: { error }, step }) => {
    await step('min-choices 2 above max-choices 1: the item is rejected', async () => {
      expect(error).toBeInstanceOf(Error);
      expect(error.message).toMatch(/^QTI validation error: .*min-choices/);
    });
    await step('The host shows the validation error', async () => {
      expect(withinLight(canvasElement).getByRole('alert')).toHaveTextContent('QTI validation error');
    });
  }
};
