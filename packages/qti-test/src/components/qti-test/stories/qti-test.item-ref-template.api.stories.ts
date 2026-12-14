import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { STIMULUS_PLACE_TEST } from '../stimulus-place.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * `<template item-ref>` in `<qti-test>` (`plans/host-api.md` → "`<template item-ref>` in
 * `<qti-test>`"): the host's own markup around every item, rendered with `xmlDoc` (the item, which
 * the template places itself), `identifier` (the item instance) and `item` (the same fields a
 * `<test-stamp>` item has). It is what a page needs when a whole section shows at once, where a
 * stamp's `activeItem` cannot say which question a number belongs to.
 *
 * The test is a section of two questions (`keeper`, `storm`), shown together.
 */
const meta: Meta = {
  title: 'API Reference/Test item-ref template',
  component: 'qti-test',
  parameters: { testTimeout: 60000 }
};
export default meta;

/**
 * Every question in a section gets its own number, its own instance and its own state, and the
 * item renders where the template puts `{{ xmlDoc }}`.
 */
export const EachQuestionGetsItsOwnNumberAndState: StoryObj = {
  render: () =>
    html`<qti-test navigate="section">
      <template item-ref>
        <section aria-label="Question {{ item.index }}" data-instance="{{ identifier }}">
          <h2>Question {{ item.index }}</h2>
          {{ xmlDoc }}
          <p>{{ item.isDefaultResponse ? 'Not answered yet' : 'Answered' }}</p>
        </section>
      </template>
      <test-navigation>
        <test-container test-url=${STIMULUS_PLACE_TEST}></test-container>
      </test-navigation>
    </qti-test>`,
  play: async ({ canvasElement, step }) => {
    const page = withinShadow(canvasElement);
    const question = (n: number) => page.findByShadowRole('region', { name: `Question ${n}` }, { timeout: 15000 });

    await step('item.index: both questions of the section are shown, each with its own number', async () => {
      const first = await question(1);
      const second = await question(2);
      expect(withinShadow(first).getByShadowRole('heading', { name: 'Question 1' })).toBeVisible();
      expect(withinShadow(second).getByShadowRole('heading', { name: 'Question 2' })).toBeVisible();
    });

    await step('xmlDoc: each question renders inside its own markup, where the template places it', async () => {
      expect(
        await withinShadow(await question(1)).findByShadowText('When did the keeper light the lamp?')
      ).toBeVisible();
      expect(
        await withinShadow(await question(2)).findByShadowText('How many steps did the keeper climb?')
      ).toBeVisible();
    });

    await step('identifier: the item instance of each question (the item-ref identifier here)', async () => {
      expect(await question(1)).toHaveAttribute('data-instance', 'keeper');
      expect(await question(2)).toHaveAttribute('data-instance', 'storm');
    });

    await step('item follows the test: the candidate answers question 1, and only its markup says so', async () => {
      const first = await question(1);
      const second = await question(2);
      expect(withinShadow(first).getByShadowText('Not answered yet')).toBeVisible();
      await userEvent.click(withinShadow(first).getByShadowText('Every evening'));
      await waitFor(() => expect(withinShadow(first).getByShadowText('Answered')).toBeVisible());
      expect(withinShadow(second).getByShadowText('Not answered yet')).toBeVisible();
    });
  }
};
