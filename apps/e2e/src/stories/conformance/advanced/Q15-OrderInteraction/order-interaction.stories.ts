import { expect } from 'storybook/test';
import { fireEvent } from 'storybook/test';

import { getItemByUri } from '@qti-components/loader';

import drag from '../../../../../../../tools/testing/drag';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiOrderInteraction } from '@qti-components/interactions';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

const meta: Meta<QtiAssessmentItem> = {
  title: 'Testing/Conformance/advanced/Q15 - Order Interaction',
  beforeEach: async () => {}
};
export default meta;

const getElements = (canvasElement: HTMLElement) => {
  const assessmentItem = (canvasElement.querySelector('qti-assessment-item') ||
    canvasElement.querySelector('qti-item qti-assessment-item')) as QtiAssessmentItem;
  const orderInteraction = assessmentItem.querySelector('qti-order-interaction') as QtiOrderInteraction;
  const choiceA = orderInteraction.querySelector('qti-simple-choice[identifier="A"]') as HTMLElement;
  const choiceB = orderInteraction.querySelector('qti-simple-choice[identifier="B"]') as HTMLElement;
  const choiceC = orderInteraction.querySelector('qti-simple-choice[identifier="C"]') as HTMLElement;
  return { assessmentItem, orderInteraction, choiceA, choiceB, choiceC };
};

/** The order's one list. */
const getList = (orderInteraction: QtiOrderInteraction) =>
  orderInteraction.shadowRoot?.querySelector(`[part~='drop']`) as HTMLElement;

/** Just below the last card in the list, inside its reach: a choice dropped there goes to the end. */
const endOfList = (orderInteraction: QtiOrderInteraction) => {
  const rect = getList(orderInteraction).getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.bottom + 40 };
};

/** A choice's card in the list. */
const cardInList = (orderInteraction: QtiOrderInteraction, identifier: string) =>
  getList(orderInteraction).querySelector(`[identifier="${identifier}"]`) as HTMLElement;

const getResponse = (assessmentItem: QtiAssessmentItem) =>
  assessmentItem.variables.find(v => v.identifier === 'RESPONSE')?.value;

const loader = async () => ({
  xml: await getItemByUri('/assets/qti-item/order-interaction.xml')
});

const settle = async () => {
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

// Q15-L1-D1: No choices ordered → RESPONSE is NULL
export const Q15_L1_D1: Story = {
  name: 'Q15-L1-D1',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem } = getElements(canvasElement);
    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toBeNull();
  },
  loaders: [loader]
};

// Q15-L1-D2: Order A, B, C → RESPONSE is ['A', 'B', 'C']
export const Q15_L1_D2: Story = {
  name: 'Q15-L1-D2',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA, choiceB, choiceC } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceA, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceB, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceC, { to: endOfList(orderInteraction), duration: 300 });

    assessmentItem.processResponse();
    expect(Array.isArray(getResponse(assessmentItem))).toBe(true);
    expect(getResponse(assessmentItem)).toEqual(['A', 'B', 'C']);
  },
  loaders: [loader]
};

// Q15-L1-D3: Order C, B, A → RESPONSE is ['C', 'B', 'A']
export const Q15_L1_D3: Story = {
  name: 'Q15-L1-D3',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA, choiceB, choiceC } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceC, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceB, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceA, { to: endOfList(orderInteraction), duration: 300 });

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['C', 'B', 'A']);
  },
  loaders: [loader]
};

// Q15-L1-D4: Order B, A, C → RESPONSE is ['B', 'A', 'C']
export const Q15_L1_D4: Story = {
  name: 'Q15-L1-D4',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA, choiceB, choiceC } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceB, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceA, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceC, { to: endOfList(orderInteraction), duration: 300 });

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['B', 'A', 'C']);
  },
  loaders: [loader]
};

// Q15-L1-D5: Order A, C, B → RESPONSE is ['A', 'C', 'B']
export const Q15_L1_D5: Story = {
  name: 'Q15-L1-D5',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA, choiceB, choiceC } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceA, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceC, { to: endOfList(orderInteraction), duration: 300 });
    await drag(choiceB, { to: endOfList(orderInteraction), duration: 300 });

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['A', 'C', 'B']);
  },
  loaders: [loader]
};

// Q15-L1-D6: A into the list, back to the choices, into the list again => ['A']. The list has no
// open slots, so the order keeps no interaction state (plans/qti-decisions.md Q-1, amended; Q-73).
export const Q15_L1_D6: Story = {
  name: 'Q15-L1-D6',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceA, { to: endOfList(orderInteraction), duration: 300, steps: 30 });
    await settle();

    await drag(cardInList(orderInteraction, 'A'), { to: choiceA, duration: 300, steps: 30 });
    await settle();
    expect(cardInList(orderInteraction, 'A')).toBeNull();

    await drag(choiceA, { to: endOfList(orderInteraction), duration: 300, steps: 30 });
    await settle();

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['A']);
    expect(assessmentItem.state?.RESPONSE ?? null).toBeNull();
  },
  loaders: [loader]
};

// Q15-L1-D7: A, B, C into the list, then A dragged below C => ['B', 'C', 'A']: the others move up
export const Q15_L1_D7: Story = {
  name: 'Q15-L1-D7',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA, choiceB, choiceC } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceA, { to: endOfList(orderInteraction), duration: 300, steps: 30 });
    await drag(choiceB, { to: endOfList(orderInteraction), duration: 300, steps: 30 });
    await drag(choiceC, { to: endOfList(orderInteraction), duration: 300, steps: 30 });
    await settle();

    await drag(cardInList(orderInteraction, 'A'), { to: endOfList(orderInteraction), duration: 300, steps: 30 });
    await settle();

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['B', 'C', 'A']);
  },
  loaders: [loader]
};

// Q15-L1-D8: Default mode shows inline validation message on processResponse for invalid state
export const Q15_L1_D8: Story = {
  name: 'Q15-L1-D8',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    orderInteraction.setAttribute('min-choices', '1');
    orderInteraction.setAttribute('data-min-selections-message', 'Please place at least one driver.');

    assessmentItem.processResponse();

    const validationMessage = orderInteraction.shadowRoot?.querySelector('#validation-message') as HTMLElement;
    expect((orderInteraction as any).internals.validity.valid).toBe(false);
    expect(validationMessage).toBeTruthy();
    expect(validationMessage.textContent).toContain('Please place at least one driver.');
    expect(validationMessage.style.display).toBe('block');
  },
  loaders: [loader]
};

// Q15-L1-D9: validationDisplayMode='none' suppresses inline message while keeping invalid state
export const Q15_L1_D9: Story = {
  name: 'Q15-L1-D9',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    // Set straight on the interaction: there is no config provider above it in this story, so
    // nothing overwrites it. See Interaction.configContext.
    orderInteraction.configContext = {
      ...(orderInteraction.configContext ?? {}),
      validationDisplayMode: 'none'
    };

    orderInteraction.setAttribute('min-choices', '1');
    orderInteraction.setAttribute('data-min-selections-message', 'Please place at least one driver.');

    assessmentItem.processResponse();

    const validationMessage = orderInteraction.shadowRoot?.querySelector('#validation-message') as HTMLElement;
    expect((orderInteraction as any).internals.validity.valid).toBe(false);
    expect(validationMessage).toBeTruthy();
    expect(validationMessage.textContent).toBe('');
    expect(validationMessage.style.display).toBe('none');

    fireEvent.blur(orderInteraction);
  },
  loaders: [loader]
};
