import { html } from 'lit';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';

import earthMp4 from './fixtures/earth.mp4';

import type { QtiMediaInteraction } from './qti-media-interaction';
import type { StoryObj, Meta } from '@storybook/web-components-vite';

const { events, args, argTypes, template } = getStorybookHelpers('qti-media-interaction', {
  excludeCategories: ['methods', 'events', 'properties']
});

type Story = StoryObj<QtiMediaInteraction & typeof args>;

const meta: Meta<QtiMediaInteraction> = {
  component: 'qti-media-interaction',
  title: 'Interactions/Media/Overview',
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
  render: args =>
    template(
      args,
      html`
        <qti-prompt>Play this video.</qti-prompt>
        <video width="320" height="240" controls>
          <source src=${earthMp4} type="video/mp4" />
          Your browser does not support the video tag
        </video>
      `
    ),

  args: {}
};
