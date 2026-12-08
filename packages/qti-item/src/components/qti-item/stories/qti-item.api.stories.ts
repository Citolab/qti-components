import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { asSeed } from '@qti-components/base';

import { getAssessmentItemFromItemContainer } from '../../../../../../tools/testing/test-utils';

import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiItem } from '../qti-item';

/**
 * The host API of `<qti-item>` (`plans/host-api.md` → `<qti-item>`), and of the item you reach
 * through it: what a host sets, calls and listens to on a standalone item.
 */
const meta: Meta = {
  title: 'API Reference/Item host API',
  component: 'qti-item',
  parameters: { testTimeout: 30000 }
};
export default meta;

const CHOICE_ITEM = '/assets/qti-item/example-choice-item.xml';
const SCORER_RUBRIC_ITEM = '/assets/tests/showcase/ITEM002.xml';
const SHUFFLED_ITEM = '/assets/api/examples/items/choice_multiple.xml';
/** The six choices of the shuffled item. */
const ELEMENTS = ['Hydrogen', 'Helium', 'Carbon', 'Oxygen', 'Nitrogen', 'Chlorine'];

/** The rendered item, as `item(id)` hands it out: the members this file checks. */
type Item = HTMLElement & {
  identifier: string;
  disabled: boolean;
  readonly: boolean;
  processResponse(countNumAttempts?: boolean): boolean;
  getOutcome(id: string): { value: unknown } | undefined;
  getVariable(id: string): { value: unknown } | undefined;
};

/** A choice of the item, with the accessible state it reports. */
type Choice = HTMLElement & { internals: ElementInternals };

// query-exception: qti-item is the host element under test; it has no accessible role or name.
const itemOf = (canvasElement: HTMLElement) => canvasElement.querySelector<QtiItem>('qti-item')!;

const loadedItem = async (canvasElement: HTMLElement) =>
  (await waitFor(
    async () => {
      const item = await getAssessmentItemFromItemContainer(canvasElement);
      if (!item) throw new Error('the item is not loaded yet');
      return item;
    },
    { timeout: 10000 }
  )) as Item;

/** A choice by its text. Choices take their role from `ElementInternals`, which testing-library does not read. */
const choice = async (canvasElement: HTMLElement, text: RegExp) =>
  (await withinShadow(canvasElement).findByShadowText(text, {}, { timeout: 10000 })) as Choice;

const responseOf = (item: Item) => item.getVariable('RESPONSE')?.value ?? null;

/** `setOutcomes` applies scores from a backend or a human scorer, in the shape the item reports them. */
export const SetOutcomesSetsTheScore: StoryObj = {
  render: () => html`
    <qti-item>
      <item-container item-url=${CHOICE_ITEM}></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    const qtiItem = itemOf(canvasElement);
    const assessmentItem = await loadedItem(canvasElement);

    await step('A scorer gives a score of 1: the item reports it once and holds it', async () => {
      const reported = new Promise<CustomEvent>(resolve =>
        qtiItem.addEventListener('qc-item-outcomes-changed', e => resolve(e as CustomEvent), { once: true })
      );
      qtiItem.setOutcomes([{ identifier: 'SCORE', value: '1' }]);
      expect((await reported).detail.outcomes).toEqual([{ identifier: 'SCORE', value: '1' }]);
      expect(assessmentItem.getOutcome('SCORE')?.value).toBe('1');
    });
  }
};

/** `view` says who looks at the item: a scorer sees the scorer's rubric, a candidate does not. */
export const ViewShowsTheContentForThatAudience: StoryObj = {
  render: () => html`
    <qti-item>
      <item-container item-url=${SCORER_RUBRIC_ITEM}></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    const qtiItem = itemOf(canvasElement);
    await loadedItem(canvasElement);
    const rubric = await withinShadow(canvasElement).findByShadowText('Lesotho lies entirely within South Africa.');

    await step('By default the candidate looks: the scorer rubric is hidden', async () => {
      expect(qtiItem.view).toBe('candidate');
      await waitFor(() => expect(rubric).not.toBeVisible());
    });

    await step('view set to scorer: the scorer rubric shows', async () => {
      qtiItem.view = 'scorer';
      await waitFor(() => expect(rubric).toBeVisible());
    });

    await step('view set back to candidate: the scorer rubric is hidden again', async () => {
      qtiItem.view = 'candidate';
      await waitFor(() => expect(rubric).not.toBeVisible());
    });
  }
};

/**
 * `qtiContext` carries the shuffle seed for a first load: the same seed gives the same order of
 * choices, so a candidate who comes back sees the item as they left it.
 */
export const QtiContextSeedFixesTheChoiceOrder: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const host = withinShadow(canvasElement).getByTestId('host');

    /** Loads the shuffled item with `seed` in its own `qti-item` and gives the order of its choices. */
    const orderWith = async (seed: string) => {
      host.replaceChildren();
      const qtiItem = document.createElement('qti-item') as QtiItem;
      qtiItem.qtiContext = {
        QTI_CONTEXT: {
          testIdentifier: '',
          candidateIdentifier: '',
          environmentIdentifier: 'default',
          seed: asSeed(seed)
        }
      };
      const container = document.createElement('item-container');
      container.setAttribute('item-url', SHUFFLED_ITEM);
      qtiItem.append(container);
      host.append(qtiItem);
      await loadedItem(canvasElement);
      const choices = await Promise.all(ELEMENTS.map(name => choice(host, new RegExp(`^\\s*${name}\\s*$`))));
      // The order on screen: each choice sorted by where it stands in the page.
      choices.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      return choices.map(choice => choice.textContent?.trim());
    };

    const first = await orderWith('candidate-1');

    await step('Another seed gives another order of the six choices (the control)', async () => {
      expect(await orderWith('candidate-2')).not.toEqual(first);
    });

    await step('The same seed again gives the same order', async () => {
      expect(await orderWith('candidate-1')).toEqual(first);
    });
  }
};

/**
 * `qc-item-rendered` says the item is in the page, the moment to decorate it;
 * `qc-item-response-changed` says the candidate changed an answer.
 */
export const RenderedAndResponseChangedReachTheHost: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const host = withinShadow(canvasElement).getByTestId('host');
    const qtiItem = document.createElement('qti-item') as QtiItem;
    const heard: Record<string, unknown[]> = {};
    for (const name of ['qc-item-rendered', 'qc-item-response-changed']) {
      qtiItem.addEventListener(name, e => (heard[name] ??= []).push((e as CustomEvent).detail));
    }
    qtiItem.innerHTML = `<item-container item-url="${CHOICE_ITEM}"></item-container>`;
    host.append(qtiItem);
    const item = await loadedItem(canvasElement);

    await step('The item is in the page: qc-item-rendered is sent once, with the item', async () => {
      await waitFor(() => expect(heard['qc-item-rendered']).toHaveLength(1));
      expect(heard['qc-item-rendered'][0]).toBe(item);
    });

    await step(
      'The candidate chooses A: qc-item-response-changed names the item, the response and the answer',
      async () => {
        await userEvent.click(await choice(canvasElement, /stay with your luggage/));
        await waitFor(() => expect(heard['qc-item-response-changed']).toHaveLength(1));
        expect(heard['qc-item-response-changed'][0]).toEqual({
          item: 'ITM-choice',
          responseIdentifier: 'RESPONSE',
          response: 'ChoiceA'
        });
        // `item` is the item's identifier here, as in `qc-item-outcomes-changed`.
      }
    );
  }
};

/** The item's `disabled` locks it: the candidate cannot answer, until it is unlocked. */
export const DisabledItemTakesNoAnswer: StoryObj = {
  render: () => html`
    <qti-item>
      <item-container item-url=${CHOICE_ITEM}></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    const item = await loadedItem(canvasElement);
    const choiceA = await choice(canvasElement, /stay with your luggage/);

    await step('disabled set: the choices say they are disabled, and choosing A changes nothing', async () => {
      item.disabled = true;
      await waitFor(() => expect(choiceA.internals.ariaDisabled).toBe('true'));
      await userEvent.click(choiceA);
      expect(responseOf(item)).toBeNull();
    });

    await step('disabled cleared: choosing A answers A', async () => {
      item.disabled = false;
      await waitFor(() => expect(choiceA.internals.ariaDisabled).toBeNull());
      await userEvent.click(choiceA);
      await waitFor(() => expect(responseOf(item)).toBe('ChoiceA'));
    });
  }
};

/** The item's `readonly` shows the answers but takes no new ones. */
export const ReadonlyItemKeepsItsAnswer: StoryObj = {
  render: () => html`
    <qti-item>
      <item-container item-url=${CHOICE_ITEM}></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    const item = await loadedItem(canvasElement);
    const choiceA = await choice(canvasElement, /stay with your luggage/);
    const choiceB = await choice(canvasElement, /look after your luggage/);

    await step('The candidate chooses A', async () => {
      await userEvent.click(choiceA);
      await waitFor(() => expect(responseOf(item)).toBe('ChoiceA'));
    });

    await step('readonly set: the choices say they are read-only, and choosing B keeps A', async () => {
      item.readonly = true;
      await waitFor(() => expect(choiceB.internals.ariaReadOnly).toBe('true'));
      await userEvent.click(choiceB);
      expect(responseOf(item)).toBe('ChoiceA');
      expect(choiceA.internals.states.has('checked')).toBe(true);
    });
  }
};

/**
 * `processResponse()` runs response processing now. It counts an attempt, unless it is called with
 * `false`; it answers whether the item has response processing at all.
 */
export const ProcessResponseScoresTheItem: StoryObj = {
  render: () => html`
    <qti-item>
      <item-container item-url=${CHOICE_ITEM}></item-container>
    </qti-item>
  `,
  play: async ({ canvasElement, step }) => {
    const item = await loadedItem(canvasElement);
    await userEvent.click(await choice(canvasElement, /stay with your luggage/));
    await waitFor(() => expect(responseOf(item)).toBe('ChoiceA'));

    await step('The candidate chose the correct A; processResponse(): score 1, one attempt', async () => {
      expect(item.processResponse()).toBe(true);
      await waitFor(() => expect(Number(item.getOutcome('SCORE')?.value)).toBe(1));
      expect(Number(item.getVariable('numAttempts')?.value)).toBe(1);
    });

    await step('The candidate changes to the wrong B; processResponse(false): score 0, still one attempt', async () => {
      await userEvent.click(await choice(canvasElement, /look after your luggage/));
      await waitFor(() => expect(responseOf(item)).toBe('ChoiceB'));
      expect(item.processResponse(false)).toBe(true);
      await waitFor(() => expect(Number(item.getOutcome('SCORE')?.value)).toBe(0));
      expect(Number(item.getVariable('numAttempts')?.value)).toBe(1);
    });
  }
};
