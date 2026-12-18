import '@citolab/qti-components/corrections';
import '@qti-components/extended/register';
import correctionsCss from '@citolab/qti-components/corrections-css';
import { afterEach, describe, expect, it } from 'vitest';
import { stateFromContexts } from '@citolab/qti-components';

import { DEMONSTRATION_TEST } from './delivery.fixtures';
import storedPlayerState from './fixtures/stored-player-state.json';
import {
  choose,
  itemOpened,
  placeTest,
  removeTests,
  renderedItem,
  savedValue,
  settle,
  valueOf,
  type PlacedTest,
  type PlaceOptions
} from './host-harness';

import type { QtiAssessmentItem, QtiAssessmentTest, QtiTestState } from '@citolab/qti-components';
import type { ConfigContext } from '@citolab/qti-components';
import type { CorrectionConfig, QtiTestCorrection } from '@citolab/qti-components/corrections';

/**
 * `<qti-test>` in a delivery player, through the public API only: start-up, resume from a stored
 * state, navigation, a host's sheet, decoration on render, a formative check with a score from a
 * backend, a summative submit and review, the answer key and the test rubric. A failing test means
 * the library breaks what a host built on `plans/host-api.md`.
 *
 * Origin: modelled on the Kennisnet player (Wikiwijs Toetsen, Angular) in the 10.0 shape
 * `plans/host-migration/kennisnet.md` gives it; the comments name the host code each test follows.
 * Host flows as pages live in qti-player and run against every package PR (`host-flows`).
 *
 * Read from the host's source (read only, not run): `projects/shared/src/lib/qti/{qti-test,
 * test-container,events}.ts`, `projects/shared/src/lib/player/store/{events,navigation}.ts`,
 * `store/actions/{load,persist,check-item,submit}.ts`, `projects/player/src/app/components/player.ts`
 * and `qti/item/{select-point-interaction,response-heading}.ts`. Each test names the host code it
 * models. What the host API cannot express yet is an `it.todo` naming the roadmap phase, or a gap
 * written up in `kennisnet.md` and roadmap 5 phase 10 → Found.
 */

type DeliveredTest = PlacedTest & { test: QtiTestCorrection };

/**
 * What the player keeps next to the test's state (`model/state.ts`, `PlayerState`), as its backend
 * returns it (`{ sharedState, playerState }`). The fixture is built from that type with values for
 * the demonstration test, not exported from a real session.
 */
type StoredPlayerState = typeof storedPlayerState;

/**
 * The player's sheet: its own look on parts and states, and the corrections sheet, both in
 * `test-container`'s `<template><style>` (was: fetched and appended to the shadow root,
 * `player.ts:189-226`). The colours are markers to read back.
 */
const PLAYER_CSS = `${correctionsCss}
qti-prompt { color: rgb(1, 2, 3); }
qti-simple-choice:state(candidate-incorrect) { outline-color: rgb(4, 5, 6); }
qti-simple-choice:state(candidate-correct) { outline-color: rgb(7, 8, 9); }
`;

/** `select-point-interaction.ts:10-12`, the usage text the player puts after the interaction. */
const SELECT_POINT_INFO = 'Klik op de plek van de afbeelding waar je een pin wilt zetten.';

/**
 * `<qti-test>` as the player's directive sets it up (`qti/qti-test.ts`): navigating by item, its
 * delivery options as attributes, the corrections options through `configContext` (they have no
 * attribute yet), the modal-feedback subclass and the inline choice's prompt through
 * `qc-item-transform` (was: `postLoadTransformCallback`, `store/events.ts:139-141`, and the
 * `inlineChoicePrompt` option), and the player's CSS.
 */
const placeDeliveredTest = (options: Partial<PlaceOptions> = {}): DeliveredTest =>
  placeTest({
    src: DEMONSTRATION_TEST,
    css: PLAYER_CSS,
    ...options,
    attributes: {
      navigate: 'item',
      'disable-at-max-choices': true,
      ...options.attributes
    },
    before: test => {
      // The corrections keys pass through `configContext` (host-api.md → Delivery options), typed
      // with the public `CorrectionConfig`.
      const config: ConfigContext & CorrectionConfig = {
        correctResponseMode: 'full'
      };
      test.configContext = config;
      test.addEventListener('qc-item-transform', ({ detail }) =>
        detail.transformer.extendElementName('qti-modal-feedback', 'custom').fn(xml => {
          for (const el of xml.querySelectorAll('qti-inline-choice-interaction:not([data-prompt])')) {
            el.setAttribute('data-prompt', 'selecteer');
          }
        })
      );
      options.before?.(test);
    }
  }) as DeliveredTest;

/** The player's `getState` request: the stored record after a delay, as a promise (`actions/load.ts`). */
const getState = (record: StoredPlayerState | null, delay = 300) =>
  new Promise<StoredPlayerState | null>(resolve => setTimeout(() => resolve(record), delay));

/** The stored record turned into a `state` to assign (`kennisnet.md` → "The test starts by itself"). */
const toState = (record: StoredPlayerState | null): QtiTestState | null =>
  record ? stateFromContexts(record.sharedState.testContext, { navItemRefId: record.sharedState.currentItemId }) : null;

/** The navigations that ended, by item-ref, in order. */
const navigatedIds = ({ log }: PlacedTest) => log.named<{ id: string }>('qc-test-navigated').map(e => e.detail.id);

describe('qti-test in a delivery player', { timeout: 60000 }, () => {
  afterEach(removeTests);

  describe('start-up', () => {
    it('opens the first item, with one navigation, when the state promise finds no stored session', async () => {
      const player = placeDeliveredTest({ before: test => (test.state = getState(null).then(toState)) });

      await itemOpened(player, 'ITEM001');
      await settle();

      expect(navigatedIds(player)).toEqual(['ITEM001']);
    });

    it('takes its delivery options as attributes, keeping the corrections options in configContext', async () => {
      const player = placeDeliveredTest();
      await itemOpened(player, 'ITEM001');
      const { test } = player;

      expect(test.disableAtMaxChoices).toBe(true);
      expect(test.configContext).toMatchObject({
        disableAtMaxChoices: true,
        correctResponseMode: 'full'
      });
    });

    it('reads the test title from qc-test-loaded', async () => {
      const player = placeDeliveredTest();
      await itemOpened(player, 'ITEM001');

      const loaded = player.log.last<QtiAssessmentTest>('qc-test-loaded');
      expect(loaded?.detail.title).toBe('Kennisnet Demonstratietoets');
    });

    it('opens a deep-linked item with start-at, not with navigateTo', async () => {
      const player = placeDeliveredTest({ attributes: { 'start-at': 'ITEM006' } });

      await itemOpened(player, 'ITEM006');
      await settle();

      expect(navigatedIds(player)).toEqual(['ITEM006']);
    });
  });

  describe('resume', () => {
    it('restores a stored 9.x session through stateFromContexts in the state promise, on the saved item', async () => {
      const player = placeDeliveredTest({ before: test => (test.state = getState(storedPlayerState).then(toState)) });

      const item3 = await itemOpened(player, 'ITEM003');
      await settle();
      expect(navigatedIds(player), 'one navigation, straight to the saved item').toEqual(['ITEM003']);
      expect(valueOf(item3, 'RESPONSE')).toBe('refractie');

      player.test.navigateTo('item', 'ITEM001');
      const item1 = await itemOpened(player, 'ITEM001');
      expect(valueOf(item1, 'RESPONSE')).toBe('choice3');
      expect(valueOf(item1, 'SCORE')).toBe('1');
      expect(valueOf(item1, 'numAttempts')).toBe('1');

      // Checked once with QTI's default `max-attempts` (1): closed after the reload too.
      await expect.poll(() => item1.disabled).toBe(true);
    });

    it('a resumed closed item takes no answer: a click on another choice leaves its response', async () => {
      // Its attempt is used before the item first renders, so the interaction is disabled from the
      // start and has to pass that on to its choices then, not only on a later change.
      const player = placeDeliveredTest({ before: test => (test.state = getState(storedPlayerState).then(toState)) });
      await itemOpened(player, 'ITEM003');
      player.test.navigateTo('item', 'ITEM001');
      const item1 = await itemOpened(player, 'ITEM001');
      await expect.poll(() => item1.disabled).toBe(true);
      await settle();
      // Disabled the way the theme and the Tab order see it, not only to a click.
      const choice1 = item1.querySelector<HTMLElement>('[identifier="choice1"]')!;
      expect(choice1.matches(':state(disabled)')).toBe(true);
      expect(choice1.tabIndex).toBe(-1);

      choose(item1, 'choice1');
      await settle();

      expect(valueOf(item1, 'RESPONSE')).toBe('choice3');
    });

    it('resumes from the state it saved from qc-test-state-changed, with the host fields beside it', async () => {
      // `persist.ts`: the player saves its own fields (`currentItemId`, `maxIndex`, `submitted`,
      // `manualScores`) next to the test's state, on every change.
      const saved: { state: QtiTestState; currentItemId: string; maxIndex: number }[] = [];
      const first = placeDeliveredTest();
      first.test.addEventListener('qc-test-state-changed', e =>
        saved.push({ state: e.detail, currentItemId: e.detail.session.navItemRefId ?? '', maxIndex: 1 })
      );
      await itemOpened(first, 'ITEM001');
      first.test.navigateTo('item', 'ITEM002');
      const item2 = await itemOpened(first, 'ITEM002');
      choose(item2, 'choice1');
      choose(item2, 'choice4');
      // Multiple cardinality: the order is the order chosen in, which shuffling may change.
      const sorted = (value: unknown) => [...((value as string[]) ?? [])].sort();
      await expect
        .poll(() => sorted(savedValue(saved.at(-1)?.state as QtiTestState, 'ITEM002', 'RESPONSE')))
        .toEqual(['choice1', 'choice4']);
      removeTests();

      // What the backend gives back is JSON.
      const record = JSON.parse(JSON.stringify(saved.at(-1)));
      const second = placeDeliveredTest({ before: test => (test.state = Promise.resolve(record.state)) });

      const resumed = await itemOpened(second, record.currentItemId);
      expect(resumed.identifier).toBe('ITEM002');
      expect(sorted(valueOf(resumed, 'RESPONSE'))).toEqual(['choice1', 'choice4']);
    });
  });

  describe('navigation', () => {
    it('moves by a menu and next and previous buttons, each through navigateTo', async () => {
      // `navigation.ts` keeps the cursor; the directive calls `navigateTo('item', id)` for it.
      const player = placeDeliveredTest();
      await itemOpened(player, 'ITEM001');

      for (const id of ['ITEM002', 'ITEM010', 'ITEM009', 'ITEM016']) {
        player.test.navigateTo('item', id);
        const item = await itemOpened(player, id);
        expect(item.identifier).toBe(id);
      }
      expect(navigatedIds(player)).toEqual(['ITEM001', 'ITEM002', 'ITEM010', 'ITEM009', 'ITEM016']);
    });

    it('keeps the test while the host hides it behind intro and result pages', async () => {
      // `qti-test.ts:49`: `display: none` instead of removing the element, so nothing reloads.
      const player = placeDeliveredTest();
      const item1 = await itemOpened(player, 'ITEM001');
      choose(item1, 'choice2');

      player.test.style.display = 'none';
      player.test.navigateTo('item', 'ITEM002');
      await itemOpened(player, 'ITEM002');
      player.test.style.display = 'block';

      player.test.navigateTo('item', 'ITEM001');
      const again = await itemOpened(player, 'ITEM001');
      expect(valueOf(again, 'RESPONSE')).toBe('choice2');
    });

    it('loads the item on screen again when it navigates to it (a reload after submit)', async () => {
      // After submit the backend serves the item with its answer model; the player loads the item
      // on screen again for it. Today it sends `qti-request-navigation` from `<test-navigation>`.
      const player = placeDeliveredTest();
      const before = await itemOpened(player, 'ITEM001');
      const fetched: string[] = [];
      const fetch = window.fetch;
      window.fetch = (input, init) => {
        fetched.push(String(input));
        return fetch(input, init);
      };
      try {
        player.log.clear();
        player.test.navigateTo('item', 'ITEM001');
        const after = await itemOpened(player, 'ITEM001');
        expect(after).not.toBe(before);
        expect(fetched.filter(url => url.endsWith('ITEM001.xml'))).toHaveLength(1);
      } finally {
        window.fetch = fetch;
      }
    });
  });

  describe('styling', () => {
    it("puts the host's sheet in test-container's <template><style>, where it reaches the items", async () => {
      const player = placeDeliveredTest();
      const item1 = await itemOpened(player, 'ITEM001');

      const prompt = item1.querySelector('qti-prompt')!;
      await expect.poll(() => getComputedStyle(prompt).color).toBe('rgb(1, 2, 3)');
    });
  });

  describe('decoration in qc-item-rendered', () => {
    /** `select-point-interaction.ts:77-85`, moved from a MutationObserver to `qc-item-rendered`. */
    const addSelectPointInfo = (event: Event) => {
      renderedItem(event as CustomEvent)
        .querySelectorAll('qti-select-point-interaction')
        .forEach(interaction => {
          if (interaction.nextElementSibling?.classList.contains('select-point-info')) return;
          const info = document.createElement('div');
          info.className = 'select-point-info';
          info.textContent = SELECT_POINT_INFO;
          interaction.after(info);
        });
    };

    it('puts the usage text after each select-point interaction, once per render', async () => {
      const player = placeDeliveredTest({
        before: test => test.addEventListener('qc-item-rendered', addSelectPointInfo)
      });
      await itemOpened(player, 'ITEM001');

      const infoOf = (item: QtiAssessmentItem) => item.querySelectorAll('.select-point-info');

      player.test.navigateTo('item', 'ITEM016');
      const item16 = await itemOpened(player, 'ITEM016');
      expect(infoOf(item16)).toHaveLength(1);
      expect(item16.querySelector('qti-select-point-interaction')?.nextElementSibling?.textContent).toBe(
        SELECT_POINT_INFO
      );

      player.test.navigateTo('item', 'ITEM015');
      await itemOpened(player, 'ITEM015');
      player.test.navigateTo('item', 'ITEM016');
      const again = await itemOpened(player, 'ITEM016');
      expect(infoOf(again)).toHaveLength(1);
    });

    it.todo('adds the "Juiste antwoord" heading above the answer key in qc-item-answer-key-shown (roadmap 5 phase 9)');
    it.todo('adds the check, cross and minus icons to the verdicts in qc-item-correction-shown (roadmap 5 phase 9)');
    it.todo(
      'reads assessmentItemRefId in a microtask from qc-item-rendered instead of pairing it with qc-test-navigated (#550)'
    );
  });

  describe('check (formative)', () => {
    /** The scoring backend's answer for one item (`response-processing.ts`, `postItemResponses`). */
    const backend = (href: string, responses: Record<string, unknown>) => {
      expect(href).toMatch(/ITEM001\.xml$/);
      return Promise.resolve({ SCORE: responses.RESPONSE === 'choice3' ? 1 : 0 });
    };

    /** `actions/check-item.ts`: post the answers, apply the outcomes, show the verdicts. */
    const check = async ({ test, log }: DeliveredTest, refId: string) => {
      // The responses come from the saved state; `href` from the test's item-ref (kennisnet.md →
      // "`href` is not in `state`"): the test element `qc-test-loaded` gives holds them.
      const state = test.state as QtiTestState;
      const responses = Object.fromEntries(
        state.test.items
          .find(i => i.identifier === refId)!
          .variables.filter(v => v.type === 'response')
          .map(v => [v.identifier, v.value])
      );
      const loaded = log.last<QtiAssessmentTest>('qc-test-loaded')!.detail;
      const href = loaded.querySelector(`qti-assessment-item-ref[identifier="${refId}"]`)!.getAttribute('href')!;

      const outcomes = await backend(href, responses);
      const numAttempts = Number(savedValue(state, refId, 'numAttempts') ?? 0);

      test.setOutcomes(
        Object.entries(outcomes).map(([identifier, value]) => ({ identifier, value: String(value) })),
        refId
      );
      test.updateItemVariables(refId, [
        { identifier: 'numAttempts', value: String(numAttempts + 1) },
        { identifier: 'completionStatus', value: 'completed' }
      ]);
      test.showCandidateCorrection(true);
    };

    it('applies the backend score, saves it, and marks the answer wrong', async () => {
      const player = placeDeliveredTest();
      const item1 = await itemOpened(player, 'ITEM001');
      choose(item1, 'choice1');

      await check(player, 'ITEM001');

      const state = player.test.state as QtiTestState;
      expect(savedValue(state, 'ITEM001', 'SCORE')).toBe('0');
      expect(savedValue(state, 'ITEM001', 'numAttempts')).toBe('1');
      expect(savedValue(state, 'ITEM001', 'completionStatus')).toBe('completed');
      expect(player.log.last<{ outcomes: unknown[] }>('qc-item-outcomes-changed')?.detail.outcomes).toContainEqual({
        identifier: 'SCORE',
        value: '0'
      });
      const chosen = item1.querySelector('qti-simple-choice[identifier="choice1"]')!;
      await expect.poll(() => getComputedStyle(chosen).outlineColor).toBe('rgb(4, 5, 6)');
    });

    it("closes the item at the first check when the package leaves max-attempts at QTI's default", async () => {
      // The test has no `qti-item-session-control`, so `max-attempts` is 1, and the player's own
      // `numAttempts` write counts: after one Nakijken the item takes no other answer
      // (kennisnet.md → "An item is locked once its attempts are used").
      const player = placeDeliveredTest();
      const item1 = await itemOpened(player, 'ITEM001');
      choose(item1, 'choice1');
      await check(player, 'ITEM001');
      await expect.poll(() => item1.disabled).toBe(true);

      const responseChanges = player.log.named('qc-item-response-changed').length;
      choose(item1, 'choice3');
      await settle();
      expect(player.log.named('qc-item-response-changed'), 'a closed item takes no answer').toHaveLength(
        responseChanges
      );
    });

    it('lets the candidate change the answer and check again in a package with max-attempts="0"', async () => {
      // `player.ts:322-339`: a changed answer after Nakijken hides the verdicts and allows a new
      // check. That needs unlimited attempts in the package (kennisnet.md); our copy of the test has
      // none, so it is added here the way the package would carry it, on the test part.
      const player = placeDeliveredTest({
        before: test => {
          test.addEventListener('qc-test-transform', ({ detail }) =>
            detail.transformer.fn(xml => {
              const part = xml.querySelector('qti-test-part')!;
              const control = xml.createElementNS(part.namespaceURI, 'qti-item-session-control');
              control.setAttribute('max-attempts', '0');
              part.prepend(control);
            })
          );
          test.addEventListener('qc-item-response-changed', () =>
            (test as QtiTestCorrection).showCandidateCorrection(false)
          );
        }
      });
      const item1 = await itemOpened(player, 'ITEM001');
      choose(item1, 'choice1');
      await check(player, 'ITEM001');
      const wrong = item1.querySelector('qti-simple-choice[identifier="choice1"]')!;
      await expect.poll(() => getComputedStyle(wrong).outlineColor).toBe('rgb(4, 5, 6)');

      choose(item1, 'choice3');
      await expect
        .poll(() => player.log.last<{ response: unknown }>('qc-item-response-changed')?.detail.response)
        .toBe('choice3');
      await expect.poll(() => getComputedStyle(wrong).outlineColor).not.toBe('rgb(4, 5, 6)');

      await check(player, 'ITEM001');
      const right = item1.querySelector('qti-simple-choice[identifier="choice3"]')!;
      await expect.poll(() => getComputedStyle(right).outlineColor).toBe('rgb(7, 8, 9)');
      expect(savedValue(player.test.state as QtiTestState, 'ITEM001', 'SCORE')).toBe('1');
      expect(savedValue(player.test.state as QtiTestState, 'ITEM001', 'numAttempts')).toBe('2');
      expect(item1.disabled).toBeFalsy();
    });

    it('marks a manually scored open question right, partly or wrong from the score it sets', async () => {
      // `player.ts:260-301`: a person scores the open question and the player shows the verdict. In
      // 9.x it set `candidate-correction` on the interaction; now it puts the score in the item with
      // `setOutcomes` and the verdict follows `SCORE` against `MAXSCORE` (qti-decisions.md Q-54).
      // ITEM005's MAXSCORE is 1.
      const player = placeDeliveredTest();
      await itemOpened(player, 'ITEM001');
      player.test.navigateTo('item', 'ITEM005');
      const item5 = await itemOpened(player, 'ITEM005');
      const essay = item5.querySelector('qti-extended-text-interaction')!;
      const verdict = () =>
        ['candidate-correct', 'candidate-partial', 'candidate-incorrect'].filter(name =>
          essay.matches(`:state(${name})`)
        );

      player.test.setOutcomes([{ identifier: 'SCORE', value: '1' }], 'ITEM005');
      player.test.showCandidateCorrection(true);
      await expect.poll(verdict).toEqual(['candidate-correct']);

      // A score set again while the verdicts show updates them.
      player.test.setOutcomes([{ identifier: 'SCORE', value: '0.5' }], 'ITEM005');
      await expect.poll(verdict).toEqual(['candidate-partial']);

      player.test.setOutcomes([{ identifier: 'SCORE', value: '0' }], 'ITEM005');
      await expect.poll(verdict).toEqual(['candidate-incorrect']);
      expect(savedValue(player.test.state as QtiTestState, 'ITEM005', 'SCORE')).toBe('0');
    });

    it('enables the check button and the nav markers on "answered", read in a <test-stamp> template', async () => {
      // `navigation.ts`: the menu marks each answered item and Nakijken is enabled once the item on
      // screen is answered. The player reads it per item in a `<test-stamp>` template inside
      // `<test-navigation>` (host-api-decisions.md → Decided): `valid` and `isDefaultResponse` of each item.
      const player = placeDeliveredTest({
        children: `<test-stamp><template><template type="repeat" repeat="{{ activeTestpart.items }}"><span data-item="{{ item.identifier }}" data-valid="{{ item.valid }}" data-default="{{ item.isDefaultResponse }}"></span></template></template></test-stamp>`
      });
      const marker = (refId: string) => document.querySelector<HTMLElement>(`test-stamp [data-item="${refId}"]`);
      const answered = (refId: string) => {
        const data = marker(refId)?.dataset;
        return data?.valid === 'true' && data?.default === 'false';
      };

      const item1 = await itemOpened(player, 'ITEM001');
      await expect.poll(() => marker('ITEM001')).not.toBeNull();
      expect(answered('ITEM001'), 'nothing chosen yet').toBe(false);

      choose(item1, 'choice2');
      await expect.poll(() => answered('ITEM001')).toBe(true);
      expect(answered('ITEM002'), 'an item not opened is not answered').toBe(false);
    });
  });

  describe('submit and review (summative)', () => {
    it('writes the backend outcomes into the state at submit, then locks every item it shows in the scorer view', async () => {
      // `actions/submit.ts`: at submit the backend scores every item; the player switches to the
      // scorer view and locks the item on screen. `store/events.ts:40-48`: every item shown after
      // that is locked and shows its verdicts. In 9.x the player kept the backend outcomes in its own
      // copy of the context and re-applied them to each item it showed (`reapplyStoredOutcomes`);
      // with `setOutcomes(outcomes, itemId)` they go into `state`, also for items not on screen,
      // and an item revisited shows them by itself.
      const backendOutcomes: Record<string, { identifier: string; value: string }[]> = {
        ITEM001: [{ identifier: 'SCORE', value: '1' }],
        ITEM002: [{ identifier: 'SCORE', value: '2' }],
        ITEM003: [{ identifier: 'SCORE', value: '1' }]
      };
      let submitted = false;
      const player = placeDeliveredTest({
        before: test =>
          test.addEventListener('qc-item-rendered', event => {
            if (!submitted) return;
            renderedItem(event).disabled = true;
            (test as QtiTestCorrection).showCandidateCorrection(true);
          })
      });
      const item1 = await itemOpened(player, 'ITEM001');
      choose(item1, 'choice3');
      // The scorer's rubric in the item is hidden from the candidate.
      expect(getComputedStyle(item1.querySelector('qti-rubric-block')!).display).toBe('none');
      player.test.navigateTo('item', 'ITEM002');
      const item2 = await itemOpened(player, 'ITEM002');
      choose(item2, 'choice1');
      choose(item2, 'choice2');
      await settle();

      // Submit.
      for (const [refId, outcomes] of Object.entries(backendOutcomes)) player.test.setOutcomes(outcomes, refId);
      submitted = true;
      player.test.view = 'scorer';
      item2.disabled = true;
      player.test.showCandidateCorrection(true);
      await settle();

      const state = player.test.state as QtiTestState;
      expect(savedValue(state, 'ITEM002', 'SCORE')).toBe('2');
      expect(savedValue(state, 'ITEM003', 'SCORE'), 'an item not opened keeps its backend score').toBe('1');

      const responseChanges = player.log.named('qc-item-response-changed').length;
      choose(item2, 'choice4');
      await settle();
      expect(player.log.named('qc-item-response-changed'), 'a locked item takes no answer').toHaveLength(
        responseChanges
      );

      player.test.navigateTo('item', 'ITEM001');
      const review = await itemOpened(player, 'ITEM001');
      await expect.poll(() => review.disabled).toBe(true);
      expect(valueOf(review, 'RESPONSE')).toBe('choice3');
      expect(valueOf(review, 'SCORE')).toBe('1');
      // The scorer's rubric in the item shows in the scorer view.
      const rubric = review.querySelector('qti-rubric-block')!;
      await expect.poll(() => getComputedStyle(rubric).display).not.toBe('none');

      player.test.navigateTo('item', 'ITEM003');
      const unopened = await itemOpened(player, 'ITEM003');
      expect(valueOf(unopened, 'SCORE')).toBe('1');
    });

    it.todo(
      're-applies stored outcomes with item.setOutcomes in qc-item-rendered (found: the test restores the item from state after the event and overwrites them; roadmap 5 phase 9)'
    );
  });

  describe('the answer key in review', () => {
    /** The full-mode key is a copy of the interaction next to it, in the item's content. */
    const choiceInteractions = (item: QtiAssessmentItem) => item.querySelectorAll('qti-choice-interaction').length;

    it('shows the full answer key next to a wrong answer (configContext correctResponseMode "full")', async () => {
      const player = placeDeliveredTest();
      const item1 = await itemOpened(player, 'ITEM001');
      choose(item1, 'choice1');
      await settle();

      player.test.showCorrectResponse(true);

      await expect.poll(() => choiceInteractions(item1)).toBe(2);
    });

    it('shows no key next to a right answer', async () => {
      const player = placeDeliveredTest();
      const item1 = await itemOpened(player, 'ITEM001');
      choose(item1, 'choice3');
      await settle();

      player.test.showCorrectResponse(true);
      await settle(500);

      expect(choiceInteractions(item1)).toBe(1);
    });
  });

  describe('the test rubric on the intro page', () => {
    it('gets the discretionary rubric block of the test in its placement event', async () => {
      const player = placeDeliveredTest();
      await itemOpened(player, 'ITEM001');

      const placement = player.log.last<{ className: string; element: Element }>('qc-item-rubric-place');
      expect(placement?.detail.className).toBe('qti-rubric-discretionary-placement');
      expect(placement?.detail.element.textContent).toContain('Welkom bij de Kennisnet Demonstratietoets');
    });
  });
});
