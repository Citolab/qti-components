import { html } from 'lit';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import uk from './fixtures/uk.png';
import airport from './fixtures/airport.svg';

import type { QtiPositionObjectInteraction } from './qti-position-object-interaction';
import type { StoryObj, Meta } from '@storybook/web-components-vite';

const { events, args, argTypes, template } = getStorybookHelpers('qti-position-object-interaction', {
  excludeCategories: ['methods', 'events', 'properties']
});

type Story = StoryObj<QtiPositionObjectInteraction & typeof args>;

const meta: Meta<QtiPositionObjectInteraction> = {
  component: 'qti-position-object-interaction',
  title: 'Interactions/Position Object/Overview',
  args,
  argTypes,
  parameters: {
    actions: {
      handles: events
    }
  },
  tags: ['autodocs']
};
export default meta;

export const Default: Story = {
  render: () =>
    html`<qti-position-object-stage>
      <img src=${uk} alt="Map of the United Kingdom" width="206" height="280" />
      ${template(
        { ...args, 'response-identifier': 'RESPONSE', 'max-choices': 3 },
        html`<img src=${airport} alt="Airport" width="30" height="30" />`
      )}
    </qti-position-object-stage>`
};
