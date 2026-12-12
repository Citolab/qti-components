import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { GETTING_STARTED_TEST } from '../../qti-test/getting-started.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { TestContainer } from '../test-container';

/**
 * What a host gives `<test-container>` (`plans/host-api.md` → Placement elements): its own CSS in a
 * `<template><style>` child, and a scoped registry for the elements in its shadow root.
 */
const meta: Meta = {
  title: 'API Reference/Test container',
  component: 'test-container',
  parameters: { testTimeout: 30000 }
};
export default meta;

const PROMPT = 'Which energy source does photosynthesis use?';

/** The host's CSS in a `<template><style>` reaches the items in the container. */
export const TemplateStyleStylesTheItems: StoryObj = {
  render: () => html`
    <qti-test navigate="item" src=${GETTING_STARTED_TEST}>
      <test-navigation>
        <test-container>
          <template>
            <style>
              qti-prompt {
                color: rgb(1, 2, 3);
              }
            </style>
          </template>
        </test-container>
      </test-navigation>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The host colours every prompt: the prompt of the first item has that colour', async () => {
      const prompt = await withinShadow(canvasElement).findByShadowText(PROMPT, {}, { timeout: 10000 });
      await waitFor(() => expect(getComputedStyle(prompt).color).toBe('rgb(1, 2, 3)'));
    });
  }
};

/**
 * `customElementRegistry` gives the container's shadow root a registry of its own, for a host that
 * runs two versions of an element side by side. Set before the container is in the page.
 */
export const CustomElementRegistryScopesTheElementsInside: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    class ScopedProbe extends HTMLElement {}
    const registry = new CustomElementRegistry();
    registry.define('scoped-probe', ScopedProbe);

    const container = document.createElement('test-container') as TestContainer;
    container.customElementRegistry = registry;
    withinShadow(canvasElement).getByTestId('host').append(container);

    await step('An element defined only in the host’s registry works inside the container', async () => {
      container.shadowRoot!.innerHTML = '<scoped-probe></scoped-probe>';
      expect(container.shadowRoot!.firstElementChild).toBeInstanceOf(ScopedProbe);
    });

    await step('…and is not defined on the page', async () => {
      expect(customElements.get('scoped-probe')).toBeUndefined();
    });
  }
};
