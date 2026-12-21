import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import drag from '../../../../../tools/testing/drag';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiOrderInteraction } from '../qti-order-interaction';

type Story = StoryObj<QtiOrderInteraction>;

/**
 * ## Behavior Stories
 *
 * The candidate drags choices from the bank into one list and orders them there. While a card is
 * dragged over the list the other cards make room, so the new order shows before the release. A
 * card released outside the list goes back where it came from; a card from the list released over
 * the bank leaves the list. A tap picks a card and a second tap places it.
 */
const meta: Meta<QtiOrderInteraction> = {
  component: 'qti-order-interaction',
  title: 'Interactions/Order/Behavior',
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
  /** The choices in the list, top to bottom. */
  const order = () =>
    // query-exception: which choice stands where in the list; the order is not in any accessible name.
    Array.from(list.querySelectorAll('[identifier]')).map(card => card.getAttribute('identifier'));
  /** A card in the list, by its text. */
  const card = (text: string) => within(list).getByShadowText(text);
  /** The choice in the bank, by its text. */
  const choice = (text: string) => canvas.getByText(text);
  /** Just below the last card, inside the list's reach: a card dropped there goes to the end. */
  const end = () => {
    const rect = list.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.bottom + 40 };
  };
  /** The top edge of a card: a card dropped there goes before it. */
  const above = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + 2 };
  };
  const fillList = async () => {
    for (const text of ['Choice A', 'Choice B', 'Choice C']) {
      await drag(choice(text), { to: end() });
      await settle(interaction);
    }
  };
  return { canvas, interaction, list, order, card, choice, end, above, fillList };
};

export const DragIntoTheList: Story = {
  name: 'Drag: choices dragged into the list are the response, in list order',
  render: () => template(),
  play: async ({ canvasElement, step }) => {
    const { interaction, order, choice, end } = await setup(canvasElement);

    await step('Nothing is in the list yet: there is no response', async () => {
      expect(order()).toEqual([]);
      expect(interaction.response).toBe('');
      expect(interaction.internals.validity.valid).toBe(false);
    });

    await step('Candidate drags B, then A, into the list: the response is B, A', async () => {
      await drag(choice('Choice B'), { to: end() });
      await settle(interaction);
      await drag(choice('Choice A'), { to: end() });
      await settle(interaction);
      expect(order()).toEqual(['B', 'A']);
      expect(interaction.response).toBe('B,A');
    });

    await step('The choices in the list leave an empty slot in the bank, so the bank keeps its place', async () => {
      expect(choice('Choice A').matches(':state(used)')).toBe(true);
      expect(choice('Choice C').matches(':state(used)')).toBe(false);
    });

    await step('Candidate drags C in as well: every choice is ordered and the response is valid', async () => {
      await drag(choice('Choice C'), { to: end() });
      await settle(interaction);
      expect(order()).toEqual(['B', 'A', 'C']);
      expect(interaction.internals.validity.valid).toBe(true);
    });
  }
};

export const LiveReorder: Story = {
  name: 'Drag: the list makes room while a card is held over it, before the release',
  render: () => template(),
  play: async ({ canvasElement, step }) => {
    const { interaction, order, card, above, fillList } = await setup(canvasElement);
    await fillList();

    await step('Candidate holds C over the top of A: C already stands first, as a placeholder', async () => {
      await drag(card('Choice C'), {
        to: above(card('Choice A')),
        beforeRelease: () => {
          expect(order()).toEqual(['C', 'A', 'B']);
          expect(card('Choice C').matches(':state(lifted)')).toBe(true);
          // The response changes on the release, not while the card is held.
          expect(interaction.response).toBe('A,B,C');
        }
      });
      await settle(interaction);
    });

    await step('Candidate releases: the response is C, A, B', async () => {
      expect(order()).toEqual(['C', 'A', 'B']);
      expect(interaction.response).toBe('C,A,B');
      expect(card('Choice C').matches(':state(lifted)')).toBe(false);
    });
  }
};

export const ReleaseOutsideTheList: Story = {
  name: 'Drag: a card released outside the list goes back to its place',
  render: () => template(),
  play: async ({ canvasElement, step }) => {
    const { interaction, list, order, card, fillList } = await setup(canvasElement);
    await fillList();

    await step('Candidate drags C far below the list and lets go: the list is A, B, C again', async () => {
      const rect = list.getBoundingClientRect();
      await drag(card('Choice C'), {
        to: { x: rect.left + rect.width / 2, y: rect.bottom + 200 },
        beforeRelease: () => {
          // Out of the list's reach, the placeholder is back where the card came from.
          expect(order()).toEqual(['A', 'B', 'C']);
        }
      });
      await settle(interaction);
      expect(order()).toEqual(['A', 'B', 'C']);
      expect(interaction.response).toBe('A,B,C');
    });
  }
};

export const EscapeCancelsADrag: Story = {
  name: 'Drag: Escape during a drag puts the card back',
  render: () => template(),
  play: async ({ canvasElement, step }) => {
    const { interaction, order, card, above, fillList } = await setup(canvasElement);
    await fillList();

    await step('Candidate holds C over A, presses Escape and lets go: nothing changes', async () => {
      await drag(card('Choice C'), { to: above(card('Choice A')), beforeRelease: () => 'cancel' });
      await settle(interaction);
      expect(order()).toEqual(['A', 'B', 'C']);
      expect(interaction.response).toBe('A,B,C');
    });
  }
};

export const DragBackToTheBank: Story = {
  name: 'Drag: a card dragged back to the choices leaves the list',
  render: () => template(),
  play: async ({ canvasElement, step }) => {
    const { interaction, order, card, choice, fillList } = await setup(canvasElement);
    await fillList();

    await step('Candidate drags B back onto its empty slot in the bank: the response is A, C', async () => {
      await drag(card('Choice B'), { to: choice('Choice B') });
      await settle(interaction);
      expect(order()).toEqual(['A', 'C']);
      expect(interaction.response).toBe('A,C');
    });

    await step('B is a choice in the bank again', async () => {
      expect(choice('Choice B').matches(':state(used)')).toBe(false);
    });
  }
};

export const TapToPlace: Story = {
  name: 'Tap: a tap picks a card, a second tap places it',
  render: () => template(),
  play: async ({ canvasElement, step }) => {
    const { interaction, list, order, card, choice } = await setup(canvasElement);

    await step('Candidate taps A: it is selected, and the list lights up', async () => {
      await userEvent.click(choice('Choice A'));
      expect(choice('Choice A').matches(':state(selected)')).toBe(true);
    });

    await step('Candidate taps the list: A goes into it', async () => {
      await userEvent.click(list);
      await settle(interaction);
      expect(order()).toEqual(['A']);
      expect(interaction.response).toBe('A');
    });

    await step('With A, B and C in the list, candidate taps C, then the top half of A: C goes first', async () => {
      await userEvent.click(choice('Choice B'));
      await userEvent.click(list);
      await settle(interaction);
      await userEvent.click(choice('Choice C'));
      await userEvent.click(list);
      await settle(interaction);
      expect(order()).toEqual(['A', 'B', 'C']);

      await userEvent.click(card('Choice C'));
      const a = card('Choice A').getBoundingClientRect();
      await userEvent.pointer({
        keys: '[MouseLeft]',
        target: card('Choice A'),
        coords: { clientX: a.left + 8, clientY: a.top + 3 }
      });
      await settle(interaction);
      expect(order()).toEqual(['C', 'A', 'B']);
      expect(interaction.response).toBe('C,A,B');
    });
  }
};

export const FullListRefuses: Story = {
  name: 'Drag: a list that stops at max-choices refuses another choice',
  render: () => html`
    <qti-order-interaction
      data-testid="interaction"
      response-identifier="RESPONSE"
      orientation="vertical"
      min-choices="1"
      max-choices="2"
      .configContext=${{ disableAtMaxChoices: true }}
    >
      <qti-simple-choice identifier="A">Choice A</qti-simple-choice>
      <qti-simple-choice identifier="B">Choice B</qti-simple-choice>
      <qti-simple-choice identifier="C">Choice C</qti-simple-choice>
    </qti-order-interaction>
  `,
  play: async ({ canvasElement, step }) => {
    const { interaction, list, order, choice, end } = await setup(canvasElement);

    await step('Candidate drags A and B in (max-choices=2): the list is full', async () => {
      await drag(choice('Choice A'), { to: end() });
      await settle(interaction);
      await drag(choice('Choice B'), { to: end() });
      await settle(interaction);
      await waitFor(() => expect(list.getAttribute('part')).toContain('full'));
    });

    await step('Candidate drags C to the list: it goes back to the choices', async () => {
      await drag(choice('Choice C'), { to: end() });
      await settle(interaction);
      expect(order()).toEqual(['A', 'B']);
      expect(interaction.response).toBe('A,B');
      expect(choice('Choice C').matches(':state(used)')).toBe(false);
    });
  }
};

export const DisabledBlocksDragging: Story = {
  name: 'State: a disabled order takes no drag',
  render: () => html`
    <qti-order-interaction data-testid="interaction" response-identifier="RESPONSE" disabled>
      <qti-simple-choice identifier="A">Choice A</qti-simple-choice>
      <qti-simple-choice identifier="B">Choice B</qti-simple-choice>
    </qti-order-interaction>
  `,
  play: async ({ canvasElement, step }) => {
    const { interaction, order, choice, end } = await setup(canvasElement);

    await step('Candidate drags A to the list: nothing happens', async () => {
      await drag(choice('Choice A'), { to: end() });
      await settle(interaction);
      expect(order()).toEqual([]);
      expect(interaction.response).toBe('');
    });
  }
};
