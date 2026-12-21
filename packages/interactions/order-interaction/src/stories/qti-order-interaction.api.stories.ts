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
 * The order's response is QTI's: the identifiers in the list, in order. The list has no open slots,
 * so the order keeps no interaction state of its own and clears any an earlier layout left. A stored
 * response with gaps (a 9.x state, `['', '', 'A']`) restores without them (plans/qti-decisions.md
 * Q-1, amended 2026-12-21).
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
  const list = canvas.getByShadowRole('region');
  const events = fn((e: CustomEvent<ResponseDetail>) => e.detail);
  interaction.addEventListener('qti-interaction-response', events as unknown as EventListener);
  const lastEvent = () => events.mock.calls.at(-1)?.[0].detail;
  return { canvas, assessmentItem, interaction, list, order: () => listOrder(list), lastEvent };
};

/** The identifiers in the list, top to bottom. */
const listOrder = (list: Element) =>
  // query-exception: which choice stands where in the list; the order is not in any accessible name.
  Array.from(list.querySelectorAll('[identifier]')).map(card => card.getAttribute('identifier'));

const settle = async (interaction: QtiOrderInteraction) => {
  await interaction.updateComplete;
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

/** Just below the last card, inside the list's reach: a choice dropped there goes to the end. */
const endOf = (list: Element) => {
  const rect = list.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.bottom + 40 };
};

const restoredResponse = (value: string[]) => [
  { identifier: 'RESPONSE', type: 'response' as const, cardinality: 'ordered' as const, baseType: 'identifier', value }
];

/** The response is the list, in order; the order keeps no interaction state of its own. */
export const ResponseIsTheList: Story = {
  name: 'The response is the list in order, with no interaction state',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { canvas, interaction, list, order, lastEvent } = await setup(canvasElement);

    await step('Candidate drags B, then A, into the list: the response is B, A', async () => {
      await drag(canvas.getByText('Choice B'), { to: endOf(list), steps: 30 });
      await settle(interaction);
      await drag(canvas.getByText('Choice A'), { to: endOf(list), steps: 30 });
      await settle(interaction);
      expect(order()).toEqual(['B', 'A']);
      expect(lastEvent()?.response).toEqual(['B', 'A']);
      expect(interaction.response).toBe('B,A');
    });

    await step('The order publishes no positions of its own: its state is cleared', async () => {
      expect(lastEvent()?.state).toBeNull();
    });
  }
};

/** A restored response is put back in the list, in its order. */
export const RestoreResponse: Story = {
  name: 'Restore: the list comes back in the stored order',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { assessmentItem, interaction, order } = await setup(canvasElement);

    await step('Restore the response B, A', async () => {
      assessmentItem.variables = restoredResponse(['B', 'A']);
      await waitFor(() => expect(order()).toEqual(['B', 'A']));
      expect(interaction.response).toBe('B,A');
    });
  }
};

/** A stored response with open slots (9.x, or the fixed-slot layout before 10.0) loses the gaps. */
export const RestoreResponseWithGaps: Story = {
  name: 'Restore: a stored response with gaps comes back without them',
  render: item,
  play: async ({ canvasElement, step }) => {
    const { assessmentItem, interaction, order } = await setup(canvasElement);

    await step("Restore the 9.x response ['', 'B', '', 'A'] with its old positions", async () => {
      assessmentItem.state = { RESPONSE: '["","B","","A"]' };
      assessmentItem.variables = restoredResponse(['', 'B', '', 'A']);
      await waitFor(() => expect(order()).toEqual(['B', 'A']));
      expect(interaction.response).toBe('B,A');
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
  const list = await within(canvasElement).findByShadowRole('region', {}, { timeout: 15000 });
  return () => listOrder(list);
};

/** A resumed `qti-test` puts the list back, from its saved response; old open slots are dropped. */
export const ResumeThroughQtiTest: Story = {
  name: 'Restore: a resumed test puts the list back',
  render: () => html``,
  parameters: { testTimeout: 60000 },
  play: async ({ canvasElement, step }) => {
    await step('From a saved response with the old positions as state', async () => {
      const order = await resumeOrder(canvasElement, savedOrder(['DriverA'], { RESPONSE: '["","","DriverA"]' }));
      await waitFor(() => expect(order()).toEqual(['DriverA']), { timeout: 15000 });
    });

    await step('From a 9.x response with gaps', async () => {
      const order = await resumeOrder(canvasElement, savedOrder(['', 'DriverB', '']));
      await waitFor(() => expect(order()).toEqual(['DriverB']), { timeout: 15000 });
    });
  }
};
