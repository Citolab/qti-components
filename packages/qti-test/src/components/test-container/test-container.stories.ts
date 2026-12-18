import { expect } from 'storybook/test';
import { getStorybookHelpers } from '@wc-toolkit/storybook-helpers';
import { html } from 'lit';

import { qtiTransformTest } from '@qti-components/transformers';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../tools/testing/test-utils';
import { SHOWCASE_TEST } from '../qti-test/showcase.fixtures';

import type { TestContainer } from './test-container';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

const { events, args, argTypes, template } = getStorybookHelpers('test-container');

type Story = StoryObj<TestContainer & typeof args>;

const meta: Meta<TestContainer & { src: string }> = {
  title: 'QTI Test/Building blocks/test-container',
  component: 'test-container',
  args: { ...args, src: SHOWCASE_TEST },
  argTypes,
  parameters: {
    actions: {
      handles: events
    }
  }
};
export default meta;

/** The container renders the test that `qti-test` loads from its `src`. */
export const TestFromSrc: Story = {
  render: ({ src, ...rest }) => {
    return html`<qti-test src=${src} navigate="item">${template(rest)}</qti-test>`;
  },
  play: async ({ canvasElement }) => {
    //getAssessmentItemFromTestContainerByDataTitle
    const testElement = await getAssessmentItemFromTestContainerByDataTitle(
      canvasElement,
      'Multiple choice, one answer'
    );
    expect(testElement).toBeInTheDocument();
  }
};

export const TestDoc: Story = {
  render: (_, { loaded: { testDoc } }) => {
    return html`
      <qti-test navigate="item">
        <test-container .testDoc=${testDoc}></test-container>
      </qti-test>
    `;
  },
  loaders: [
    async ({ args }) => {
      const testDoc = qtiTransformTest()
        .load(args.src)
        .then(api => api.htmlDoc());
      return { testDoc };
    }
  ],
  play: TestFromSrc.play,
  tags: ['!autodocs']
};

export const TestXML: Story = {
  render: (_, { loaded: { testXML } }) => {
    return html`
      <qti-test navigate="item">
        <test-container .testXML=${testXML}></test-container>
      </qti-test>
    `;
  },
  loaders: [
    async ({ args }) => {
      const testXML = await qtiTransformTest()
        .load(args.src)
        .then(api => api.xml());
      return { testXML };
    }
  ],
  play: TestFromSrc.play,
  tags: ['!autodocs']
};

export const TestWithTemplate: Story = {
  render: args => {
    return html`
      <qti-test src=${args.src} navigate="item">
        <test-navigation>
          <test-container>
            <template>
              <style>
                qti-assessment-test {
                  display: block;
                  border: 2px solid blue;
                }
              </style>
            </template>
          </test-container>
        </test-navigation>
      </qti-test>
    `;
  },
  play: TestFromSrc.play,
  tags: ['!autodocs']
};
