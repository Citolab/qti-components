import { expect } from 'storybook/test';
import { html } from 'lit';
import { within } from 'shadow-dom-testing-library';

import { SCORING_TEST } from './test-scoring-feedback.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { TestTransformDetail } from '@qti-components/test';

/**
 * What `<test-scoring-feedback>` says for the active item. An info item, one in the test's
 * info-item category (`config.infoItemCategory`), has nothing to score: the feedback shows its
 * `data-informational` text.
 */
const meta: Meta = {
  title: 'QTI Test/Plugins/Scoring/test-scoring-feedback/Config',
  component: 'test-scoring-feedback'
};
export default meta;

type Story = StoryObj;

/** The item-ref of the one item in the fixture test. */
const ITEM_REF = 'ref-test-scoring-buttons';

/** Put the one item-ref in the `informational` category, the QTI way: `category` on the item-ref. */
const markInformational = ({ detail }: CustomEvent<TestTransformDetail>) =>
  detail.transformer.fn(xml =>
    xml.querySelector(`qti-assessment-item-ref[identifier="${ITEM_REF}"]`)?.setAttribute('category', 'informational')
  );

const feedbackTest = (infoItemCategory?: string) =>
  html`<qti-test
    src=${SCORING_TEST}
    navigate="item"
    .configContext=${{ infoItemCategory }}
    @qc-test-transform=${markInformational}
  >
    <test-navigation>
      <test-container></test-container>
      <test-scoring-feedback
        data-informational="Dit is informatie, er valt niets te scoren."
        data-text-no-response="Je hebt nog geen antwoord gegeven."
      ></test-scoring-feedback>
    </test-navigation>
  </qti-test>`;

/** An item in the test's info-item category (`config.infoItemCategory`) has nothing to score. */
export const InfoItemShowsTheInformationalText: Story = {
  render: () => feedbackTest('informational'),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('The item-ref is in the info-item category: the feedback says there is nothing to score', async () => {
      expect(
        await canvas.findByShadowText('Dit is informatie, er valt niets te scoren.', {}, { timeout: 5000 })
      ).toBeVisible();
    });
  }
};

/** The same item-ref when the test names no info-item category: an item like any other. */
export const ItemOutsideTheInfoCategoryIsScored: Story = {
  render: () => feedbackTest(undefined),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('No info-item category is configured: the feedback says no response was given yet', async () => {
      expect(await canvas.findByShadowText('Je hebt nog geen antwoord gegeven.', {}, { timeout: 5000 })).toBeVisible();
      expect(canvas.queryByShadowText('Dit is informatie, er valt niets te scoren.')).toBeNull();
    });
  }
};
