import { html } from 'lit';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import type { InputType } from 'storybook/internal/types';
import type { StoryObj, Meta } from '@storybook/web-components-vite';
import type { QtiOrderInteraction } from './qti-order-interaction';

const { events, args, argTypes, template } = getStorybookHelpers('qti-order-interaction', {
  excludeCategories: ['methods', 'events', 'properties']
});

type Story = StoryObj<QtiOrderInteraction & typeof args>;

/**
 * The candidate drags the choices from the bank into one list and puts them in order there; the
 * cards make room while a card is dragged over them. A tap picks a card and a second tap places
 * it. On the keyboard, Space lifts a card in the list, the arrow keys move it and Space drops it.
 * The fixed slots of 9.x are `qti-order-interaction-slots` (class `extend:slots`).
 */
const meta: Meta<QtiOrderInteraction & { class: InputType }> = {
  component: 'qti-order-interaction',
  title: 'Interactions/Order/Overview',
  args,
  argTypes: {
    ...argTypes,
    class: {
      options: ['qti-choices-top', 'qti-choices-bottom', 'qti-choices-left', 'qti-choices-right', 'qti-match-tabular'],
      control: { type: 'select' },
      table: { category: 'Styling' }
    }
  },
  parameters: {
    actions: {
      handles: events
    }
  },
  tags: ['autodocs', 'iol']
};
export default meta;

export const Default: Story = {
  render: args =>
    template(
      args,
      html`
        <qti-prompt
          >The following F1 drivers finished on the podium in the first ever Grand Prix of Bahrain. Can you rearrange
          them into the correct finishing order?</qti-prompt
        >
        <qti-simple-choice identifier="DriverA">Rubens</qti-simple-choice>
        <qti-simple-choice identifier="DriverB">Jenson</qti-simple-choice>
        <qti-simple-choice identifier="DriverC">Michael</qti-simple-choice>
      `
    )
};

/** The same interaction with the choices stacked vertically (`orientation="vertical"`). */
export const Vertical: Story = {
  render: () => html`
    <qti-order-interaction response-identifier="RESPONSE" orientation="vertical">
      <qti-prompt>Put the steps in the right order.</qti-prompt>
      <qti-simple-choice identifier="A">Choose the ingredients</qti-simple-choice>
      <qti-simple-choice identifier="B">Mix them</qti-simple-choice>
      <qti-simple-choice identifier="C">Bake</qti-simple-choice>
    </qti-order-interaction>
  `
};

/** A long list in a list that scrolls (`--qc-order-list-max-height`): it scrolls itself while a card is held near its edge. */
export const ScrollingList: Story = {
  render: () => html`
    <qti-order-interaction
      response-identifier="RESPONSE"
      orientation="vertical"
      class="qti-choices-left"
      style="--qc-order-list-max-height: 14rem"
    >
      <qti-prompt>Put the months in calendar order.</qti-prompt>
      ${['March', 'January', 'June', 'April', 'February', 'May', 'August', 'July'].map(
        (month, i) => html`<qti-simple-choice identifier="M${i}">${month}</qti-simple-choice>`
      )}
    </qti-order-interaction>
  `
};
