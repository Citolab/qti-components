import { html } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiItem } from '@qti-components/item';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

const meta: Meta = {
  title: 'Testing/E2E/api',
  argTypes: {
    scoreBackend: { control: { type: 'boolean' } },
    packages: {
      options: ['kennisnet'],
      control: { type: 'radio' }
    },
    itemIndex: { control: { type: 'number' } }
  },
  args: {
    scoreBackend: false,
    serverLocation: 'http://localhost:3000/api',
    packages: 'kennisnet',
    itemIndex: 0
  },
  parameters: {
    controls: {
      expanded: false
    }
  },
  // Hidden from the sidebar for now: it needs a local scoring backend on port 3000 to show anything.
  tags: ['no-tests', '!dev']
};

/*
 /$$$$$$$$ /$$$$$$ /$$   /$$ /$$      /$$ /$$$$$$$$
| $$_____/|_  $$_/| $$  / $$| $$$    /$$$| $$_____/
| $$        | $$  |  $$/ $$/| $$$$  /$$$$| $$      
| $$$$$     | $$   \  $$$$/ | $$ $$/$$ $$| $$$$$   
| $$__/     | $$    >$$  $$ | $$  $$$| $$| $$__/   
| $$        | $$   /$$/\  $$| $$\  $ | $$| $$      
| $$       /$$$$$$| $$  \ $$| $$ \/  | $$| $$$$$$$$
|__/      |______/|__/  |__/|__/     |__/|________/

Images won't work, because the path function in the transform has already been called
and the path is set to the location of the item. ( which is an absolute path )
So the transform path here can't transform those paths again due to the line:

`qti-transfomers.ts`, line 154
```ts
    if (!attrValue.startsWith('data:') && !attrValue.startsWith('http')) {
*/

export default meta;
type Story = StoryObj;

export const Api: Story = {
  render: (args, context) => {
    if (!context.loaded) {
      return html`<div>Loading...</div>`;
    }

    let assessmentItem: QtiAssessmentItem = null;
    const { loaded } = context;

    const testRef = createRef<QtiItem>();

    const processResponse = async () => {
      try {
        if (args.scoreBackend) {
          await fetch(
            `${args.serverLocation}/response/${args.packages}/${loaded.item.href}?identifier=${loaded.item.identifier}`,
            {
              method: 'POST',
              body: JSON.stringify(assessmentItem.variables),
              headers: { 'Content-type': 'application/json; charset=UTF-8' }
            }
          );

          const response = await fetch(
            `${args.serverLocation}/score/${args.packages}/${loaded.item.href}?identifier=${loaded.item.identifier}`,
            {
              method: 'GET'
            }
          );

          if (!response.ok) {
            throw new Error('Failed to fetch score from server');
          }

          const serverVariables = await response.json();
          console.log('server', serverVariables);
          assessmentItem.variables = serverVariables;
        } else {
          assessmentItem.processResponse();
          console.log('client', assessmentItem.variables);
        }
      } catch (error) {
        console.error('Error processing response:', error);
        alert('Error processing response: ' + (error as Error).message);
      }
    };

    return html`
      <qti-item
        ${ref(testRef)}
        src=${loaded.itemUrl}
        @qc-item-transform=${(e: CustomEvent) => e.detail.transformer.path(loaded.itemPath)}
        @qti-assessment-item-connected=${(e: CustomEvent) => (assessmentItem = e.detail)}
      >
        <item-container></item-container>
      </qti-item>
      <button @click="${processResponse}">processResponse</button>
    `;
  },
  loaders: [
    async ({ args }) => {
      try {
        const fetchJson = (url: string) => fetch(url).then(res => (res.ok ? res.json() : Promise.reject('error')));
        const { items } = await fetchJson(`${args.serverLocation}/${args.packages}/items.json`);
        const href = items[args.itemIndex].href;
        const itemUrl = `${args.serverLocation}/${args.packages}/items/${href}${args.scoreBackend ? '?scorebackend=true' : ''}`;
        // The item's assets are served from another folder than the item: `qc-item-transform` sets it.
        const itemPath = `${args.serverLocation}/static/${args.packages}/${href.includes('/') ? href.split('/')[0] : ''}`;
        return { itemUrl, itemPath, item: items[args.itemIndex] };
      } catch (error) {
        console.error('Error loading item:', error);
        alert('Error loading item: ' + (error as Error).message);
      }
      return null;
    }
  ]
};
