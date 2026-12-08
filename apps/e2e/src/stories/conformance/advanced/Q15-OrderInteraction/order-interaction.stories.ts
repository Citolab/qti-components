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

const getDropZone = (orderInteraction: QtiOrderInteraction, index: number) =>
  orderInteraction.shadowRoot?.querySelector(`[part~='drop'][identifier="droplist${index}"]`) as HTMLElement;

const getResponse = (assessmentItem: QtiAssessmentItem) =>
  assessmentItem.variables.find(v => v.identifier === 'RESPONSE')?.value;

const loader = async () => ({
  xml: await getItemByUri('/assets/qti-conformance/Advanced/Q15/order-interaction.xml')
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

    await drag(choiceA, { to: getDropZone(orderInteraction, 0), duration: 300 });
    await drag(choiceB, { to: getDropZone(orderInteraction, 1), duration: 300 });
    await drag(choiceC, { to: getDropZone(orderInteraction, 2), duration: 300 });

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

    await drag(choiceC, { to: getDropZone(orderInteraction, 0), duration: 300 });
    await drag(choiceB, { to: getDropZone(orderInteraction, 1), duration: 300 });
    await drag(choiceA, { to: getDropZone(orderInteraction, 2), duration: 300 });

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

    await drag(choiceB, { to: getDropZone(orderInteraction, 0), duration: 300 });
    await drag(choiceA, { to: getDropZone(orderInteraction, 1), duration: 300 });
    await drag(choiceC, { to: getDropZone(orderInteraction, 2), duration: 300 });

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

    await drag(choiceA, { to: getDropZone(orderInteraction, 0), duration: 300 });
    await drag(choiceC, { to: getDropZone(orderInteraction, 1), duration: 300 });
    await drag(choiceB, { to: getDropZone(orderInteraction, 2), duration: 300 });

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['A', 'C', 'B']);
  },
  loaders: [loader]
};

// Q15-L1-D6: A -> slot0, then return to source, then A -> slot2 => ['A']; the open slots are the
// order's interaction state, not its response (plans/qti-decisions.md Q-1)
export const Q15_L1_D6: Story = {
  name: 'Q15-L1-D6',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceA, { to: getDropZone(orderInteraction, 0), duration: 300, steps: 30 });
    await settle();

    const placedA = getDropZone(orderInteraction, 0).querySelector('[identifier="A"]') as HTMLElement;
    await drag(placedA, { to: choiceA, duration: 300, steps: 30 });
    await settle();

    await drag(choiceA, { to: getDropZone(orderInteraction, 2), duration: 300, steps: 30 });
    await settle();

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['A']);
    expect(assessmentItem.state?.RESPONSE).toBe('["","","A"]');
  },
  loaders: [loader]
};

// Q15-L1-D7: A->0, B->1, C->2, then move A from 0 to 2 (occupied) => ['C','B','A'] via sortable swap
export const Q15_L1_D7: Story = {
  name: 'Q15-L1-D7',
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement }) => {
    const { assessmentItem, orderInteraction, choiceA, choiceB, choiceC } = getElements(canvasElement);
    await orderInteraction.updateComplete;

    await drag(choiceA, { to: getDropZone(orderInteraction, 0), duration: 300, steps: 30 });
    await drag(choiceB, { to: getDropZone(orderInteraction, 1), duration: 300, steps: 30 });
    await drag(choiceC, { to: getDropZone(orderInteraction, 2), duration: 300, steps: 30 });
    await settle();

    const placedA = getDropZone(orderInteraction, 0).querySelector('[identifier="A"]') as HTMLElement;
    await drag(placedA, { to: getDropZone(orderInteraction, 2), duration: 300, steps: 30 });
    await settle();

    assessmentItem.processResponse();
    expect(getResponse(assessmentItem)).toEqual(['C', 'B', 'A']);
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
