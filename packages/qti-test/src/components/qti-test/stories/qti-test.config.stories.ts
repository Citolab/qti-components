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

/** The text the inline choice shows while nothing is chosen. */
const inlineChoicePrompt = (item: HTMLElement) =>
  item
    // query-exception: the empty option's label is the rendered value part; it has no accessible name of its own.
    .querySelector('qti-inline-choice-interaction')
    ?.shadowRoot?.querySelector('[part~="value"]')
    ?.textContent?.trim();

const warningsAbout = (warn: ReturnType<typeof spyOn>, name: string) =>
  warn.mock.calls.filter(call => String(call[0]).includes(name));

/** An option written in the markup reaches the interactions in the items the test loads. */
export const OptionInTheMarkupReachesTheItems: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <qti-test src=${STIMULUS_TEST} start-at="ITM-inline_choice" inline-choice-prompt="Pick a house">
      <test-container></test-container>
    </qti-test>
  `,
  play: async ({ canvasElement, step }) => {
    await step('The inline choice shows the prompt from the test markup', async () => {
      const item = await loadedItem(canvasElement, INLINE_CHOICE_ITEM);
      await waitFor(() => expect(inlineChoicePrompt(item)).toBe('Pick a house'));
    });
    await step('configContext reads the same option back', async () => {
      expect(testOf(canvasElement).configContext).toEqual({ inlineChoicePrompt: 'Pick a house' });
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

    await step('The host sets the prompt attribute: the inline choice shows it', async () => {
      testOf(canvasElement).setAttribute('inline-choice-prompt', 'Kies');
      await waitFor(() => expect(inlineChoicePrompt(item)).toBe('Kies'));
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

/** Both old names of the disable option still work, set `disable-at-max-choices`, and warn once. */
export const DeprecatedDisableNamesStillWork: StoryObj = {
  render: () => html`<qti-test></qti-test>`,
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const test = testOf(canvasElement);

      await step('disableAfterIfMaxChoicesReached sets disable-at-max-choices', async () => {
        test.configContext = { disableAfterIfMaxChoicesReached: true };
        await test.updateComplete;
        expect(test.hasAttribute('disable-at-max-choices')).toBe(true);
        expect(test.configContext).toEqual({ disableAtMaxChoices: true });
      });
      await step('disableAfterMaxReached does the same; each name warns once', async () => {
        test.configContext = { disableAfterMaxReached: false };
        test.configContext = { disableAfterMaxReached: true };
        test.configContext = { disableAfterIfMaxChoicesReached: true };
        await test.updateComplete;
        expect(test.hasAttribute('disable-at-max-choices')).toBe(true);
        expect(warningsAbout(warn, 'disableAfterIfMaxChoicesReached')).toHaveLength(1);
        expect(warningsAbout(warn, 'disableAfterMaxReached')).toHaveLength(1);
        expect(String(warningsAbout(warn, 'disableAfterMaxReached')[0][0])).toContain('disable-at-max-choices');
      });
    } finally {
      warn.mockRestore();
    }
  }
};

/**
 * Keys that are no attribute are kept as given: `reportValidityAfterScoring` (deprecated, honoured
 * until 11, warns once) and the options another package (such as corrections) reads.
 */
export const OtherKeysAreKept: StoryObj = {
  render: () => html`<qti-test></qti-test>`,
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const test = testOf(canvasElement);
      await step('They read back as assigned', async () => {
        test.configContext = { reportValidityAfterScoring: false, packageOwnOption: 'full' } as never;
        test.configContext = { reportValidityAfterScoring: false };
        expect(test.configContext).toEqual({ reportValidityAfterScoring: false, packageOwnOption: 'full' });
        expect(warningsAbout(warn, 'reportValidityAfterScoring')).toHaveLength(1);
      });
      await step('Assigned undefined, they are gone', async () => {
        test.configContext = { packageOwnOption: undefined } as never;
        expect(test.configContext).toEqual({ reportValidityAfterScoring: false });
      });
    } finally {
      warn.mockRestore();
    }
  }
};

/**
 * `test-navigation.configContext` is a deprecated alias of the test's: a host that set its options
 * there (Examenkompas, Peiling Lezen) now reaches the interactions, which it never did before.
 */
export const TestNavigationConfigContextIsAnAlias: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const host = within(canvasElement).getByTestId('host');
      const fragment = document.createElement('div');
      render(
        html`<qti-test src=${STIMULUS_TEST} start-at="ITM-inline_choice">
          <test-navigation><test-container></test-container></test-navigation>
        </qti-test>`,
        fragment
      );
      // query-exception: test-navigation has no accessible role or name; the alias lives on it.
      const navigation = fragment.querySelector('test-navigation') as HTMLElement & { configContext: object };
      navigation.configContext = { inlineChoicePrompt: 'Pick a house' };
      host.append(fragment);

      await step('The option set on the navigation before it connects reaches the item', async () => {
        const item = await loadedItem(canvasElement, INLINE_CHOICE_ITEM);
        await waitFor(() => expect(inlineChoicePrompt(item)).toBe('Pick a house'));
      });
      await step('It is the test option, and the alias warns once', async () => {
        expect(testOf(canvasElement).getAttribute('inline-choice-prompt')).toBe('Pick a house');
        navigation.configContext = { validationDisplayMode: 'none' };
        await testOf(canvasElement).updateComplete;
        expect(testOf(canvasElement).getAttribute('validation-display-mode')).toBe('none');
        expect(navigation.configContext).toEqual({ inlineChoicePrompt: 'Pick a house', validationDisplayMode: 'none' });
        expect(warningsAbout(warn, 'test-navigation.configContext')).toHaveLength(1);
      });
    } finally {
      warn.mockRestore();
    }
  }
};
