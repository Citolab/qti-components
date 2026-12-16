import { html } from 'lit';
import { expect, userEvent, within as withinLight } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import { getItemByUri } from '@qti-components/loader';

import { SHAKESPEARE_BIOGRAPHY } from './i17-composite-item.fixtures';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The delivery criteria of the suite's "I17 - Composite Item" sample (Advanced profile), on its own item,
 * unmodified: `shakespeare_biography.xml`. Two inline choice interactions (response_1, correct choice_1;
 * response_2, correct choice_4) and a text entry interaction (response_3, mapped: "poet" and "playwright" 1,
 * "writer" 0.5). Full response processing scores each into SCORE_1, SCORE_2 and SCORE_3 and sums them into
 * SCORE. The I9 criteria of the sample (I9a, full response processing) are scored here too.
 *
 * A cleared answer reads as `''` or NULL: QTI treats an empty string as NULL (information model 2.11.3.34).
 *
 * Each story ends the attempt several times with different answers. The item is not adaptive, so every
 * response processing starts from the outcomes' defaults (QTI 3 information model, 2.5 Response Processing).
 */
const meta: Meta<QtiAssessmentItem> = {
  title: 'Testing/Conformance/advanced/I17 - Composite Item',
  parameters: { controls: { disable: true } }
};
export default meta;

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

const loaders: Story['loaders'] = [async () => ({ xml: await getItemByUri(SHAKESPEARE_BIOGRAPHY) })];

/** What the candidate does with the item, and the item's variables the criteria name. */
const candidate = async (canvasElement: HTMLElement) => {
  // query-exception: the item element, whose public variables the story reads.
  const assessmentItem = canvasElement.querySelector<QtiAssessmentItem>('qti-assessment-item')!;
  await assessmentItem.updateComplete;
  /** An interaction of the item by its response identifier; the item has three. */
  const interaction = async (responseIdentifier: string) => {
    // query-exception: the item has several interactions; the response identifier names the one under test.
    const element = assessmentItem.querySelector<HTMLElement & { updateComplete: Promise<boolean> }>(
      `[response-identifier="${responseIdentifier}"]`
    )!;
    await element.updateComplete;
    return element;
  };

  return {
    interaction,
    /** Opens the inline choice of `responseIdentifier` and picks the choice with that text. */
    choose: async (responseIdentifier: string, text: string) => {
      const inline = within(await interaction(responseIdentifier));
      await userEvent.click(await inline.findByShadowRole('button'));
      // A choice is an option through ElementInternals, which role queries do not read; its text names it.
      await userEvent.click(await inline.findByShadowText(text));
    },
    /** Opens the inline choice of `responseIdentifier` and picks its prompt row, "select": nothing chosen. */
    clear: async (responseIdentifier: string) => {
      const inline = within(await interaction(responseIdentifier));
      await userEvent.click(await inline.findByShadowRole('button'));
      await userEvent.click(await inline.findByShadowRole('option', { name: 'select' }));
    },
    /** Replaces what is in the text entry of `responseIdentifier`; an empty string leaves it empty. */
    type: async (responseIdentifier: string, text: string) => {
      const textbox = await within(await interaction(responseIdentifier)).findByShadowRole<HTMLInputElement>('textbox');
      // Selects what is there and types over it; Backspace alone empties it.
      await userEvent.type(textbox, text || '{Backspace}', {
        initialSelectionStart: 0,
        initialSelectionEnd: textbox.value.length
      });
    },
    submit: () => userEvent.click(withinLight(canvasElement).getByRole('button', { name: 'Submit' })),
    value: (identifier: string) => assessmentItem.variables.find(v => v.identifier === identifier)?.value ?? null,
    score: (identifier: string) => Number(assessmentItem.variables.find(v => v.identifier === identifier)?.value)
  };
};

const description = (story: string) => ({ docs: { description: { story } } });

export const I17_L2_D1: Story = {
  name: 'I17-L2-D1',
  // a11y-todo: phase B1 (roadmap 6, naming rule Q-35) the text entry's input has no accessible name (axe "label")
  tags: ['a11y-todo'],
  parameters: description(
    'Display shakespeare_biography.xml where there are 3 distinct interactions presented to the candidate (2 choice and 1 text entry).'
  ),
  render,
  loaders,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    const birth = await c.interaction('response_1');
    const death = await c.interaction('response_2');
    const profession = await c.interaction('response_3');

    await step('The candidate sees two inline choice interactions and one text entry interaction', async () => {
      await expect(birth.localName).toBe('qti-inline-choice-interaction');
      await expect(death.localName).toBe('qti-inline-choice-interaction');
      await expect(profession.localName).toBe('qti-text-entry-interaction');
      for (const interaction of [birth, death, profession]) await expect(interaction).toBeVisible();
      await expect(await within(profession).findByShadowRole('textbox')).toBeVisible();
    });

    await step('Each inline choice offers its own three dates', async () => {
      await userEvent.click(await within(birth).findByShadowRole('button'));
      for (const date of ['26 April 1564', '29 February 1664', '2 March 2010']) {
        await expect(await within(birth).findByShadowText(date)).toBeVisible();
      }
      await userEvent.keyboard('{Escape}');
      await userEvent.click(await within(death).findByShadowRole('button'));
      for (const date of ['23 April 1616', '24 April 1616', '25 April 1616']) {
        await expect(await within(death).findByShadowText(date)).toBeVisible();
      }
      await userEvent.keyboard('{Escape}');
    });

    await step(
      'Candidate answers all three and submits: response_1 is choice_2, response_2 is choice_6, response_3 is "poet"',
      async () => {
        await c.choose('response_1', '29 February 1664');
        await c.choose('response_2', '25 April 1616');
        await c.type('response_3', 'poet');
        await c.submit();
        await expect(c.value('response_1')).toBe('choice_2');
        await expect(c.value('response_2')).toBe('choice_6');
        await expect(c.value('response_3')).toBe('poet');
      }
    );
  }
};

export const I9_L2_D1: Story = {
  name: 'I9-L2-D1',
  // a11y-todo: phase B1 (roadmap 6, naming rule Q-35) the text entry's input has no accessible name (axe "label")
  tags: ['a11y-todo'],
  parameters: description(
    'The system MUST score interaction response_1 as follows (SCORE_1 is evaluated using the <qti-match> operator): ' +
      'SCORE_1 evaluates to 1 if response_1 equals the identifier choice_1; ' +
      'SCORE_1 evaluates to 0 if response_1 is any other identifier, or is null.'
  ),
  render,
  loaders,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step('Candidate submits without choosing a date of birth: SCORE_1 is 0', async () => {
      await c.submit();
      await expect(c.value('response_1')).toBeNull();
      await expect(c.score('SCORE_1')).toBe(0);
    });
    await step('Candidate chooses 26 April 1564 (choice_1) and submits: SCORE_1 is 1', async () => {
      await c.choose('response_1', '26 April 1564');
      await c.submit();
      await expect(c.value('response_1')).toBe('choice_1');
      await expect(c.score('SCORE_1')).toBe(1);
    });
    await step('Candidate changes it to 29 February 1664 (choice_2) and submits: SCORE_1 is 0', async () => {
      await c.choose('response_1', '29 February 1664');
      await c.submit();
      await expect(c.value('response_1')).toBe('choice_2');
      await expect(c.score('SCORE_1')).toBe(0);
    });
    await step('Candidate changes it to 2 March 2010 (choice_3) and submits: SCORE_1 is 0', async () => {
      await c.choose('response_1', '2 March 2010');
      await c.submit();
      await expect(c.value('response_1')).toBe('choice_3');
      await expect(c.score('SCORE_1')).toBe(0);
    });
  }
};

export const I9_L2_D2: Story = {
  name: 'I9-L2-D2',
  // a11y-todo: phase B1 (roadmap 6, naming rule Q-35) the text entry's input has no accessible name (axe "label")
  tags: ['a11y-todo'],
  parameters: description(
    'The system MUST score interaction response_2 as follows (SCORE_2 is evaluated using the <qti-match> operator): ' +
      'SCORE_2 evaluates to 1 if response_2 equals the identifier choice_4; ' +
      'SCORE_2 evaluates to 0 if response_2 is any other identifier, or is null.'
  ),
  render,
  loaders,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step('Candidate submits without choosing a date of death: SCORE_2 is 0', async () => {
      await c.submit();
      await expect(c.value('response_2')).toBeNull();
      await expect(c.score('SCORE_2')).toBe(0);
    });
    await step('Candidate chooses 23 April 1616 (choice_4) and submits: SCORE_2 is 1', async () => {
      await c.choose('response_2', '23 April 1616');
      await c.submit();
      await expect(c.value('response_2')).toBe('choice_4');
      await expect(c.score('SCORE_2')).toBe(1);
    });
    await step('Candidate changes it to 24 April 1616 (choice_5) and submits: SCORE_2 is 0', async () => {
      await c.choose('response_2', '24 April 1616');
      await c.submit();
      await expect(c.value('response_2')).toBe('choice_5');
      await expect(c.score('SCORE_2')).toBe(0);
    });
    await step('Candidate changes it to 25 April 1616 (choice_6) and submits: SCORE_2 is 0', async () => {
      await c.choose('response_2', '25 April 1616');
      await c.submit();
      await expect(c.value('response_2')).toBe('choice_6');
      await expect(c.score('SCORE_2')).toBe(0);
    });
  }
};

export const I9_L2_D3: Story = {
  name: 'I9-L2-D3',
  // a11y-todo: phase B1 (roadmap 6, naming rule Q-35) the text entry's input has no accessible name (axe "label")
  tags: ['a11y-todo'],
  parameters: description(
    'The system MUST score interaction response_3 as follows (SCORE_3 is evaluated using the <qti-map-response> operator): ' +
      'SCORE_3 evaluates to 1 if response_3 equals the string "poet" or the string "playwright"; ' +
      'SCORE_3 evaluates to 0.5 if response_3 equals the string "writer"; ' +
      'SCORE_3 evaluates to 0 if response_3 contains any other string, or is null.'
  ),
  render,
  loaders,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step('Candidate submits without typing anything: SCORE_3 is 0', async () => {
      await c.submit();
      await expect(c.value('response_3')).toBeNull();
      await expect(c.score('SCORE_3')).toBe(0);
    });
    for (const [answer, score] of [
      ['poet', 1],
      ['playwright', 1],
      ['writer', 0.5],
      ['novelist', 0]
    ] as const) {
      await step(`Candidate types "${answer}" and submits: SCORE_3 is ${score}`, async () => {
        await c.type('response_3', answer);
        await c.submit();
        await expect(c.value('response_3')).toBe(answer);
        await expect(c.score('SCORE_3')).toBe(score);
      });
    }
    await step(
      'Candidate empties the text entry and submits: SCORE_3 is 0 again (an empty string is NULL)',
      async () => {
        await c.type('response_3', '');
        await c.submit();
        await expect([null, '']).toContain(c.value('response_3'));
        await expect(c.score('SCORE_3')).toBe(0);
      }
    );
  }
};

export const I9_L2_D11: Story = {
  name: 'I9-L2-D11',
  // a11y-todo: phase B1 (roadmap 6, naming rule Q-35) the text entry's input has no accessible name (axe "label")
  tags: ['a11y-todo'],
  parameters: description(
    "The system MUST score the assessment as follows (SCORE is computed by summing; i.e., using the <qti-sum> operator, each interaction's subscore): " +
      'IF response_1 = choice_1, response_2 = choice_4, and response_3 = poet or playwright THEN SCORE = 3; ' +
      'IF response_1 = null, response_2 = null, and response_3 = null THEN SCORE = 0; ' +
      'IF response_1 = choice_2, response_2 = choice_5, and response_3 = writer THEN SCORE = 0.5'
  ),
  render,
  loaders,
  play: async ({ canvasElement, step }) => {
    const c = await candidate(canvasElement);
    await step('Candidate submits without answering anything: SCORE is 0', async () => {
      await c.submit();
      await expect(c.score('SCORE')).toBe(0);
    });
    await step('Candidate answers 26 April 1564, 23 April 1616 and "poet", and submits: SCORE is 3', async () => {
      await c.choose('response_1', '26 April 1564');
      await c.choose('response_2', '23 April 1616');
      await c.type('response_3', 'poet');
      await c.submit();
      await expect(c.score('SCORE')).toBe(3);
    });
    await step('Candidate changes "poet" to "playwright" and submits: SCORE is 3', async () => {
      await c.type('response_3', 'playwright');
      await c.submit();
      await expect(c.score('SCORE')).toBe(3);
    });
    await step(
      'Candidate changes the answers to 29 February 1664, 24 April 1616 and "writer", and submits: SCORE is 0.5',
      async () => {
        await c.choose('response_1', '29 February 1664');
        await c.choose('response_2', '24 April 1616');
        await c.type('response_3', 'writer');
        await c.submit();
        await expect(c.score('SCORE')).toBe(0.5);
      }
    );
    await step(
      'Candidate clears all three answers and submits: every response is NULL and SCORE is 0 again',
      async () => {
        await c.clear('response_1');
        await c.clear('response_2');
        await c.type('response_3', '');
        await c.submit();
        for (const response of ['response_1', 'response_2', 'response_3']) {
          await expect([null, '']).toContain(c.value(response));
        }
        await expect(c.score('SCORE')).toBe(0);
      }
    );
  }
};
