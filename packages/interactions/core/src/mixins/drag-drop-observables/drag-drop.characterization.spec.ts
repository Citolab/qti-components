import { expect, test, describe } from 'vitest';

import '@qti-components/interactions';

/**
 * Characterization tests for drag-and-drop.
 *
 * These pin the CURRENT behaviour of all five drag-drop interactions before the data flow is
 * inverted (response as source of truth, drop targets rendering their own chips from a reactive
 * context). They are the contract that rewrite must not break.
 *
 * They drive `handleDrop` / `handleInvalidDrop` / `reset` directly rather than synthesising
 * pointer events: the mixin's pointerdown filter rejects untrusted events (`if (!e.isTrusted)
 * return false`), so synthetic pointer streams never reach the drag logic.
 *
 * What is deliberately asserted:
 *   - the response string produced by a drop  (the DOM is currently its source)
 *   - the source chip's `placeholder` state   (matchMax exhaustion)
 *   - the clone landing in the drop target    (today: cloneNode + appendChild)
 *   - reset() clearing both response and DOM
 */

const settle = () => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));

type Chip = HTMLElement & { internals: ElementInternals };
const el = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
const byId = (identifier: string) => el<Chip>(`[identifier="${identifier}"]`);

describe('drag-drop characterization — response is currently derived from the DOM', () => {
  test('order-interaction-slots: drops build a comma-joined response in slot order, without open slots', async () => {
    document.body.innerHTML = `
      <qti-order-interaction-slots response-identifier="R">
        <qti-simple-choice identifier="A">A</qti-simple-choice>
        <qti-simple-choice identifier="B">B</qti-simple-choice>
      </qti-order-interaction-slots>`;
    await settle();

    const interaction = el<any>('qti-order-interaction-slots');
    const drops = Array.from(interaction.shadowRoot.querySelectorAll(`[part~='drop']`)) as HTMLElement[];
    expect(drops.map(d => d.getAttribute('identifier'))).toEqual(['droplist0', 'droplist1']);

    interaction.handleDrop(byId('B'), drops[0]);
    await settle();
    // An open slot is the order's interaction state, not its response (plans/qti-decisions.md Q-1).
    expect(interaction.response, 'slot 1 filled, slot 2 empty').toBe('B');

    interaction.handleDrop(byId('A'), drops[1]);
    await settle();
    expect(interaction.response).toBe('B,A');

    // both sources are spent
    expect(byId('A').internals.states.has('used')).toBe(true);
    expect(byId('B').internals.states.has('used')).toBe(true);

    // the clone lands inside the shadow drop target
    expect(drops[0].querySelectorAll('qti-simple-choice')).toHaveLength(1);
  });

  test('order-interaction: drops into the one list build a comma-joined response in list order', async () => {
    document.body.innerHTML = `
      <qti-order-interaction response-identifier="R">
        <qti-simple-choice identifier="A">A</qti-simple-choice>
        <qti-simple-choice identifier="B">B</qti-simple-choice>
      </qti-order-interaction>`;
    await settle();

    const interaction = el<any>('qti-order-interaction');
    const drops = Array.from(interaction.shadowRoot.querySelectorAll(`[part~='drop']`)) as HTMLElement[];
    expect(drops.map(d => d.getAttribute('identifier'))).toEqual(['list']);
    expect(interaction.response, 'nothing in the list: no response').toBe('');

    interaction.handleDrop(byId('B'), drops[0]);
    interaction.handleDrop(byId('A'), drops[0]);
    await settle();
    expect(interaction.response).toBe('B,A');

    // both sources are spent, and leave their slot in the bank
    expect(byId('A').internals.states.has('used')).toBe(true);
    expect(byId('B').internals.states.has('used')).toBe(true);
    expect(drops[0].querySelectorAll('qti-simple-choice')).toHaveLength(2);
  });

  test('gap-match: response is "<dragId> <dropId>", and reset clears response and DOM', async () => {
    document.body.innerHTML = `
      <qti-gap-match-interaction response-identifier="R">
        <qti-gap-text identifier="ht_zuur" match-max="1">zuur</qti-gap-text>
        <qti-gap-text identifier="ht_bas" match-max="1">bas</qti-gap-text>
        <p>x <qti-gap identifier="gap_low"></qti-gap> y <qti-gap identifier="gap_high"></qti-gap></p>
      </qti-gap-match-interaction>`;
    await settle();

    const interaction = el<any>('qti-gap-match-interaction');
    const gapLow = el<HTMLElement>('[identifier="gap_low"]');

    interaction.handleDrop(byId('ht_zuur'), gapLow);
    await settle();

    expect(interaction.response).toBe('ht_zuur gap_low');
    expect(byId('ht_zuur').internals.states.has('used'), 'matchMax=1 exhausted').toBe(true);
    expect(byId('ht_bas').internals.states.has('used'), 'untouched chip unaffected').toBe(false);
    // qti-gap renders its own chips now: the clone is in the gap's shadow root, not its light DOM.
    expect(gapLow.shadowRoot!.querySelectorAll('qti-gap-text'), 'the gap renders the clone').toHaveLength(1);
    expect((gapLow as any).drags, 'and knows what it holds').toHaveLength(1);

    interaction.reset();
    await settle();
    expect(interaction.response).toBe('');
    expect(gapLow.shadowRoot!.querySelectorAll('qti-gap-text')).toHaveLength(0);
  });

  test('associate: a filled left/right pair becomes one "<a> <b>" association', async () => {
    document.body.innerHTML = `
      <qti-associate-interaction response-identifier="R" max-associations="2">
        <qti-simple-associable-choice identifier="A" match-max="1">A</qti-simple-associable-choice>
        <qti-simple-associable-choice identifier="B" match-max="1">B</qti-simple-associable-choice>
      </qti-associate-interaction>`;
    await settle();

    const interaction = el<any>('qti-associate-interaction');
    const drops = Array.from(interaction.shadowRoot.querySelectorAll(`[part~='drop']`)) as HTMLElement[];
    // Two rows, because `max-associations="2"` allows two associations. This used to expect one:
    // the interaction drew `ceil(choices / 2)` rows, so two choices meant one row and the limit was
    // decorative. The row count is the fix, not this assertion — see
    // qti-associate-interaction.spec.ts.
    expect(drops.map(d => d.getAttribute('identifier'))).toEqual([
      'droplist0_left',
      'droplist0_right',
      'droplist1_left',
      'droplist1_right'
    ]);

    interaction.handleDrop(byId('A'), drops[0]);
    await settle();
    interaction.handleDrop(byId('B'), drops[1]);
    await settle();

    // One filled row, one empty. An empty row contributes nothing to the response.
    expect(interaction.response).toBe('A B');
  });

  test('match: dropping a source onto a target yields "<source> <target>" and marks the target filled', async () => {
    document.body.innerHTML = `
      <qti-match-interaction response-identifier="R">
        <qti-simple-match-set>
          <qti-simple-associable-choice identifier="S1" match-max="1">s1</qti-simple-associable-choice>
        </qti-simple-match-set>
        <qti-simple-match-set>
          <qti-simple-associable-choice identifier="T1" match-max="1">t1</qti-simple-associable-choice>
        </qti-simple-match-set>
      </qti-match-interaction>`;
    await settle();

    const interaction = el<any>('qti-match-interaction');
    const target = byId('T1');

    interaction.handleDrop(byId('S1'), target);
    await settle();

    expect(interaction.response).toBe('S1 T1');
    // `data-has-drop` was set here and nowhere else. An occupied target now carries `:state(filled)`
    // when it is a custom element, and a `filled` part token when it is a plain shadow div.
    expect(target.internals.states.has('filled'), 'occupied target is flagged').toBe(true);
    expect(byId('S1').internals.states.has('used')).toBe(true);
  });

  test('graphic-gap-match: a gap-img dropped on a hotspot yields "<dragId> <hotspotId>"', async () => {
    document.body.innerHTML = `
      <qti-graphic-gap-match-interaction response-identifier="R">
        <img slot="image" alt="" />
        <qti-gap-img identifier="G1" match-max="1"><img alt="" /></qti-gap-img>
        <qti-associable-hotspot coords="0,0,10,10" identifier="H1" match-max="1" shape="rect"></qti-associable-hotspot>
      </qti-graphic-gap-match-interaction>`;
    await settle();

    const interaction = el<any>('qti-graphic-gap-match-interaction');
    interaction.handleDrop(byId('G1'), byId('H1'));
    await settle();

    expect(interaction.response).toBe('G1 H1');
    // qti-gap-img has ElementInternals (it is the one draggable without ActiveElementMixin)
    expect(byId('G1').internals.states.has('used')).toBe(true);
  });

  test('an invalid drop clears the chip states, returning it to the bank', async () => {
    document.body.innerHTML = `
      <qti-gap-match-interaction response-identifier="R">
        <qti-gap-text identifier="ht_zuur" match-max="1">zuur</qti-gap-text>
        <p><qti-gap identifier="gap_low"></qti-gap></p>
      </qti-gap-match-interaction>`;
    await settle();

    const interaction = el<any>('qti-gap-match-interaction');
    const chip = byId('ht_zuur');

    // simulate the source being hidden mid-drag, then the drag ending nowhere
    chip.internals.states.add('lifted');
    interaction.handleInvalidDrop(chip);
    await settle();

    expect(chip.internals.states.has('lifted')).toBe(false);
    expect(chip.internals.states.has('used')).toBe(false);
  });

  test('a spent chip is not a drag source — keyboard nav and pointerdown both skip it', async () => {
    document.body.innerHTML = `
      <qti-gap-match-interaction response-identifier="R">
        <qti-gap-text identifier="ht_zuur" match-max="1">zuur</qti-gap-text>
        <p><qti-gap identifier="gap_low"></qti-gap></p>
      </qti-gap-match-interaction>`;
    await settle();

    const interaction = el<any>('qti-gap-match-interaction');
    interaction.handleDrop(byId('ht_zuur'), el<HTMLElement>('[identifier="gap_low"]'));
    await settle();

    // `isDragChipHidden` gates both the pointerdown filter and the keyboard draggables list. It does
    // not gate the `drag` role state: a spent drag is still a drag, and keeps its box.
    const chip = byId('ht_zuur');
    expect(chip.internals.states.has('used')).toBe(true);
    expect(chip.internals.states.has('chip'), 'role survives; only pickability is withdrawn').toBe(true);
    expect(chip.hasAttribute('data-draggable')).toBe(false);
    expect(chip.hasAttribute('tabindex')).toBe(false);
    expect(chip.style.opacity, 'presentation is not written inline any more').toBe('');
  });

  test('invalid drop from spent inventory chip keeps placeholder state (no source+clone duplicate)', async () => {
    document.body.innerHTML = `
      <qti-gap-match-interaction response-identifier="R">
        <qti-gap-text identifier="ht_winter" match-max="1">winter</qti-gap-text>
        <p><qti-gap identifier="gap_1"></qti-gap></p>
      </qti-gap-match-interaction>`;
    await settle();

    const interaction = el<any>('qti-gap-match-interaction');
    const chip = byId('ht_winter');
    const gap = el<HTMLElement>('[identifier="gap_1"]');

    interaction.handleDrop(chip, gap);
    await settle();
    expect(interaction.response).toBe('ht_winter gap_1');
    expect(chip.internals.states.has('used')).toBe(true);

    // Simulate an attempted re-drag from the spent source that ends invalid.
    chip.internals.states.add('lifted');
    interaction.handleInvalidDrop(chip);
    await settle();

    // Source remains spent because its placed copy still exists.
    expect(chip.internals.states.has('used')).toBe(true);
    expect(interaction.response).toBe('ht_winter gap_1');
    expect(gap.shadowRoot!.querySelectorAll('qti-gap-text')).toHaveLength(1);
  });
});
