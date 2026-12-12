import { html } from 'lit';
import { expect, fn, waitFor } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import drag from '../../../../../tools/testing/drag';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiOrderInteraction } from '../qti-order-interaction';
import type { QtiTest, QtiTestState } from '@qti-components/test';

type Story = StoryObj<QtiOrderInteraction>;

/**
 * ## API Stories
 *
 * The order's response is QTI's: the placed identifiers in slot order, with no gaps. Where the
 * candidate left a slot open, the positions are the order's interaction state, which the item keeps
 * under the response identifier (`item.state`, `interactionState` in a test's `DeliveryState`). A
 * restore reads the positions from that state; a 9.x state has none and keeps its gaps in the stored
 * response (`['', '', 'A']`), which still restores with them (plans/qti-decisions.md Q-1).
 */
const meta: Meta<QtiOrderInteraction> = {
  component: 'qti-order-interaction',
  title: 'Interactions/Order/API',
  tags: ['api']
};
export default meta;

const item = () => html`
  <qti-assessment-item identifier="order-gaps" title="Order gaps" adaptive="false" time-dependent="false">
    <qti-response-declaration identifier="RESPONSE" cardinality="ordered" base-type="identifier">
    </qti-response-declaration>
    <qti-item-body>
      <qti-order-interaction
        data-testid="order-interaction"
        response-identifier="RESPONSE"
        orientation="horizontal"
        min-choices="1"
      >
        <qti-simple-choice identifier="A">Choice A</qti-simple-choice>
        <qti-simple-choice identifier="B">Choice B</qti-simple-choice>
        <qti-simple-choice identifier="C">Choice C</qti-simple-choice>
      </qti-order-interaction>
    </qti-item-body>
  </qti-assessment-item>
`;

type ResponseDetail = { response: string[]; state?: string | null };

const setup = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  // query-exception: the item is the scaffold the stories restore through; it has no role or name.
  const assessmentItem = canvasElement.querySelector('qti-assessment-item') as unknown as QtiAssessmentItem;
  const interaction = canvas.getByTestId<QtiOrderInteraction>('order-interaction');
  await interaction.updateComplete;
  const drops = canvas.queryAllByShadowRole('region');
  const slots = () =>
    drops.map(drop =>
      // query-exception: which identifier sits in which slot; an open slot has no text or role.
      Array.from(drop.querySelectorAll('[identifier]'))
        .map(chip => chip.getAttribute('identifier'))
        .join(' ')
    );
  const events = fn((e: CustomEvent<ResponseDetail>) => e.detail);
  interaction.addEventListener('qti-interaction-response', events as unknown as EventListener);
  const lastEvent = () => events.mock.calls.at(-1)?.[0].detail;
  return { canvas, assessmentItem, interaction, drops, slots, lastEvent };
};

const settle = async (interaction: QtiOrderInteraction) => {
  await interaction.updateComplete;
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

const dragTo = async (interaction: QtiOrderInteraction, element: Element, to: Element) => {
  await drag(element, { to, steps: 30, duration: 350 });
  await settle(interaction);
};

const restoredResponse = (value: string[]) => [
  { identifier: 'RESPONSE', type: 'response' as const, cardinality: 'ordered' as const, baseType: 'identifier', value }
];

/** A choice left in the last slot gives the response `['A']`; the positions go to the state. */
export const GapIsInteractionState: Story = {
  name: 'A gap is interaction state, not response',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { canvas, interaction, drops, slots, lastEvent } = await setup(canvasElement);

    await step('Place A in the last slot', async () => {
      await dragTo(interaction, canvas.getByText('Choice A'), drops[2]);
      expect(slots()).toEqual(['', '', 'A']);
    });

    await step('The response has no gaps; the state holds the positions', async () => {
      expect(lastEvent()?.response).toEqual(['A']);
      expect(lastEvent()?.state).toBe('["","","A"]');
      expect(interaction.response).toBe('A');
    });
  }
};

/** Closing the gap clears the positions; the choice stays where it was put. */
export const ClosingAGapClearsTheState: Story = {
  name: 'Closing a gap clears the state and keeps the placement',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { canvas, interaction, drops, slots, lastEvent } = await setup(canvasElement);

    await step('Place A in the last slot', async () => {
      await dragTo(interaction, canvas.getByText('Choice A'), drops[2]);
      expect(slots()).toEqual(['', '', 'A']);
    });

    await step('Move A to the first slot', async () => {
      const placedA = await within(drops[2]).findByShadowText('Choice A');
      await dragTo(interaction, placedA, drops[0]);
      await settle(interaction);
      expect(slots()).toEqual(['A', '', '']);
      expect(lastEvent()?.response).toEqual(['A']);
      expect(lastEvent()?.state).toBeNull();
    });

    await step('Open the gap again', async () => {
      const placedA = await within(drops[0]).findByShadowText('Choice A');
      await dragTo(interaction, placedA, drops[1]);
      await settle(interaction);
      expect(slots()).toEqual(['', 'A', '']);
      expect(lastEvent()?.state).toBe('["","A",""]');
    });
  }
};

/** A restore gives the response, then the state, as `qti-test` does: the gap comes back. */
export const RestoreFromState: Story = {
  name: 'Restore: positions come from the state',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { assessmentItem, interaction, slots } = await setup(canvasElement);

    await step('Restore response and state', async () => {
      assessmentItem.variables = restoredResponse(['B', 'A']);
      assessmentItem.state = { RESPONSE: '["B","","A"]' };
      await waitFor(() => expect(slots()).toEqual(['B', '', 'A']));
      expect(interaction.response).toBe('B,A');
    });
  }
};

/** A state whose choices are not the response's is not this response's: the response wins. */
export const StaleStateIsIgnored: Story = {
  name: 'Restore: a state that does not match the response is ignored',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { assessmentItem, slots } = await setup(canvasElement);

    await step('Restore a response with a state for other choices', async () => {
      assessmentItem.state = { RESPONSE: '["","","A"]' };
      assessmentItem.variables = restoredResponse(['A', 'B']);
      await waitFor(() => expect(slots()).toEqual(['A', 'B', '']));
    });
  }
};

/** A 9.x state has no interaction state: its stored response keeps the gaps, and they come back. */
export const RestoreNineXResponse: Story = {
  name: 'Restore: a 9.x response with gaps keeps them',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { canvas, assessmentItem, interaction, drops, slots, lastEvent } = await setup(canvasElement);

    await step('Restore the 9.x response', async () => {
      assessmentItem.variables = restoredResponse(['', '', 'A']);
      await waitFor(() => expect(slots()).toEqual(['', '', 'A']));
      expect(interaction.response).toBe('A');
    });

    await step('The next drag saves the response without gaps and the positions as state', async () => {
      await dragTo(interaction, canvas.getByText('Choice B'), drops[0]);
      expect(slots()).toEqual(['B', '', 'A']);
      expect(lastEvent()?.response).toEqual(['B', 'A']);
      expect(lastEvent()?.state).toBe('["B","","A"]');
    });
  }
};

const savedOrder = (value: string[], state?: Record<string, string>): QtiTestState => ({
  version: 1,
  test: {
    items: [{ identifier: 'ITM-order', variables: [{ identifier: 'RESPONSE', type: 'response', value }], state }],
    outcomes: []
  },
  session: { navItemRefId: 'ITM-order' }
});

/** Resumes a test on its order item; the test hands the item its variables, then its state. */
const resumeOrder = async (canvasElement: HTMLElement, saved: QtiTestState) => {
  canvasElement.innerHTML = '';
  const test = document.createElement('qti-test') as QtiTest;
  test.setAttribute('src', '/assets/qti-test-package/assessment.xml');
  test.append(document.createElement('test-container'));
  test.state = saved;
  canvasElement.append(test);
  const drops = await waitFor(
    async () => {
      const found = await within(canvasElement).findAllByShadowRole('region', {}, { timeout: 15000 });
      expect(found).toHaveLength(3);
      return found;
    },
    { timeout: 15000 }
  );
  return () =>
    drops.map(drop =>
      // query-exception: which identifier sits in which slot; an open slot has no text or role.
      Array.from(drop.querySelectorAll('[identifier]'))
        .map(chip => chip.getAttribute('identifier'))
        .join(' ')
    );
};

/** A resumed `qti-test` shows the open slots again, from its saved state or a 9.x response. */
export const ResumeThroughQtiTest: Story = {
  name: 'Restore: a resumed test keeps the open slots',
  render: () => html``,
  parameters: { testTimeout: 60000 },
  play: async ({ canvasElement, step }) => {
    await step("From the interaction state in the test's state", async () => {
      const slots = await resumeOrder(canvasElement, savedOrder(['DriverA'], { RESPONSE: '["","","DriverA"]' }));
      await waitFor(() => expect(slots()).toEqual(['', '', 'DriverA']));
    });

    await step('From a 9.x response with gaps', async () => {
      const slots = await resumeOrder(canvasElement, savedOrder(['', 'DriverB', '']));
      await waitFor(() => expect(slots()).toEqual(['', 'DriverB', '']));
    });
  }
};
