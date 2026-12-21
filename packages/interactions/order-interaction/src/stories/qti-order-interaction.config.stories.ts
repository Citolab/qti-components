import { html } from 'lit';
import { expect } from 'storybook/test';
import { within } from 'shadow-dom-testing-library';

import drag from '../../../../../tools/testing/drag';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiSimpleChoice } from '@qti-components/interactions-core/elements/qti-simple-choice';
import type { QtiOrderInteraction } from '../qti-order-interaction';

type Story = StoryObj<QtiOrderInteraction>;

const meta: Meta<QtiOrderInteraction> = {
  component: 'qti-order-interaction',
  title: 'Interactions/Order/Config Context',
  tags: ['configuration', 'specific', 'iol']
};
export default meta;

/** A point at the end of the list: a choice dropped there goes after the ones already in it. */
const endOf = (list: HTMLElement) => {
  const rect = list.getBoundingClientRect();
  // Just below the last card, inside the list's reach: past every card however the list grows.
  return { x: rect.left + rect.width / 2, y: rect.bottom + 40 };
};

const settle = async (interaction: QtiOrderInteraction) => {
  await interaction.updateComplete;
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

export const DisableAfterMaxReachedEnabledViaConfigProvider: Story = {
  name: 'Config Wrapper: disableAtMaxChoices = true',
  render: () => html`
    <qti-order-interaction
      data-testid="interaction"
      response-identifier="RESPONSE"
      min-choices="1"
      max-choices="2"
      .configContext=${{ disableAtMaxChoices: true }}
    >
      <qti-simple-choice identifier="A">Choice A</qti-simple-choice>
      <qti-simple-choice identifier="B">Choice B</qti-simple-choice>
      <qti-simple-choice identifier="C">Choice C</qti-simple-choice>
    </qti-order-interaction>
  `,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const interaction = canvas.getByTestId<QtiOrderInteraction>('interaction');
    await settle(interaction);

    const choiceA = canvas.getByText<QtiSimpleChoice>('Choice A');
    const choiceB = canvas.getByText<QtiSimpleChoice>('Choice B');
    const drops = canvas.queryAllByShadowRole('region');

    await drag(choiceA, { to: endOf(drops[0]) });
    await settle(interaction);
    await drag(choiceB, { to: endOf(drops[0]) });
    await settle(interaction);

    // The list is full at max-choices: it refuses a third choice, which goes back to the choices.
    expect(drops[0].hasAttribute('disabled')).toBe(true);
    await drag(canvas.getByText<QtiSimpleChoice>('Choice C'), { to: endOf(drops[0]) });
    await settle(interaction);
    expect(interaction.response).toBe('A,B');
  }
};

export const DisableAfterMaxReachedDisabledViaConfigProvider: Story = {
  name: 'Config Wrapper: disableAtMaxChoices = false',
  render: () => html`
    <qti-order-interaction
      data-testid="interaction"
      response-identifier="RESPONSE"
      min-choices="1"
      max-choices="2"
      .configContext=${{ disableAtMaxChoices: false }}
    >
      <qti-simple-choice identifier="A">Choice A</qti-simple-choice>
      <qti-simple-choice identifier="B">Choice B</qti-simple-choice>
      <qti-simple-choice identifier="C">Choice C</qti-simple-choice>
    </qti-order-interaction>
  `,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const interaction = canvas.getByTestId<QtiOrderInteraction>('interaction');
    await settle(interaction);

    const choiceA = canvas.getByText<QtiSimpleChoice>('Choice A');
    const choiceB = canvas.getByText<QtiSimpleChoice>('Choice B');
    const drops = canvas.queryAllByShadowRole('region');

    await drag(choiceA, { to: endOf(drops[0]) });
    await settle(interaction);
    await drag(choiceB, { to: endOf(drops[0]) });
    await settle(interaction);

    // Not stopped at the maximum: a third choice goes in, and the response reports it.
    expect(drops[0].hasAttribute('disabled')).toBe(false);
    await drag(canvas.getByText<QtiSimpleChoice>('Choice C'), { to: endOf(drops[0]) });
    await settle(interaction);
    expect(interaction.response).toBe('A,B,C');
  }
};
