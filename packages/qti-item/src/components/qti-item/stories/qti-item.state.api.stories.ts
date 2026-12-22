import { html } from 'lit';
import { expect, userEvent, waitFor } from 'storybook/test';
import { within as withinShadow } from 'shadow-dom-testing-library';

import { asSeed } from '@qti-components/base';

import type { QtiItemState } from '@qti-components/base';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import type { QtiItem } from '../qti-item';

/**
 * Saving and resuming a `<qti-item>` (`plans/host-api.md` → `<qti-item>`), as `<qti-test>` does for a
 * test: `qc-item-state-changed` hands out the state, `state` takes it back. And the methods and
 * requests a host uses on the item: `endAttempt()`, `reset()`, `getOutcome()`, `disabled`,
 * `readonly`, `qc-item-end-attempt`, `qc-item-switch-view`.
 */
const meta: Meta = {
  title: 'API Reference/Item host API/State',
  component: 'qti-item',
  parameters: { testTimeout: 30000 }
};
export default meta;

const CHOICE_ITEM = '/assets/qti-item/example-choice-item.xml';
const SHUFFLED_ITEM = '/assets/api/examples/items/choice_multiple.xml';
const SCORER_RUBRIC_ITEM = '/assets/tests/showcase/ITEM002.xml';
const ELEMENTS = ['Hydrogen', 'Helium', 'Carbon', 'Oxygen', 'Nitrogen', 'Chlorine'];

type Choice = HTMLElement & { internals: ElementInternals };

/** Mounts a `qti-item` at `src`; `before` runs before it connects, as a host sets it up. */
const mount = async (canvasElement: HTMLElement, src: string, before?: (qtiItem: QtiItem) => void) => {
  // query-exception: the story's own mount point.
  const host = canvasElement.querySelector<HTMLElement>('[data-testid="host"]')!;
  host.replaceChildren();
  const qtiItem = document.createElement('qti-item') as QtiItem;
  qtiItem.src = src;
  qtiItem.append(document.createElement('item-container'));
  before?.(qtiItem);
  host.append(qtiItem);
  await waitFor(() => expect(qtiItem.item).toBeTruthy(), { timeout: 10000 });
  return qtiItem;
};

const choice = async (canvasElement: HTMLElement, text: RegExp) =>
  (await withinShadow(canvasElement).findByShadowText(text, {}, { timeout: 10000 })) as Choice;

const valueIn = (state: QtiItemState | undefined, identifier: string) =>
  state?.variables.find(v => v.identifier === identifier)?.value;

/** The order of the six choices on screen. */
const order = async (canvasElement: HTMLElement) => {
  const choices = await Promise.all(ELEMENTS.map(name => choice(canvasElement, new RegExp(`^\\s*${name}\\s*$`))));
  choices.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  return choices.map(c => c.textContent?.trim());
};

/**
 * `qc-item-state-changed` sends the item's state when the candidate answers; given back to `state`
 * of a new `qti-item`, before it loads, the candidate finds the answer where they left it.
 */
export const StateSavesAndResumesTheAnswer: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const sent: QtiItemState[] = [];
    let qtiItem = await mount(canvasElement, CHOICE_ITEM, i =>
      i.addEventListener('qc-item-state-changed', e => sent.push(e.detail))
    );

    let saved: QtiItemState;
    await step('The candidate chooses A: the item sends its state, with A as the response', async () => {
      sent.length = 0;
      await userEvent.click(await choice(canvasElement, /stay with your luggage/));
      await waitFor(() => expect(valueIn(sent.at(-1), 'RESPONSE')).toBe('ChoiceA'));
      saved = sent.at(-1)!;
      expect(saved.identifier).toBe(qtiItem.item?.identifier);
      expect(saved.variables.find(v => v.identifier === 'RESPONSE')?.type).toBe('response');
      expect(qtiItem.state).toEqual(saved);
    });

    await step('The state saved as JSON, given to a new item before it loads: A is chosen again', async () => {
      const stored = JSON.parse(JSON.stringify(saved));
      qtiItem = await mount(canvasElement, CHOICE_ITEM, i => (i.state = stored));
      const choiceA = await choice(canvasElement, /stay with your luggage/);
      await waitFor(() => expect(choiceA.internals.states.has('checked')).toBe(true));
      expect(valueIn(qtiItem.state, 'RESPONSE')).toBe('ChoiceA');
    });

    await step('A state saved in a test, under its item-ref: the item keeps that identifier', async () => {
      const inATest = { ...saved, identifier: 'REF-IN-A-TEST' };
      qtiItem = await mount(canvasElement, CHOICE_ITEM, i => (i.state = inATest));
      await waitFor(() => expect(valueIn(qtiItem.state, 'RESPONSE')).toBe('ChoiceA'));
      expect(qtiItem.state?.identifier).toBe('REF-IN-A-TEST');
    });

    await step('A state given after the item loaded applies too: the response is empty again', async () => {
      qtiItem.state = {
        ...saved,
        variables: saved.variables
          .filter(v => v.identifier !== 'RESPONSE')
          .concat({ identifier: 'RESPONSE', type: 'response', value: null })
      };
      await waitFor(() => expect(valueIn(qtiItem.state, 'RESPONSE')).toBeNull());
    });
  }
};

/** The seed the choices were shuffled with is in the state, so a resumed item keeps their order. */
export const StateKeepsTheShuffleOrder: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const seeded = (seed: string) => (i: QtiItem) => {
      i.qtiContext = {
        QTI_CONTEXT: {
          testIdentifier: '',
          candidateIdentifier: '',
          environmentIdentifier: 'default',
          seed: asSeed(seed)
        }
      };
    };
    const first = await mount(canvasElement, SHUFFLED_ITEM, seeded('candidate-1'));
    const firstOrder = await order(canvasElement);
    const saved = first.state!;

    await step('The state names the seed the choices were shuffled with', async () => {
      expect(saved.seed).toBe('candidate-1');
    });

    await step('Another seed gives another order (the control)', async () => {
      await mount(canvasElement, SHUFFLED_ITEM, seeded('candidate-2'));
      expect(await order(canvasElement)).not.toEqual(firstOrder);
    });

    await step('The saved state on a host with another seed: the first order again', async () => {
      await mount(canvasElement, SHUFFLED_ITEM, i => {
        seeded('candidate-2')(i);
        i.state = saved;
      });
      expect(await order(canvasElement)).toEqual(firstOrder);
    });

    await step('The saved state given before src, as a framework may set them: the first order again', async () => {
      // query-exception: the story's own mount point.
      const host = canvasElement.querySelector<HTMLElement>('[data-testid="host"]')!;
      host.replaceChildren();
      const qtiItem = document.createElement('qti-item') as QtiItem;
      seeded('candidate-2')(qtiItem);
      qtiItem.state = saved;
      qtiItem.src = SHUFFLED_ITEM;
      qtiItem.append(document.createElement('item-container'));
      host.append(qtiItem);
      await waitFor(() => expect(qtiItem.item).toBeTruthy(), { timeout: 10000 });
      expect(await order(canvasElement)).toEqual(firstOrder);
    });
  }
};

/** `endAttempt()` ends the attempt and scores it; `reset()` goes back to the declared defaults. */
export const EndAttemptScoresAndResetClears: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const qtiItem = await mount(canvasElement, CHOICE_ITEM);
    await userEvent.click(await choice(canvasElement, /stay with your luggage/));
    await waitFor(() => expect(valueIn(qtiItem.state, 'RESPONSE')).toBe('ChoiceA'));

    await step('The candidate chose the correct A; endAttempt(): score 1, one attempt', async () => {
      expect(qtiItem.endAttempt()).toBe(true);
      await waitFor(() => expect(Number(qtiItem.getOutcome('SCORE')?.value)).toBe(1));
      expect(valueIn(qtiItem.state, 'numAttempts')).toBe('1');
    });

    await step('reset(): no response, no attempts', async () => {
      qtiItem.reset();
      await waitFor(() => expect(valueIn(qtiItem.state, 'RESPONSE')).toBeNull());
      expect(valueIn(qtiItem.state, 'numAttempts')).toBe('0');
    });

    await step(
      'A button beside the item sends qc-item-end-attempt: the attempt ends as with endAttempt()',
      async () => {
        await userEvent.click(await choice(canvasElement, /stay with your luggage/));
        await waitFor(() => expect(valueIn(qtiItem.state, 'RESPONSE')).toBe('ChoiceA'));
        qtiItem.firstElementChild!.dispatchEvent(new CustomEvent('qc-item-end-attempt', { detail: {}, bubbles: true }));
        await waitFor(() => expect(valueIn(qtiItem.state, 'numAttempts')).toBe('1'));
      }
    );
  }
};

/** `disabled` and `readonly` on `qti-item` lock its item, before or after it loads. */
export const DisabledAndReadonlyLockTheItem: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const qtiItem = await mount(canvasElement, CHOICE_ITEM, i => (i.disabled = true));
    const choiceA = await choice(canvasElement, /stay with your luggage/);

    await step(
      'disabled set before it loads: the choices say they are disabled, choosing A changes nothing',
      async () => {
        await waitFor(() => expect(choiceA.internals.ariaDisabled).toBe('true'));
        await userEvent.click(choiceA);
        expect(valueIn(qtiItem.state, 'RESPONSE')).toBeNull();
      }
    );

    await step('disabled cleared, readonly set: the choices say they are read-only', async () => {
      qtiItem.disabled = false;
      qtiItem.readonly = true;
      await waitFor(() => expect(choiceA.internals.ariaReadOnly).toBe('true'));
      await userEvent.click(choiceA);
      expect(valueIn(qtiItem.state, 'RESPONSE')).toBeNull();
    });
  }
};

/** A control beside the item asks for another audience with `qc-item-switch-view`. */
export const SwitchViewRequestShowsTheScorerContent: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const qtiItem = await mount(canvasElement, SCORER_RUBRIC_ITEM);

    await step('qc-item-switch-view to scorer: the item is shown to the scorer', async () => {
      qtiItem.firstElementChild!.dispatchEvent(
        new CustomEvent('qc-item-switch-view', { detail: { view: 'scorer' }, bubbles: true })
      );
      await waitFor(() => expect(qtiItem.view).toBe('scorer'));
    });
  }
};

/** A scoring control beside the item asks for a score with `qc-item-set-outcomes`; `<qti-item>` applies it. */
export const SetOutcomesRequestFromBesideTheItem: StoryObj = {
  render: () => html`<div data-testid="host"></div>`,
  play: async ({ canvasElement, step }) => {
    const qtiItem = await mount(canvasElement, CHOICE_ITEM);

    await step('qc-item-set-outcomes with a score of 1: the item holds it', async () => {
      qtiItem.firstElementChild!.dispatchEvent(
        new CustomEvent('qc-item-set-outcomes', {
          detail: { outcomes: [{ identifier: 'SCORE', value: '1' }] },
          bubbles: true
        })
      );
      await waitFor(() => expect(qtiItem.getOutcome('SCORE')?.value).toBe('1'));
    });
  }
};
