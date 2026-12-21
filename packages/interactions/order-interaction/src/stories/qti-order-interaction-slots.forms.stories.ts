import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { expect, fn } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiOrderInteractionSlots as QtiOrderInteraction } from '../qti-order-interaction-slots';

type Story = StoryObj<QtiOrderInteraction>;

/**
 * ## Form Association Stories
 *
 * The order interaction inside a plain `<form>`: its response reaches `FormData` under its `name`,
 * `form.reset()` empties it, and its bounds take part in the form's validation. Too many shows at
 * once; too few waits for a submit, and from then on every change reports.
 *
 * The bounds are QTI's `min-choices` and `max-choices` (info model §5.97). Without `min-choices`
 * every choice must be ordered and `max-choices` is ignored. The association attributes other
 * drag-drop interactions use are not read on order.
 *
 * Chips are placed the way the mixin ends a drag, `handleDrop` and then `saveResponse`: the pointer
 * handlers only accept trusted events, which a story cannot dispatch.
 */
const meta: Meta<QtiOrderInteraction> = {
  component: 'qti-order-interaction-slots',
  title: 'Interactions/Order slots/Forms',
  tags: ['form-associated', 'iol']
};
export default meta;

// ═══════════════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

type Attributes = {
  'min-choices'?: number;
  'max-choices'?: number;
  'min-associations'?: number;
  'max-associations'?: number;
  'data-min-selections-message'?: string;
  'data-min-associations-message'?: string;
};

const formTemplate = (attributes: Attributes = {}) => html`
  <form role="form" @submit=${(e: Event) => e.preventDefault()}>
    <qti-order-interaction-slots
      name="RESPONSE"
      response-identifier="RESPONSE"
      orientation="horizontal"
      min-choices=${ifDefined(attributes['min-choices'])}
      max-choices=${ifDefined(attributes['max-choices'])}
      min-associations=${ifDefined(attributes['min-associations'])}
      max-associations=${ifDefined(attributes['max-associations'])}
      data-min-selections-message=${ifDefined(attributes['data-min-selections-message'])}
      data-min-associations-message=${ifDefined(attributes['data-min-associations-message'])}
      data-testid="interaction"
    >
      <qti-simple-choice identifier="A">Choice A</qti-simple-choice>
      <qti-simple-choice identifier="B">Choice B</qti-simple-choice>
      <qti-simple-choice identifier="C">Choice C</qti-simple-choice>
    </qti-order-interaction-slots>
    <input type="submit" value="submit" />
  </form>
`;

const settle = async (interaction: QtiOrderInteraction) => {
  await interaction.updateComplete;
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

const getElements = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  const form = canvas.getByRole<HTMLFormElement>('form');
  const interaction = canvas.getByTestId<QtiOrderInteraction>('interaction');
  await settle(interaction);

  // The inline message is hidden while empty, so it is only reachable as a hidden alert.
  const message = () => within(interaction).getByShadowRole('alert', { hidden: true });
  const messageShown = () => message().style.display === 'block' && message().textContent !== '';
  const drops = within(interaction).getAllByShadowRole('region');
  /** What the end of a drag does: drop, then publish the response. */
  const drop = async (text: string, index: number) => {
    const chip = canvas.getByText(text);
    // The drag itself would refuse a target `allowDrop` turns down; this drop is one a candidate can make.
    expect(interaction.allowDrop(chip, drops[index])).toBe(true);
    interaction.handleDrop(chip, drops[index]);
    interaction.saveResponse();
    await settle(interaction);
  };
  // Counts the submits that get past the browser's validation.
  const onSubmit = fn();
  form.addEventListener('submit', onSubmit);
  const messageText = () => message().textContent;
  return { form, interaction, drop, messageShown, messageText, onSubmit };
};

// ═══════════════════════════════════════════════════════════════════════════════
// FORM DATA AND RESET
// ═══════════════════════════════════════════════════════════════════════════════

export const FormDataAndReset: Story = {
  name: 'FormData - holds the response, reset empties it',
  render: () => formTemplate(),
  play: async ({ canvasElement }) => {
    const { form, interaction, drop } = await getElements(canvasElement);

    await drop('Choice B', 0);
    await drop('Choice A', 1);
    expect(new FormData(form).get('RESPONSE')).toBe('["B","A"]');

    form.reset();
    await settle(interaction);
    expect(new FormData(form).get('RESPONSE')).toBe('[]');
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// VALIDATION
// ═══════════════════════════════════════════════════════════════════════════════

export const TooFewWaitsForSubmit: Story = {
  name: 'Validation - too few (min-choices=2) shows only after a submit',
  render: () => formTemplate({ 'min-choices': 2 }),
  play: async ({ canvasElement, step }) => {
    const { form, interaction, drop, messageShown, onSubmit } = await getElements(canvasElement);

    await step('a change below the minimum shows no message', async () => {
      await drop('Choice A', 0);
      expect(interaction.internals.validity.valid).toBe(false);
      expect(messageShown()).toBe(false);
    });

    await step('a submit is blocked and shows the message', async () => {
      form.requestSubmit();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(messageShown()).toBe(true);
    });

    await step('meeting the minimum clears it', async () => {
      await drop('Choice B', 1);
      expect(messageShown()).toBe(false);
    });

    await step('form.reset() clears the message and the response, and forgets the submit', async () => {
      form.reset();
      await settle(interaction);
      expect(messageShown()).toBe(false);
      expect(new FormData(form).get('RESPONSE')).toBe('[]');

      // Into a target that held a chip before the reset: the reset frees it.
      await drop('Choice A', 1);
      expect(messageShown()).toBe(false);
    });
  }
};

export const TooManyShowsAtOnce: Story = {
  name: 'Validation - too many (max-choices=1) shows at once, without a submit',
  render: () => formTemplate({ 'min-choices': 1, 'max-choices': 1 }),
  play: async ({ canvasElement }) => {
    const { interaction, drop, messageShown } = await getElements(canvasElement);

    await drop('Choice A', 0);
    expect(messageShown()).toBe(false);

    await drop('Choice B', 1);
    expect(interaction.internals.validity.valid).toBe(false);
    expect(messageShown()).toBe(true);
  }
};

export const AllChoicesWithoutMinChoices: Story = {
  name: 'Validation - without min-choices every choice must be ordered',
  render: () => formTemplate(),
  play: async ({ canvasElement, step }) => {
    const { interaction, drop } = await getElements(canvasElement);

    await step('Candidate has ordered nothing: the response is not valid', async () => {
      expect(interaction.internals.validity.valid).toBe(false);
    });

    await step('Candidate orders two of the three choices: still not valid', async () => {
      await drop('Choice B', 0);
      await drop('Choice A', 1);
      expect(interaction.internals.validity.valid).toBe(false);
    });

    await step('Candidate orders the third choice: the response is valid', async () => {
      await drop('Choice C', 2);
      expect(interaction.internals.validity.valid).toBe(true);
    });

    await step('The interaction writes no association attributes onto itself', async () => {
      expect(interaction.hasAttribute('min-associations')).toBe(false);
      expect(interaction.hasAttribute('max-associations')).toBe(false);
    });
  }
};

export const MaxChoicesNeedsMinChoices: Story = {
  name: 'Validation - max-choices without min-choices is ignored',
  render: () => formTemplate({ 'max-choices': 1 }),
  play: async ({ canvasElement, step }) => {
    const { interaction, drop, messageShown } = await getElements(canvasElement);

    await step('Candidate orders two choices (max-choices=1, no min-choices): no "too many" message', async () => {
      await drop('Choice A', 0);
      await drop('Choice B', 1);
      expect(messageShown()).toBe(false);
      expect(interaction.internals.validity.valid).toBe(false);
    });

    await step('Candidate orders all three: the response is valid', async () => {
      await drop('Choice C', 2);
      expect(interaction.internals.validity.valid).toBe(true);
    });
  }
};

export const AssociationAttributesAreNotRead: Story = {
  name: 'Validation - min-associations and max-associations do not set the bounds of an order',
  render: () => formTemplate({ 'min-associations': 1, 'max-associations': 1 }),
  play: async ({ canvasElement, step }) => {
    const { interaction, drop, messageShown } = await getElements(canvasElement);

    await step('Candidate orders one choice (min-associations=1): not valid, all three are needed', async () => {
      await drop('Choice A', 0);
      expect(interaction.internals.validity.valid).toBe(false);
    });

    await step('Candidate orders a second (max-associations=1): no "too many" message', async () => {
      await drop('Choice B', 1);
      expect(messageShown()).toBe(false);
    });
  }
};

export const MinSelectionsMessage: Story = {
  name: 'Validation - too few shows data-min-selections-message, not the association message',
  render: () =>
    formTemplate({
      'min-choices': 2,
      'data-min-associations-message': 'Association message',
      'data-min-selections-message': 'Order at least two drivers.'
    }),
  play: async ({ canvasElement }) => {
    const { form, drop, messageText } = await getElements(canvasElement);

    await drop('Choice A', 0);
    form.requestSubmit();
    expect(messageText()).toBe('Order at least two drivers.');
  }
};
