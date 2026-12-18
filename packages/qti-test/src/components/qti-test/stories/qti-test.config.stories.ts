import { html, render } from 'lit';
import { expect, spyOn, waitFor, within } from 'storybook/test';

import { getAssessmentItemFromTestContainerByDataTitle } from '../../../../../../tools/testing/test-utils';
import { STIMULUS_TEST } from '../test-src.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiTest } from '../qti-test';

/**
 * Delivery options on `<qti-test>` (`plans/host-api.md` → Delivery options): every option is an
 * attribute with a reflecting property, and `configContext` is a view over them. Reading it builds
 * an object from the attributes; assigning it sets the attributes for the keys passed and leaves
 * the others alone. What each option does is covered in the interactions' own stories.
 */
const meta: Meta = {
  title: 'API Reference/Test delivery options',
  component: 'qti-test'
};
export default meta;

const INLINE_CHOICE_ITEM = 'Richard III (Take 2)';

// query-exception: qti-test is the host element under test; it has no accessible role or name.
const testOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiTest>('qti-test')!;

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

/** The delivery options the inline choice in an item receives. */
const inlineChoiceOptions = (item: HTMLElement) =>
  // query-exception: the options are what the interaction receives; they have no accessible form.
  item.querySelector<HTMLElement & { configContext?: Record<string, unknown> }>('qti-inline-choice-interaction')
    ?.configContext;

const warningsAbout = (warn: ReturnType<typeof spyOn>, name: string) =>
  warn.mock.calls.filter(call => String(call[0]).includes(name));

/** An option written in the markup reaches the interactions in the items the test loads. */
export const OptionInTheMarkupReachesTheItems: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-inline_choice" inline-choice-autosize="false">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The inline choice receives the option from the test markup', async () => {
      const item = await loadedItem(canvasElement, INLINE_CHOICE_ITEM);
      await waitFor(() => expect(inlineChoiceOptions(item)).toMatchObject({ inlineChoiceAutosize: false }));
    });
    await step('configContext reads the same option back', async () => {
      expect(testOf(canvasElement).configContext).toEqual({ inlineChoiceAutosize: false });
    });
  }
};

/** Setting an option property writes its attribute, so the option shows in the markup and devtools. */
export const OptionPropertiesReflect: StoryObj = {
  render: () => html`<qti-test></qti-test>`,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);

    await step('An option switched on shows as a bare attribute', async () => {
      test.disableAtMaxChoices = true;
      test.validationDisplayMode = 'none';
      await test.updateComplete;
      expect(test.hasAttribute('disable-at-max-choices')).toBe(true);
      expect(test.getAttribute('validation-display-mode')).toBe('none');
    });
    await step('An option that defaults per interaction takes true or false as its value', async () => {
      test.allowReorder = false;
      test.inlineChoiceAutosize = false;
      await test.updateComplete;
      expect(test.getAttribute('allow-reorder')).toBe('false');
      expect(test.getAttribute('inline-choice-autosize')).toBe('false');
    });
    await step('Left unset, it has no attribute and the interaction decides', async () => {
      test.allowReorder = undefined;
      await test.updateComplete;
      expect(test.hasAttribute('allow-reorder')).toBe(false);
      expect(test.configContext).not.toHaveProperty('allowReorder');
    });
    await step('The test-only options are attributes too', async () => {
      test.infoItemCategory = 'info';
      test.timingSaveInterval = 5;
      test.pauseWhenHidden = true;
      await test.updateComplete;
      expect(test.getAttribute('info-item-category')).toBe('info');
      expect(test.getAttribute('timing-save-interval')).toBe('5');
      expect(test.hasAttribute('pause-when-hidden')).toBe(true);
    });
  }
};

/** Assigning `configContext` sets only the keys it names: what the markup set stays. */
export const AssigningConfigContextMerges: StoryObj = {
  render: () => html`<qti-test validation-display-mode="none"></qti-test>`,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);

    await step('Assigning one option keeps the option from the markup', async () => {
      test.configContext = { disableAtMaxChoices: true };
      await test.updateComplete;
      expect(test.hasAttribute('disable-at-max-choices')).toBe(true);
      expect(test.getAttribute('validation-display-mode')).toBe('none');
      expect(test.configContext).toEqual({ disableAtMaxChoices: true, validationDisplayMode: 'none' });
    });
    await step('A key assigned undefined removes its attribute', async () => {
      test.configContext = { validationDisplayMode: undefined };
      await test.updateComplete;
      expect(test.hasAttribute('validation-display-mode')).toBe(false);
      expect(test.hasAttribute('disable-at-max-choices')).toBe(true);
    });
  }
};

/** An option assigned after the items are on screen reaches them too. */
export const ChangedOptionReachesTheItems: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-inline_choice">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    const item = await loadedItem(canvasElement, INLINE_CHOICE_ITEM);

    await step('The host sets inline-choice-autosize="false": the inline choice receives it', async () => {
      testOf(canvasElement).setAttribute('inline-choice-autosize', 'false');
      await waitFor(() => expect(inlineChoiceOptions(item)).toMatchObject({ inlineChoiceAutosize: false }));
    });
  }
};

/** `pciIframe` is the object over `pci-sandbox` and `pci-allow`, both ways. */
export const PciIframeIsTheTwoAttributes: StoryObj = {
  render: () => html`<qti-test></qti-test>`,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);

    await step('Assigning pciIframe sets pci-sandbox and pci-allow', async () => {
      test.configContext = { pciIframe: { sandbox: 'allow-scripts', allow: 'microphone' } };
      await test.updateComplete;
      expect(test.getAttribute('pci-sandbox')).toBe('allow-scripts');
      expect(test.getAttribute('pci-allow')).toBe('microphone');
    });
    await step('Reading configContext gives pciIframe back', async () => {
      expect(test.configContext.pciIframe).toEqual({ sandbox: 'allow-scripts', allow: 'microphone' });
    });
    await step('A pciIframe with only sandbox keeps pci-allow', async () => {
      test.configContext = { pciIframe: { sandbox: '' } };
      await test.updateComplete;
      expect(test.getAttribute('pci-sandbox')).toBe('');
      expect(test.getAttribute('pci-allow')).toBe('microphone');
    });
  }
};

/** The 9.x names of the disable option are gone: they set nothing. */
export const OldDisableNamesSetNothing: StoryObj = {
  render: () => html`<qti-test></qti-test>`,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await step('disableAfterIfMaxChoicesReached does not set disable-at-max-choices', async () => {
      test.configContext = { disableAfterIfMaxChoicesReached: true } as never;
      await test.updateComplete;
      expect(test.hasAttribute('disable-at-max-choices')).toBe(false);
    });
  }
};

/** Keys that are no attribute are kept as given: the options another package (such as corrections) reads. */
export const OtherKeysAreKept: StoryObj = {
  render: () => html`<qti-test></qti-test>`,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await step('They read back as assigned', async () => {
      test.configContext = { packageOwnOption: 'full', otherOption: 1 } as never;
      expect(test.configContext).toEqual({ packageOwnOption: 'full', otherOption: 1 });
    });
    await step('Assigned undefined, they are gone', async () => {
      test.configContext = { packageOwnOption: undefined } as never;
      expect(test.configContext).toEqual({ otherOption: 1 });
    });
  }
};
