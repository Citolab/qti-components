import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';

import { getAssessmentItemFromItemContainer } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiItem } from '../qti-item';

/**
 * Delivery options on `<qti-item>` (`plans/host-api.md` → Delivery options): the same attributes
 * as on `<qti-test>`, and `configContext` the same view over them.
 */
const meta: Meta = {
  title: 'API Reference/Item delivery options',
  component: 'qti-item'
};
export default meta;

const INLINE_CHOICE_ITEM = '/assets/qti-item/example-inline-choice.xml';

// query-exception: qti-item is the host element under test; it has no accessible role or name.
const itemOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiItem>('qti-item')!;

/** The delivery options the inline choice in the item receives. */
const inlineChoiceOptions = (item: HTMLElement | null) =>
  // query-exception: the options are what the interaction receives; they have no accessible form.
  item?.querySelector<HTMLElement & { configContext?: Record<string, unknown> }>('qti-inline-choice-interaction')
    ?.configContext;

/** An option written on the item reaches its interactions. */
export const OptionInTheMarkupReachesTheInteraction: StoryObj = {
  render: () => html`
    <qti-item inline-choice-autosize="false" src=${INLINE_CHOICE_ITEM}>
      <item-container></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The inline choice receives the option from the item markup', async () => {
      await waitFor(async () =>
        expect(inlineChoiceOptions(await getAssessmentItemFromItemContainer(canvasElement))).toMatchObject({
          inlineChoiceAutosize: false
        })
      );
    });
    await step('configContext reads the same option back', async () => {
      expect(itemOf(canvasElement).configContext).toEqual({ inlineChoiceAutosize: false });
    });
  }
};

/**
 * Every option on the item is an attribute with a reflecting property, as on `<qti-test>`: setting
 * the property writes the attribute, and `configContext` reads it back.
 */
export const OptionPropertiesReflect: StoryObj = {
  render: () => html`<qti-item></qti-item>`,
  play: async ({ canvasElement, step }) => {
    const item = itemOf(canvasElement);

    await step('disableAtMaxChoices switched on shows as a bare attribute', async () => {
      item.disableAtMaxChoices = true;
      await item.updateComplete;
      expect(item.hasAttribute('disable-at-max-choices')).toBe(true);
    });
    await step('inlineChoiceAutosize switched off takes false as its value', async () => {
      item.inlineChoiceAutosize = false;
      await item.updateComplete;
      expect(item.getAttribute('inline-choice-autosize')).toBe('false');
    });
    await step('pciSandbox and pciAllow are the attributes of every PCI frame', async () => {
      item.pciSandbox = 'allow-scripts';
      item.pciAllow = 'microphone';
      await item.updateComplete;
      expect(item.getAttribute('pci-sandbox')).toBe('allow-scripts');
      expect(item.getAttribute('pci-allow')).toBe('microphone');
    });
    await step('configContext reads every one of them back', async () => {
      expect(item.configContext).toMatchObject({
        disableAtMaxChoices: true,
        inlineChoiceAutosize: false,
        pciIframe: { sandbox: 'allow-scripts', allow: 'microphone' }
      });
    });
  }
};

/** Assigning `configContext` sets the attributes for its keys and keeps the rest. */
export const AssigningConfigContextMerges: StoryObj = {
  render: () => html`
    <qti-item inline-choice-autosize="false" src=${INLINE_CHOICE_ITEM}>
      <item-container></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    const item = itemOf(canvasElement);

    await step('Assigning other options keeps inline-choice-autosize', async () => {
      item.configContext = { validationDisplayMode: 'none', allowReorder: false };
      await item.updateComplete;
      expect(item.getAttribute('validation-display-mode')).toBe('none');
      expect(item.getAttribute('allow-reorder')).toBe('false');
      expect(item.getAttribute('inline-choice-autosize')).toBe('false');
    });
    await step('Assigning an option changes what the inline choice receives', async () => {
      item.configContext = { inlineChoiceAutosize: true };
      await waitFor(async () =>
        expect(inlineChoiceOptions(await getAssessmentItemFromItemContainer(canvasElement))).toMatchObject({
          inlineChoiceAutosize: true,
          validationDisplayMode: 'none'
        })
      );
    });
  }
};

/** `configContext` assigned before the element is defined (a framework setting a property early) is kept. */
export const ConfigContextAssignedBeforeUpgradeIsKept: StoryObj = {
  render: () => html`<div></div>`,
  play: async ({ canvasElement, step }) => {
    await step('A not yet upgraded qti-item takes the options once it upgrades', async () => {
      const early = document.createElement('qti-item-early-options') as HTMLElement & { configContext: object };
      early.configContext = { validationDisplayMode: 'none' };
      canvasElement.append(early);
      const QtiItemClass = customElements.get('qti-item') as CustomElementConstructor;
      if (!customElements.get('qti-item-early-options')) {
        customElements.define('qti-item-early-options', class extends QtiItemClass {});
      }
      await (early as unknown as QtiItem).updateComplete;
      expect(early.getAttribute('validation-display-mode')).toBe('none');
      expect(early.configContext).toEqual({ validationDisplayMode: 'none' });
    });
  }
};
