import normalizeCss from 'modern-normalize/modern-normalize.css?inline';
import { expect, test, describe, beforeEach } from 'vitest';

import correctionsCss from '@qti-components/corrections/corrections-css';
import itemCss from '@qti-components/theme/item-css';

import { QtiExtendedTextInteractionCorrection } from './qti-extended-text-interaction-correction';

/**
 * Extended-text is the one interaction judged from OUTSIDE: it cannot compute a verdict for free
 * prose, so the item hands it one from its score (qti-assessment-item-correction.score.spec.ts) and
 * everything else follows from it. Here the verdict is set on the element directly.
 *
 * This tests the wiring the theme cannot: verdict → custom state → part token. The theme half (what
 * those states paint) is covered by candidate-correction-paint.spec.ts, which sets the states by
 * hand; if only that existed, the component could stop publishing them entirely and both suites would
 * still be green.
 *
 * The correction subclass is registered under the REAL tag, because the theme's selectors are keyed
 * on `qti-extended-text-interaction` — under any other name none of the corrections CSS would match
 * and the paint assertions would pass vacuously. This file deliberately imports no base elements, so
 * the tag is free.
 */

const settle = () => new Promise(r => setTimeout(r, 150));

// The partial verdict's colour, read from the theme's own token (--qti-partially-correct aliases
// --qti-warning) so the test follows the theme instead of a literal.
const tokenColor = (token: string) => {
  const probe = document.createElement('div');
  probe.style.color = `var(${token})`;
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

type Corrected = HTMLElement & {
  internals: ElementInternals;
  candidateCorrection: 'correct' | 'incorrect' | 'partially-correct' | null;
};

if (!customElements.get('qti-extended-text-interaction')) {
  customElements.define('qti-extended-text-interaction', QtiExtendedTextInteractionCorrection);
}

const mount = async (markup: string, verdict: Corrected['candidateCorrection'] = null) => {
  document.querySelectorAll('style[data-corr-spec]').forEach(s => s.remove());
  for (const css of [normalizeCss, itemCss, correctionsCss]) {
    const style = document.createElement('style');
    style.setAttribute('data-corr-spec', '');
    style.textContent = css;
    document.head.appendChild(style);
  }
  document.body.innerHTML = `<qti-item-body>${markup}</qti-item-body>`;
  await settle();
  const el = document.querySelector('qti-extended-text-interaction') as unknown as Corrected;
  if (verdict) {
    el.candidateCorrection = verdict;
    await settle();
  }
  return el;
};

const badgeOf = (el: Corrected) => el.shadowRoot?.querySelector('[part~="correction"]') as HTMLElement | null;

describe('extended-text, corrected from outside', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  test('the verdict publishes the matching custom state', async () => {
    const el = await mount(
      `<qti-extended-text-interaction response-identifier="R"></qti-extended-text-interaction>`,
      'partially-correct'
    );

    expect(el.internals.states.has('candidate-partial'), 'verdict reached internals').toBe(true);
    expect(el.internals.states.has('candidate-partially-correct'), 'old name still set for one major').toBe(true);
    expect(el.internals.states.has('candidate-correct')).toBe(false);
    expect(el.internals.states.has('candidate-incorrect')).toBe(false);
  });

  test('there is no verdict attribute: the score is the one place it is set (Q-54)', async () => {
    const el = await mount(
      `<qti-extended-text-interaction response-identifier="R" candidate-correction="correct"></qti-extended-text-interaction>`
    );

    expect(el.internals.states.has('candidate-correct'), 'the attribute is not read').toBe(false);
    expect(el.candidateCorrection).toBeNull();

    el.candidateCorrection = 'incorrect';
    await settle();
    expect(el.internals.states.has('candidate-incorrect')).toBe(true);
    expect(el.getAttribute('candidate-correction'), 'nor written back by the verdict').toBe('correct');
  });

  test('a new verdict replaces the old one rather than stacking', async () => {
    const el = await mount(
      `<qti-extended-text-interaction response-identifier="R"></qti-extended-text-interaction>`,
      'correct'
    );
    expect(el.internals.states.has('candidate-correct')).toBe(true);

    el.candidateCorrection = 'incorrect';
    await settle();

    expect(el.internals.states.has('candidate-correct'), 'the previous verdict is cleared').toBe(false);
    expect(el.internals.states.has('candidate-incorrect')).toBe(true);
  });

  test('clearing the verdict removes every state and hides the badge', async () => {
    const el = await mount(
      `<qti-extended-text-interaction response-identifier="R"></qti-extended-text-interaction>`,
      'correct'
    );

    el.candidateCorrection = null;
    await settle();

    expect(el.internals.states.has('candidate-correct')).toBe(false);
    const badge = badgeOf(el)!;
    expect(badge.getAttribute('part'), 'part falls back to the bare token').toBe('correction');
    expect(getComputedStyle(badge).display, 'which correction.styles.ts hides').toBe('none');
  });

  /**
   * The end-to-end one: the verdict has to survive all the way to a painted glyph. This is the case
   * that proves the new --qti-partial-mask token and the new ::part(correction candidate-partial)
   * theme rule are actually connected — before this change that badge was sized but never painted,
   * in every interaction, not just this one.
   */
  test('a partially-correct verdict paints both the textarea and the badge', async () => {
    const el = await mount(
      `<qti-extended-text-interaction response-identifier="R"></qti-extended-text-interaction>`,
      'partially-correct'
    );

    const AMBER = tokenColor('--qti-partially-correct');
    const badge = badgeOf(el)!;
    expect(badge.getAttribute('part')).toBe('correction candidate-partial correction-partially-correct');

    const badgeStyle = getComputedStyle(badge);
    expect(badgeStyle.display, 'the badge is shown').not.toBe('none');
    expect(badgeStyle.backgroundColor, 'painted in the partial colour').toBe(AMBER);
    expect(badgeStyle.getPropertyValue('mask-image'), 'and masked with the partial glyph').toContain('url(');

    const textarea = el.shadowRoot!.querySelector('[part~="textarea"]') as HTMLElement;
    // Set after mount, so the field's colour transition runs: wait for it to end.
    await expect
      .poll(() => getComputedStyle(textarea).borderTopColor, { message: 'the field takes the amber edge' })
      .toBe(AMBER);
  });

  /**
   * The badge belongs to the FIELD, not to the interaction.
   *
   * Its containing block is :host, and the host also holds the prompt slot — so an offset measured
   * from the host lands wherever the prompt happens to end. With a prompt slotted in, that put the
   * badge above the textarea entirely, floating over the question text. It is anchored to the
   * textarea now; this asserts the badge sits within the field's box in both cases, which is the
   * thing a fixed pixel offset cannot promise.
   */
  test.each([
    ['no prompt', ''],
    ['with a prompt', '<div slot="prompt">Leg uit waarom landen overstappen op een energiemix.</div>']
  ])('the badge stays over the textarea (%s)', async (_label, prompt) => {
    const el = await mount(
      `<qti-extended-text-interaction response-identifier="R">${prompt}</qti-extended-text-interaction>`,
      'incorrect'
    );

    const badge = badgeOf(el)!.getBoundingClientRect();
    const textarea = el.shadowRoot!.querySelector('[part~="textarea"]') as HTMLElement;
    const field = textarea.getBoundingClientRect();
    const gutter = parseFloat(getComputedStyle(textarea).paddingRight);

    expect(field.height, 'sanity: the textarea has a box').toBeGreaterThan(0);
    expect(badge.top, 'badge starts below the top of the field').toBeGreaterThanOrEqual(Math.floor(field.top));
    expect(badge.bottom, 'and ends above its bottom').toBeLessThanOrEqual(Math.ceil(field.bottom));
    expect(badge.right, 'sits inside the reserved end gutter').toBeLessThanOrEqual(Math.ceil(field.right));
    expect(badge.left, 'without reaching the text').toBeGreaterThanOrEqual(Math.floor(field.right - gutter));
  });

  /**
   * Layout invariance: a verdict repaints, it must not reflow. The gutter the badge sits in is
   * reserved unconditionally in the base layer for exactly this reason — the old class-based rules
   * switched padding inside the state and would have re-wrapped the candidate's answer on grading.
   */
  test('grading does not move the textarea', async () => {
    const el = await mount(`<qti-extended-text-interaction response-identifier="R"></qti-extended-text-interaction>`);
    const textarea = el.shadowRoot!.querySelector('[part~="textarea"]') as HTMLElement;

    const before = textarea.getBoundingClientRect();
    const paddingBefore = getComputedStyle(textarea).paddingRight;

    el.candidateCorrection = 'incorrect';
    await settle();

    const after = textarea.getBoundingClientRect();
    expect(getComputedStyle(textarea).paddingRight, 'the gutter was already there').toBe(paddingBefore);
    expect({ w: Math.round(after.width), h: Math.round(after.height) }).toEqual({
      w: Math.round(before.width),
      h: Math.round(before.height)
    });
  });
});
