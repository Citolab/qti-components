import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiOrderInteraction } from '../qti-order-interaction';

type Story = StoryObj<QtiOrderInteraction>;

/**
 * ## Accessibility Stories
 *
 * The order works without a pointer. Enter (or Space) on a choice in the bank puts it at the end of
 * the list. On a card in the list, Space lifts it, the arrow keys move it one place, Space or Enter
 * drops it and Escape puts the list back as it was; Delete takes it out of the list. Each step is
 * announced in a polite live region (plans/qti-decisions.md Q-40, amended 2026-12-21).
 */
const meta: Meta<QtiOrderInteraction> = {
  component: 'qti-order-interaction',
  title: 'Interactions/Order/A11y',
  tags: ['iol']
};
export default meta;

const template = () => html`
  <qti-order-interaction data-testid="interaction" response-identifier="RESPONSE" orientation="vertical">
    <qti-simple-choice identifier="A">Choice A</qti-simple-choice>
    <qti-simple-choice identifier="B">Choice B</qti-simple-choice>
    <qti-simple-choice identifier="C">Choice C</qti-simple-choice>
  </qti-order-interaction>
`;

const settle = async (interaction: QtiOrderInteraction) => {
  await interaction.updateComplete;
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

const setup = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  const interaction = canvas.getByTestId<QtiOrderInteraction>('interaction');
  await settle(interaction);
  const list = within(interaction).getByShadowRole('region');
  const status = within(interaction).getByShadowRole('status');
  const order = () =>
    // query-exception: which choice stands where in the list; the order is not in any accessible name.
    Array.from(list.querySelectorAll('[identifier]')).map(card => card.getAttribute('identifier'));
  const card = (text: string) => within(list).getByShadowText(text);
  const press = async (keys: string) => {
    await userEvent.keyboard(keys);
    await settle(interaction);
  };
  /** Every choice into the list, in bank order, with Enter. */
  const fillList = async () => {
    for (const text of ['Choice A', 'Choice B', 'Choice C']) {
      canvas.getByText(text).focus();
      await press('{Enter}');
    }
  };
  return { canvas, interaction, order, card, status, press, fillList };
};

export const KeyboardAddsToTheList: Story = {
  name: 'Keyboard: Enter on a choice puts it at the end of the list',
  render: template,
  play: async ({ canvasElement, step }) => {
    const { canvas, interaction, order, card, status, press } = await setup(canvasElement);

    await step('Candidate tabs to B and presses Enter: B is first in the list, and focus moves with it', async () => {
      await userEvent.tab();
      await userEvent.tab();
      expect(canvas.getByText('Choice B')).toHaveFocus();
      await press('{Enter}');
      expect(order()).toEqual(['B']);
      expect(interaction.response).toBe('B');
      expect(interaction.shadowRoot?.activeElement).toBe(card('Choice B'));
      await waitFor(() => expect(status).toHaveTextContent('Choice B, 1 of 1'));
    });
  }
};

export const KeyboardMovesACard: Story = {
  name: 'Keyboard: Space lifts a card, the arrows move it, Space drops it',
  render: template,
  play: async ({ canvasElement, step }) => {
    const { interaction, order, card, status, press, fillList } = await setup(canvasElement);
    await fillList();
    expect(order()).toEqual(['A', 'B', 'C']);

    await step('Candidate lifts A with Space: it is announced with its place', async () => {
      card('Choice A').focus();
      await press(' ');
      expect(card('Choice A').matches(':state(selected)')).toBe(true);
      await waitFor(() => expect(status).toHaveTextContent('Choice A lifted, 1 of 3'));
    });

    await step('Candidate presses the down arrow twice: A moves to third place, announced each time', async () => {
      await press('{ArrowDown}');
      await waitFor(() => expect(status).toHaveTextContent('Choice A, 2 of 3'));
      await press('{ArrowDown}');
      expect(order()).toEqual(['B', 'C', 'A']);
      await waitFor(() => expect(status).toHaveTextContent('Choice A, 3 of 3'));
      expect(interaction.shadowRoot?.activeElement).toBe(card('Choice A'));
    });

    await step('Candidate drops it with Space: the response is B, C, A', async () => {
      await press(' ');
      expect(interaction.response).toBe('B,C,A');
      expect(card('Choice A').matches(':state(selected)')).toBe(false);
      await waitFor(() => expect(status).toHaveTextContent('Choice A dropped, 3 of 3'));
    });
  }
};

export const EscapeRestoresTheOrder: Story = {
  name: 'Keyboard: Escape puts the list back as it was before the lift',
  render: template,
  play: async ({ canvasElement, step }) => {
    const { interaction, order, card, press, fillList } = await setup(canvasElement);
    await fillList();

    await step('Candidate lifts C, moves it up twice, then presses Escape: the order is A, B, C again', async () => {
      card('Choice C').focus();
      await press(' ');
      await press('{ArrowUp}{ArrowUp}');
      await settle(interaction);
      expect(order()).toEqual(['C', 'A', 'B']);
      await press('{Escape}');
      await settle(interaction);
      expect(order()).toEqual(['A', 'B', 'C']);
      expect(interaction.response).toBe('A,B,C');
    });
  }
};

export const DeleteTakesACardOut: Story = {
  name: 'Keyboard: Delete takes a card out of the list, and focus goes to the choice',
  render: template,
  play: async ({ canvasElement, step }) => {
    const { canvas, interaction, order, card, press, fillList } = await setup(canvasElement);
    await fillList();

    await step('Candidate presses Delete on B: the response is A, C and focus is on B in the choices', async () => {
      card('Choice B').focus();
      await press('{Delete}');
      expect(order()).toEqual(['A', 'C']);
      expect(interaction.response).toBe('A,C');
      await waitFor(() => expect(canvas.getByText('Choice B')).toHaveFocus());
    });
  }
};
