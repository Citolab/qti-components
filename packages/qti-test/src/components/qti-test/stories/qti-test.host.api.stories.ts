import { ContextEvent } from '@lit/context';
import { html, render } from 'lit';
import { expect, fn, spyOn, waitFor, within } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { computedContext } from '@qti-components/base';

import {
  getAssessmentItemFromTestContainerByDataTitle,
  getAssessmentItemsFromTestContainer
} from '../../../../../../tools/testing/test-utils';
import { stateFromContexts } from '../../../state-from-contexts';
import { itemsInOrder } from '../../../computed-tree';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { ComputedContext, QtiContext } from '@qti-components/base';
import type { QtiChoiceInteraction } from '@qti-components/interactions';
import type { QtiTest } from '../qti-test';
import type { QtiTestState } from '../../../types/qti-test-state';

/**
 * The host tier of the public API (`plans/host-api.md`): what a page embedding a `<qti-test>`
 * calls and listens to, exercised through nothing else. A host that depends on one of these
 * members should break a story here, not in production.
 *
 * Persistence (`state`, `qc-test-state-changed`) is exercised by the Implementation / State story
 * (docs/state.stories.ts) and, in detail, by test-state.spec.ts.
 */
const meta: Meta = {
  title: 'API Reference/Test host API',
  component: 'qti-test'
};
export default meta;

const ITEM_1 = 'T1 - Test Entry - Item 1';
const ITEM_2 = 'T1 - Choice Interaction - Multiple Cardinality';
const ITEM_3 = 'T1 - Text Entry Interaction';

const STIMULUS_TEST = '/assets/qti-test-package-stimulus/assessment.xml';

const testMarkup = (
  navigate: 'item' | 'section' = 'item',
  testUrl = '/assets/qti-conformance/Basic/T4-T7/assessment.xml'
) => html`
  <qti-test navigate=${navigate}>
    <test-navigation>
      <test-container test-url=${testUrl}></test-container>
      <test-prev>Previous</test-prev>
      <test-next>Next</test-next>
    </test-navigation>
  </qti-test>
`;

const hostOf = (canvasElement: HTMLElement) => within(canvasElement).getByTestId('host');
const testOf = (canvasElement: HTMLElement) => hostOf(canvasElement).querySelector<QtiTest>('qti-test');

const loadedItem = (canvasElement: HTMLElement, title: string) =>
  waitFor(
    async () => {
      const item = await getAssessmentItemFromTestContainerByDataTitle(canvasElement, title);
      if (!item) throw new Error(`${title} is not loaded yet`);
      return item;
    },
    { timeout: 15000 }
  );

const loadedTitles = async (canvasElement: HTMLElement) =>
  (await getAssessmentItemsFromTestContainer(canvasElement)).map(i => i.dataset.title);

/** `navigateTo('item', id)` loads that item; without an id it stays on the current one. */
export const NavigateToItem: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host">${testMarkup('item')}</div>`,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, ITEM_1);

    await step('to an item by its item-ref identifier', async () => {
      test.navigateTo('item', 't1-test-entry-item3');
      await loadedItem(canvasElement, ITEM_3);
      expect(await loadedTitles(canvasElement)).toEqual([ITEM_3]);
    });

    await step('without an id, stays on the current item', async () => {
      test.navigateTo('item');
      await loadedItem(canvasElement, ITEM_3);
      expect(await loadedTitles(canvasElement)).toEqual([ITEM_3]);
    });
  }
};

/**
 * A navigation to an item or section the test does not have fails, and what is on screen stays:
 * the host gets `cito-test-navigation-failed`, the candidate keeps the item.
 */
export const NavigateToAnUnknownTargetKeepsTheItem: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host">${testMarkup('item')}</div>`,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement);
    const failed = fn();
    test.addEventListener('cito-test-navigation-failed', failed);
    await loadedItem(canvasElement, ITEM_1);

    await step('to an item id the test does not have: it fails, the first item stays', async () => {
      test.navigateTo('item', 'no-such-item');
      await waitFor(() => expect(failed).toHaveBeenCalledTimes(1));
      expect((failed.mock.calls[0][0] as CustomEvent).detail).toMatchObject({ itemId: 'no-such-item' });
      expect(await loadedTitles(canvasElement)).toEqual([ITEM_1]);
    });

    await step('to a section id the test does not have: the same', async () => {
      test.navigateTo('section', 'no-such-section');
      await waitFor(() => expect(failed).toHaveBeenCalledTimes(2));
      expect((failed.mock.calls[1][0] as CustomEvent).detail).toMatchObject({ sectionId: 'no-such-section' });
      expect(await loadedTitles(canvasElement)).toEqual([ITEM_1]);
    });
  }
};

/** With `navigate="section"` the unit is a section, and a section shows all of its items. */
export const NavigateToSection: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host">${testMarkup('section')}</div>`,
  play: async ({ canvasElement }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, ITEM_1);

    test.navigateTo('section', 'assessmentSection-1');

    await waitFor(async () => expect(await loadedTitles(canvasElement)).toHaveLength(4));
    expect(await loadedTitles(canvasElement)).toEqual(expect.arrayContaining([ITEM_1, ITEM_2, ITEM_3]));
  }
};

/**
 * `navigateTo` is a thin wrapper over the `qc-test-navigate` event. Both Kennisnet and
 * CitoTestUit dispatch it themselves as a fallback, so the event is part of the contract.
 */
export const RequestNavigationEvent: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host">${testMarkup('item')}</div>`,
  play: async ({ canvasElement }) => {
    const test = testOf(canvasElement);
    await loadedItem(canvasElement, ITEM_1);

    test.dispatchEvent(
      new CustomEvent('qc-test-navigate', {
        detail: { type: 'item', id: 't1-test-entry-item2' },
        bubbles: true,
        composed: true
      })
    );

    await loadedItem(canvasElement, ITEM_2);
    expect(await loadedTitles(canvasElement)).toEqual([ITEM_2]);
  }
};

/**
 * The lifecycle events a host waits for before it restores or measures anything. They bubble and
 * are composed, so one listener on `qti-test` hears all of them. The test document loads once, so
 * the listeners go on before the element is attached.
 */
export const LifecycleEvents: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const names = ['qc-test-loaded', 'qc-item-ref-connected', 'qti-assessment-item-connected', 'qc-test-rendered'];
    const seen = Object.fromEntries(names.map(name => [name, fn()]));

    const container = document.createElement('div');
    render(testMarkup('item'), container);
    const test = container.querySelector<QtiTest>('qti-test');
    for (const name of names) test.addEventListener(name, seen[name]);
    hostOf(canvasElement).append(container);

    await loadedItem(canvasElement, ITEM_1);
    await waitFor(() => names.forEach(name => expect(seen[name]).toHaveBeenCalled()));

    // The test is announced before the item that opens it.
    const order = names.map(name => seen[name].mock.invocationCallOrder[0]);
    expect(order[0]).toBeLessThan(order[2]);

    // `qti-assessment-item-connected` carries the item element itself.
    const [connected] = seen['qti-assessment-item-connected'].mock.calls[0] as [CustomEvent];
    expect(connected.detail.identifier).toBe('t1-test-entry-item1');

    // `qc-test-rendered` lists the items that were just loaded: here the one that opens the test.
    const [loaded] = seen['qc-test-rendered'].mock.calls[0] as [CustomEvent<{ identifier: string }[]>];
    expect(loaded.detail.map(i => i.identifier)).toEqual(['t1-test-entry-item1']);
  }
};

/** A candidate's input arrives as `qc-item-response-changed`, naming the item and the response. */
export const InteractionChangedEvent: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host">${testMarkup('item')}</div>`,
  play: async ({ canvasElement }) => {
    const test = testOf(canvasElement);
    const changed = fn();
    test.addEventListener('qc-item-response-changed', changed);

    const item = await loadedItem(canvasElement, ITEM_1);
    within(item).getByText('Correct').click();

    await waitFor(() => expect(changed).toHaveBeenCalled());
    const [event] = changed.mock.calls.at(-1) as [CustomEvent];
    expect(event.detail).toMatchObject({ responseIdentifier: 'RESPONSE', response: 'correct' });
  }
};

/**
 * `updateItemVariables` is how a host writes a value it computed elsewhere, such as a score from a
 * backend, into the session. It reaches the state (so it is saved) and survives navigation.
 */
export const UpdateItemVariables: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host">${testMarkup('item')}</div>`,
  play: async ({ canvasElement }) => {
    const test = testOf(canvasElement);
    const saved = fn();
    test.addEventListener('qc-test-state-changed', (e: Event) => saved((e as CustomEvent<QtiTestState>).detail));
    await loadedItem(canvasElement, ITEM_1);

    test.updateItemVariables('t1-test-entry-item1', [{ identifier: 'SCORE', value: '1' }]);

    await waitFor(() => {
      const state = saved.mock.calls.at(-1)?.[0] as QtiTestState;
      expect(state.test.items.find(i => i.identifier === 't1-test-entry-item1')?.variables).toContainEqual(
        expect.objectContaining({ identifier: 'SCORE', value: '1' })
      );
    });
  }
};

/**
 * Deprecated, but both main hosts still depend on it, so it keeps firing until they have moved to
 * `qc-test-state-changed`. Remove this story together with the event.
 */
export const DeprecatedContextUpdatedEvent: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host">${testMarkup('item')}</div>`,
  play: async ({ canvasElement }) => {
    const test = testOf(canvasElement);
    const updated = fn();
    test.addEventListener('qti-test-context-updated', updated);

    const item = await loadedItem(canvasElement, ITEM_1);
    within(item).getByText('Correct').click();

    await waitFor(() => expect(updated).toHaveBeenCalled());
    const [event] = updated.mock.calls.at(-1) as [CustomEvent];
    // The payload is the live test context: what the hosts read their answers from today.
    expect(event.detail.items).toBeInstanceOf(Array);
  }
};

/** The text in the closed trigger of an inline choice: the prompt, until something is picked. */
const inlineChoicePrompt = (item: HTMLElement) =>
  item
    .querySelector('qti-inline-choice-interaction')
    ?.shadowRoot?.querySelector('[part~="value"]')
    ?.textContent?.trim();

/**
 * Mounts the stimulus test with `setup` applied before it attaches, and resolves once it has
 * loaded: navigating earlier is ignored, because there is no test document to navigate in yet.
 */
const mountStimulusTest = async (
  canvasElement: HTMLElement,
  setup: (parts: { test: QtiTest; navigation: HTMLElement & { qtiContext: any } }) => void
) => {
  const host = hostOf(canvasElement);
  host.replaceChildren();
  const container = document.createElement('div');
  render(testMarkup('item', STIMULUS_TEST), container);
  const test = container.querySelector<QtiTest>('qti-test');
  setup({ test, navigation: container.querySelector('test-navigation') });
  const loaded = new Promise(resolve => test.addEventListener('qc-test-rendered', resolve, { once: true }));
  host.append(container);
  await loaded;
  return test;
};

/**
 * `configContext` on `qti-test` reaches the interactions inside the items it loads, through the
 * `test-container`'s shadow root. Both hosts set options this way (`inlineChoicePrompt`,
 * `validationDisplayMode`, ...). What each option does is covered in the
 * interaction's own stories; this one pins that the test hands it down.
 */
export const ConfigContext: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const test = await mountStimulusTest(canvasElement, ({ test }) => {
      test.configContext = { inlineChoicePrompt: 'Pick a house' };
    });
    test.navigateTo('item', 'ITM-inline_choice');

    const item = await loadedItem(canvasElement, 'Richard III (Take 2)');
    await waitFor(() => expect(inlineChoicePrompt(item)).toBe('Pick a house'));
  }
};

/**
 * `validationDisplayMode` set on `qti-test.configContext` reaches every interaction in the loaded items.
 * With `'none'` an interaction still goes invalid (`min-choices` here) but shows no message, inline or native.
 */
export const ValidationDisplayModePropagation: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const test = await mountStimulusTest(canvasElement, ({ test }) => {
      test.configContext = { validationDisplayMode: 'none' };
    });
    test.navigateTo('item', 'ITM-choice_multiple');

    const item = await loadedItem(canvasElement, 'Composition of Water');
    const choice = item.querySelector('qti-choice-interaction') as QtiChoiceInteraction;
    expect(choice, 'the item has a choice interaction').toBeTruthy();

    choice.setAttribute('min-choices', '2');
    choice.validate();
    choice.reportValidity();

    const message = choice.shadowRoot.querySelector<HTMLElement>('#validation-message');
    expect((choice as any).internals.validity.valid).toBe(false);
    expect(message?.textContent ?? '').toBe('');
    expect(message?.style.display ?? '').toBe('none');
  }
};

const choiceLabels = (item: HTMLElement) =>
  [...item.querySelectorAll('qti-simple-choice')].map(c => c.textContent.trim());

/** Mounts a fresh test whose session carries `seed`, and returns the order a shuffled item shows. */
const shuffledOrder = async (canvasElement: HTMLElement, seed: string) => {
  const test = await mountStimulusTest(canvasElement, ({ navigation }) => {
    navigation.qtiContext = { QTI_CONTEXT: { ...navigation.qtiContext.QTI_CONTEXT, seed } };
  });
  test.navigateTo('item', 'ITM-choice_multiple');
  return choiceLabels(await loadedItem(canvasElement, 'Composition of Water'));
};

/**
 * The seed a host writes to `test-navigation.qtiContext` decides how choices are shuffled, so a
 * resumed session shows the same order. CitoTestUit generates one per session on its backend and
 * depends on exactly this. Phase 3 adds a provider on `qti-test`; this must keep working.
 */
export const SeedFixesTheShuffle: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const first = await shuffledOrder(canvasElement, 'session-one');
    const again = await shuffledOrder(canvasElement, 'session-one');
    const other = await shuffledOrder(canvasElement, 'session-two');

    expect(first).toHaveLength(6);
    expect(again).toEqual(first);
    expect(other).not.toEqual(first);
    expect([...other].sort()).toEqual([...first].sort());
  }
};

/** The same, set where it now belongs: on `qti-test`. Same seed, same order as through the alias. */
export const SeedOnQtiTest: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const orderFor = async (seed: string) => {
      const test = await mountStimulusTest(canvasElement, ({ test }) => {
        test.qtiContext = { QTI_CONTEXT: { ...test.qtiContext.QTI_CONTEXT, seed } as QtiContext['QTI_CONTEXT'] };
      });
      test.navigateTo('item', 'ITM-choice_multiple');
      return choiceLabels(await loadedItem(canvasElement, 'Composition of Water'));
    };

    const onTest = await orderFor('session-one');
    const throughAlias = await shuffledOrder(canvasElement, 'session-one');
    const other = await orderFor('session-two');

    expect(onTest).toHaveLength(6);
    expect(onTest).toEqual(throughAlias);
    expect(other).not.toEqual(onTest);
  }
};

/**
 * `test-navigation.qtiContext` is the same object as `qti-test`'s, not a copy that can drift: what
 * either side writes, the other reads, and the test fills in its own identifier on load.
 */
export const NavigationQtiContextIsTheTests: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    let navigation: HTMLElement & { qtiContext: QtiContext };
    const test = await mountStimulusTest(canvasElement, parts => (navigation = parts.navigation));

    expect(navigation.qtiContext).toBe(test.qtiContext);
    expect(test.qtiContext.QTI_CONTEXT.testIdentifier).toBe('Examples');

    navigation.qtiContext = { QTI_CONTEXT: { ...test.qtiContext.QTI_CONTEXT, candidateIdentifier: 'via-alias' } };
    expect(test.qtiContext.QTI_CONTEXT.candidateIdentifier).toBe('via-alias');

    test.qtiContext = { QTI_CONTEXT: { ...test.qtiContext.QTI_CONTEXT, candidateIdentifier: 'via-test' } };
    expect(navigation.qtiContext.QTI_CONTEXT.candidateIdentifier).toBe('via-test');
  }
};

/**
 * A navigation rendered inside a custom element's shadow root, with the `qti-test` outside it.
 * Context crosses that boundary and `closest()` does not, so the alias has to climb out of the
 * shadow root itself or a seed written there would be held for ever.
 */
export const NavigationInsideAShadowRoot: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const test = document.createElement('qti-test') as QtiTest;
    const wrapper = document.createElement('div');
    test.append(wrapper);
    const navigation = document.createElement('test-navigation') as HTMLElement & { qtiContext: QtiContext };
    wrapper.attachShadow({ mode: 'open' }).append(navigation);
    hostOf(canvasElement).append(test);

    navigation.qtiContext = {
      QTI_CONTEXT: { ...navigation.qtiContext.QTI_CONTEXT, candidateIdentifier: 'from-shadow' }
    };

    expect(test.qtiContext.QTI_CONTEXT.candidateIdentifier).toBe('from-shadow');
  }
};

/** Two navigations that were never in a test must not share one default object. */
export const UnattachedNavigationsDoNotShareADefault: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async () => {
    const make = () => document.createElement('test-navigation') as HTMLElement & { qtiContext: QtiContext };
    const a = make();
    const b = make();

    a.qtiContext.QTI_CONTEXT.candidateIdentifier = 'only-a';

    expect(b.qtiContext.QTI_CONTEXT.candidateIdentifier).toBe('');
  }
};

/**
 * How a React host builds it. React sets an element's props before it attaches the element to its
 * parent, so `<test-navigation qtiContext={…}>` is written while the navigation is not yet in the
 * `qti-test`. CitoTestUit passes its per-session seed exactly like this, so the write has to be
 * held and handed over when the navigation connects, early enough for the container to shuffle
 * with it.
 */
export const SeedWrittenBeforeTheNavigationIsInTheTest: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const orderWhenBuiltLikeReact = async (seed: string) => {
      const host = hostOf(canvasElement);
      host.replaceChildren();

      const test = document.createElement('qti-test') as QtiTest;
      test.setAttribute('navigate', 'item');
      const navigation = document.createElement('test-navigation') as HTMLElement & { qtiContext: QtiContext };
      navigation.qtiContext = {
        QTI_CONTEXT: {
          testIdentifier: '',
          candidateIdentifier: '',
          environmentIdentifier: 'default',
          seed
        } as QtiContext['QTI_CONTEXT']
      };
      const container = document.createElement('test-container');
      container.setAttribute('test-url', STIMULUS_TEST);

      navigation.append(container);
      test.append(navigation);
      const loaded = new Promise(resolve => test.addEventListener('qc-test-rendered', resolve, { once: true }));
      host.append(test);
      await loaded;

      test.navigateTo('item', 'ITM-choice_multiple');
      return choiceLabels(await loadedItem(canvasElement, 'Composition of Water'));
    };

    const first = await orderWhenBuiltLikeReact('session-one');
    const again = await orderWhenBuiltLikeReact('session-one');
    const other = await orderWhenBuiltLikeReact('session-two');
    const throughTest = await shuffledOrder(canvasElement, 'session-one');

    expect(first).toEqual(again);
    expect(first).toEqual(throughTest);
    expect(other).not.toEqual(first);
  }
};

/**
 * Writing the deprecated alias says so, once per element and with the replacement named. Reading it
 * and the library's own writes do not: a host would otherwise be warned about what it never did.
 */
export const DeprecatedAliasWarnsOnceOnWrite: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    // Other code warns too while items load in the background; count only this deprecation's.
    const aliasWarnings = () => warn.mock.calls.filter(call => String(call[0]).includes('test-navigation.qtiContext'));
    try {
      let navigation: HTMLElement & { qtiContext: QtiContext };
      const test = await mountStimulusTest(canvasElement, parts => (navigation = parts.navigation));

      // Loading the test makes the navigation fill in the test identifier itself: no warning.
      expect(test.qtiContext.QTI_CONTEXT.testIdentifier).toBe('Examples');
      void navigation.qtiContext;
      expect(aliasWarnings()).toHaveLength(0);

      navigation.qtiContext = { QTI_CONTEXT: { ...test.qtiContext.QTI_CONTEXT, candidateIdentifier: 'a' } };
      navigation.qtiContext = { QTI_CONTEXT: { ...test.qtiContext.QTI_CONTEXT, candidateIdentifier: 'b' } };

      expect(aliasWarnings()).toHaveLength(1);
      expect(String(aliasWarnings()[0][0])).toContain('<qti-test>');

      // Setting it on the test, where it belongs, never warns.
      test.qtiContext = { QTI_CONTEXT: { ...test.qtiContext.QTI_CONTEXT, candidateIdentifier: 'c' } };
      expect(aliasWarnings()).toHaveLength(1);
    } finally {
      warn.mockRestore();
    }
  }
};

// ─── Item validity in the computed context ─────────────────────────────────────────────────────
//
// `computedContext` carries, per item, whether the interactions in it are valid right now. The
// `test-end-attempt` button reads it to stay disabled until a required answer is given. These
// stories pin what a reader of that context sees, wherever the value is computed from.

const REQUIRED_TEST = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="required" title="Required">
  <qti-test-part identifier="tp" navigation-mode="nonlinear" submission-mode="individual">
    <qti-assessment-section identifier="s" title="S" visible="true">
      <qti-assessment-item-ref identifier="REQ" href="/assets/api/kennisnet/ITEM001.xml"/>
      <qti-assessment-item-ref identifier="FREE" href="/assets/qti-conformance/Basic/T4-T7/items/text-entry.xml"/>
    </qti-assessment-section>
  </qti-test-part>
</qti-assessment-test>`;

/**
 * Every item in the computed context, as a plugin lists them, read the way a component inside the
 * test does: by asking for it.
 */
const computedItemList = (canvasElement: HTMLElement) => {
  const consumer = hostOf(canvasElement).querySelector<HTMLElement>('test-prev');
  let value: ComputedContext | undefined;
  consumer.dispatchEvent(new ContextEvent(computedContext, consumer, v => (value = v), false));
  return (value?.testParts ?? []).flatMap(itemsInOrder);
};

/** The computed items by item instance (the item-ref identifier, `#2` for a clone). */
const computedItems = (canvasElement: HTMLElement) =>
  Object.fromEntries(computedItemList(canvasElement).map(i => [i.instance, i]));

const mountRequiredTest = async (
  canvasElement: HTMLElement,
  setup?: (test: QtiTest) => void,
  testXML = REQUIRED_TEST
) => {
  const host = hostOf(canvasElement);
  host.replaceChildren();
  const container = document.createElement('div');
  render(
    html`<qti-test navigate="item">
      <test-navigation>
        <test-container .testXML=${testXML}></test-container>
        <test-prev>Previous</test-prev>
        <test-next>Next</test-next>
      </test-navigation>
    </qti-test>`,
    container
  );
  const test = container.querySelector<QtiTest>('qti-test');
  setup?.(test);
  const loaded = new Promise(resolve => test.addEventListener('qc-test-rendered', resolve, { once: true }));
  host.append(container);
  await loaded;
  return test;
};

/**
 * A required choice is invalid until it is answered, and the computed context says so. An item
 * that is not on screen yet has nothing to be invalid, so it reads as valid.
 */
export const ItemValidityFollowsTheAnswer: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const test = await mountRequiredTest(canvasElement);
    const item = await loadedItem(canvasElement, 'Meerkeuzevraag één antwoord');

    await waitFor(() => expect(computedItems(canvasElement).REQ.valid, 'REQ before answer').toBe(false));
    expect(computedItems(canvasElement).FREE.valid, 'FREE not on screen').toBe(true);

    within(item).getByText('Tin (Sn)').click();
    await waitFor(() => expect(computedItems(canvasElement).REQ.valid, 'REQ after answer').toBe(true));

    // Away and back: the answer is restored, and so is the verdict.
    test.navigateTo('item', 'FREE');
    await loadedItem(canvasElement, 'T1 - Text Entry Interaction');
    test.navigateTo('item', 'REQ');
    await loadedItem(canvasElement, 'Meerkeuzevraag één antwoord');
    await waitFor(() => expect(computedItems(canvasElement).REQ.valid, 'REQ after coming back').toBe(true));
  }
};

const NESTED_TEST = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="nested" title="Nested">
  <qti-test-part identifier="tp" navigation-mode="nonlinear" submission-mode="individual">
    <qti-assessment-section identifier="outer" title="Outer" visible="true">
      <qti-item-session-control max-attempts="3" allow-skipping="false"/>
      <qti-assessment-section identifier="inner" title="Inner" visible="true">
        <qti-assessment-item-ref identifier="REQ" href="/assets/api/kennisnet/ITEM001.xml">
          <qti-item-session-control show-feedback="true"/>
        </qti-assessment-item-ref>
      </qti-assessment-section>
      <qti-assessment-item-ref identifier="FREE" href="/assets/qti-conformance/Basic/T4-T7/items/text-entry.xml"/>
    </qti-assessment-section>
  </qti-test-part>
</qti-assessment-test>`;

/**
 * A test with a section inside a section: every item is listed once and numbered in the test's
 * order, and session control inherits per attribute (QTI 3 implementation guide §4.4.2). REQ, in
 * the inner section, declares only `show-feedback`; FREE, in the outer section, declares nothing.
 * The outer section sets `max-attempts="3"` and `allow-skipping="false"`.
 */
export const NestedSectionsKeepTheirItemsAndSessionControl: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    await step('The candidate opens a test whose outer section holds an inner section', async () => {
      await mountRequiredTest(canvasElement, undefined, NESTED_TEST);
      await loadedItem(canvasElement, 'Meerkeuzevraag één antwoord');
    });

    await step('computedContext lists each item once: REQ is item 1, FREE is item 2, as in the test', async () => {
      const items = computedItemList(canvasElement);
      expect(items.map(item => item.identifier).sort()).toEqual(['FREE', 'REQ']);
      expect(computedItems(canvasElement).REQ.index).toBe(1);
      expect(computedItems(canvasElement).FREE.index).toBe(2);
    });

    await step(
      'REQ declares only show-feedback: it shows feedback, and keeps max-attempts 3 and no skipping from the outer section',
      async () => {
        expect(computedItems(canvasElement).REQ.sessionControl).toMatchObject({
          showFeedback: true,
          maxAttempts: 3,
          allowSkipping: false
        });
      }
    );

    await step(
      'FREE declares nothing: max-attempts 3 and no skipping from the outer section, no feedback',
      async () => {
        expect(computedItems(canvasElement).FREE.sessionControl).toMatchObject({
          showFeedback: false,
          maxAttempts: 3,
          allowSkipping: false
        });
      }
    );
  }
};

/** A stored answer given to `state` before the test loads: the item opens valid, not invalid. */
export const ItemValidityAfterRestore: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    await mountRequiredTest(canvasElement, test => {
      test.state = {
        version: 1,
        test: {
          items: [{ identifier: 'REQ', variables: [{ identifier: 'RESPONSE', type: 'response', value: 'choice1' }] }],
          outcomes: []
        },
        session: { navItemRefId: 'REQ' }
      };
    });
    const item = await loadedItem(canvasElement, 'Meerkeuzevraag één antwoord');
    await waitFor(() => expect(within(item).getByText('Tin (Sn)').matches(':state(checked)')).toBe(true));

    await waitFor(() => expect(computedItems(canvasElement).REQ.valid).toBe(true), { timeout: 4000 });
  }
};

/**
 * `stateFromContexts` turns the `testContext` and position a 9.x host stored into a `state`: plain
 * JSON with declaration metadata, no `type`, and numbers as JSON numbers, as hosts saved it.
 */
export const StateFromStoredContexts: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const stored = {
      id: 'stored-1',
      navItemId: 'REQ',
      items: [
        {
          identifier: 'REQ',
          href: 'items/req.xml',
          variables: [
            { identifier: 'RESPONSE', cardinality: 'single', baseType: 'identifier', value: 'choice1' },
            { identifier: 'SCORE', cardinality: 'single', baseType: 'float', value: 1 }
          ]
        }
      ]
    };

    await step('stateFromContexts reads the stored context: values as strings, no declaration metadata', async () => {
      const state = stateFromContexts(stored, { navItemRefId: stored.navItemId });
      expect(state.version).toBe(1);
      expect(state.session.navItemRefId).toBe('REQ');
      expect(state.test.items[0].variables).toEqual([
        { identifier: 'RESPONSE', value: 'choice1' },
        { identifier: 'SCORE', value: '1' }
      ]);
    });

    await step('Assigned as state, the item reopens with the stored answer selected', async () => {
      await mountRequiredTest(canvasElement, test => {
        test.state = stateFromContexts(stored, { navItemRefId: stored.navItemId });
      });
      const item = await loadedItem(canvasElement, 'Meerkeuzevraag één antwoord');
      await waitFor(() => expect(within(item).getByText('Tin (Sn)').matches(':state(checked)')).toBe(true));
    });
  }
};

/**
 * `qc-test-state-refused` tells the host that a value it assigned to `state` could not be read. A
 * host assigns the state before the test is in the page, so the event is sent once the test has
 * loaded, where a listener on the page hears it.
 */
export const StateRefusedEvent: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const refused = fn();
    hostOf(canvasElement).addEventListener('qc-test-state-refused', e => refused((e as CustomEvent).detail));
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    const unreadable = { version: 2, answers: {} };

    await step('A stored state of another version is assigned: the test opens on its first item', async () => {
      await mountRequiredTest(canvasElement, test => {
        test.state = unreadable as unknown as QtiTestState;
      });
      await loadedItem(canvasElement, 'Meerkeuzevraag één antwoord');
    });

    await step('qc-test-state-refused reports it, with the value as given', async () => {
      await waitFor(() => expect(refused).toHaveBeenCalledTimes(1));
      expect(refused).toHaveBeenCalledWith({ message: expect.stringContaining('version 1'), state: unreadable });
    });
    warn.mockRestore();
  }
};

/**
 * `postLoadTestTransformCallback` is set on `qti-test` and applied by the `test-container`. A host
 * that renders its navigation and container inside a component's own shadow root still expects it
 * to run: context crosses a shadow root, and looking the test up with `closest()` does not.
 */
export const PostLoadTestTransformCallbackInsideAShadowRoot: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const test = document.createElement('qti-test') as QtiTest;
    test.setAttribute('navigate', 'item');
    const callback = fn(async (transformer: unknown) => transformer);
    test.postLoadTestTransformCallback = callback as unknown as QtiTest['postLoadTestTransformCallback'];

    const wrapper = document.createElement('div');
    const root = wrapper.attachShadow({ mode: 'open' });
    root.innerHTML = `<test-navigation><test-container test-url="${STIMULUS_TEST}"></test-container></test-navigation>`;
    test.append(wrapper);
    const loaded = new Promise(resolve => test.addEventListener('qc-test-rendered', resolve, { once: true }));
    hostOf(canvasElement).append(test);
    await loaded;

    expect(callback).toHaveBeenCalledTimes(1);
  }
};

/**
 * `outcomeProcessing()` runs the test's own outcome processing. A host that loads the test through
 * `test-container` has it in the container's shadow root, where a plain `querySelector` on the
 * `qti-test` does not reach: the call found nothing and returned `false` without a word.
 */
export const OutcomeProcessingInTheContainersShadowRoot: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement);
    host.replaceChildren();
    const container = document.createElement('div');
    render(
      html`<qti-test navigate="item">
        <test-navigation>
          <test-container test-url="/assets/api/biologie/assessment.xml"></test-container>
        </test-navigation>
      </qti-test>`,
      container
    );
    const test = container.querySelector<QtiTest>('qti-test');
    const loaded = new Promise(resolve => test.addEventListener('qc-test-rendered', resolve, { once: true }));
    host.append(container);
    await loaded;

    expect(test.outcomeProcessing(), 'found the test outcome processing').toBe(true);
  }
};

/**
 * `clock` is where the time spent under `qti-time-limits` comes from: a host sets it, for example to
 * `syncedClock(serverNow)` from `@qti-components/delivery`, and the time spent saved in
 * `state.session.timing` follows that clock, not the browser's.
 */
export const ClockMeasuresTimeLimits: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement }) => {
    let now = 1_000_000;
    const test = document.createElement('qti-test') as QtiTest;
    test.setAttribute('navigate', 'item');
    test.clock = { now: () => now };
    test.postLoadTestTransformCallback = (async transformer =>
      transformer.fn(xml => {
        const assessmentTest = xml.documentElement;
        const limits = xml.createElementNS(assessmentTest.namespaceURI, 'qti-time-limits');
        limits.setAttribute('max-time', '600');
        assessmentTest.insertBefore(limits, assessmentTest.querySelector('qti-test-part'));
      })) as QtiTest['postLoadTestTransformCallback'];
    test.innerHTML = `<test-navigation><test-container test-url="/assets/qti-conformance/Basic/T4-T7/assessment.xml"></test-container></test-navigation>`;
    hostOf(canvasElement).append(test);
    await loadedItem(canvasElement, ITEM_1);

    await waitFor(() => expect(test.state.session.timing?.test.since).toBe(now));
    now += 5_000;
    expect(test.state.session.timing?.test).toEqual({ spent: 5_000, since: now });
  }
};

/**
 * `view` says who looks at the test, and so which `view`-tagged content shows: the item's
 * candidate-only rubric block shows to the candidate and hides from a scorer. The host sets it as
 * an attribute or a property; the element never writes it back.
 */
export const ViewShowsTheContentForThatAudience: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`
    <div data-testid="host">
      <qti-test navigate="item" view="scorer">
        <test-navigation>
          <test-container test-url="/assets/qti-conformance/Basic/T4-T7/assessment.xml"></test-container>
        </test-navigation>
      </qti-test>
    </div>
  `,
  play: async ({ canvasElement, step }) => {
    const test = testOf(canvasElement)!;
    await loadedItem(canvasElement, ITEM_1);
    const rubric = await withinShadow(canvasElement).findByShadowText('candidate rubric block');

    await step('With view="scorer" in the markup, the candidate rubric block is hidden', async () => {
      expect(test.view).toBe('scorer');
      await waitFor(() => expect(rubric).not.toBeVisible());
    });

    await step('view set to candidate: the candidate rubric block shows', async () => {
      test.view = 'candidate';
      await waitFor(() => expect(rubric).toBeVisible());
      expect(test.getAttribute('view')).toBe('scorer');
    });
  }
};

/**
 * `postLoadTransformCallback` changes each item after it loads and before it shows, with the
 * item-ref it was loaded for: here it renames the item, and the item on screen has the new title.
 */
export const PostLoadTransformCallbackChangesEachItem: StoryObj = {
  parameters: { testTimeout: 60000 },
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const test = document.createElement('qti-test') as QtiTest;
    test.setAttribute('navigate', 'item');
    const callback = fn<QtiTest['postLoadTransformCallback'] & {}>((transformer, itemRef) =>
      transformer.fn(xml => xml.documentElement.setAttribute('title', `Changed for ${itemRef.identifier}`))
    );
    test.postLoadTransformCallback = callback;
    test.innerHTML = `<test-navigation><test-container test-url="/assets/qti-conformance/Basic/T4-T7/assessment.xml"></test-container></test-navigation>`;
    hostOf(canvasElement).append(test);

    await step('The first item shows under the title the callback gave it', async () => {
      await loadedItem(canvasElement, 'Changed for t1-test-entry-item1');
    });

    await step('The callback ran once, for that item-ref', async () => {
      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback.mock.calls[0][1].identifier).toBe('t1-test-entry-item1');
    });
  }
};
