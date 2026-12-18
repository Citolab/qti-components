import { expect, describe, it, afterEach } from 'vitest';

import { qtiContentElements } from '@qti-components/elements/elements';

import { qtiCorrectionElements } from '../elements';

import type { QtiAssessmentItemCorrection } from './qti-assessment-item-correction';

/**
 * A hand-scored interaction takes its verdict from the item's score (qti-decisions.md Q-54): with
 * candidate correction shown, `SCORE` against `MAXSCORE` gives correct, partially correct or
 * incorrect, and a missing `SCORE` or `MAXSCORE` (or a `MAXSCORE` not above 0) gives no verdict.
 *
 * The correction elements are registered under the REAL tags first, then the content elements the
 * item needs, as in the other correction specs.
 */
for (const { tag, ctor } of [...qtiCorrectionElements, ...qtiContentElements]) {
  if (!customElements.get(tag)) customElements.define(tag, ctor as CustomElementConstructor);
}

const settle = () => new Promise(r => setTimeout(r, 100));

type Essay = HTMLElement & { internals: ElementInternals; response: string | null };

const outcome = (identifier: string, value?: string) =>
  `<qti-outcome-declaration identifier="${identifier}" cardinality="single" base-type="float">${
    value === undefined ? '' : `<qti-default-value><qti-value>${value}</qti-value></qti-default-value>`
  }</qti-outcome-declaration>`;

/** A hand-scored essay item with the given outcome declarations. */
const mount = async (declarations: string) => {
  document.body.innerHTML = `<qti-assessment-item identifier="ESSAY" title="Essay">
    <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"></qti-response-declaration>
    ${declarations}
    <qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"></qti-extended-text-interaction></qti-item-body>
  </qti-assessment-item>`;
  await settle();
  const item = document.querySelector('qti-assessment-item') as unknown as QtiAssessmentItemCorrection;
  const essay = document.querySelector('qti-extended-text-interaction') as unknown as Essay;
  return { item, essay };
};

const verdictOf = ({ internals: { states } }: Essay) =>
  ['candidate-correct', 'candidate-partial', 'candidate-incorrect'].filter(name => states.has(name));

describe('a hand-scored interaction takes its verdict from the score (Q-54)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it.each([
    ['1', '1', ['candidate-correct']],
    ['2', '1', ['candidate-correct']],
    ['0.5', '1', ['candidate-partial']],
    ['0', '1', ['candidate-incorrect']],
    ['-1', '1', ['candidate-incorrect']]
  ])('SCORE %s against MAXSCORE %s', async (score, maxScore, verdict) => {
    const { item, essay } = await mount(outcome('SCORE', '0') + outcome('MAXSCORE', maxScore));

    item.setOutcomes([{ identifier: 'SCORE', value: score }]);
    item.showCandidateCorrection(true);
    await settle();

    expect(verdictOf(essay)).toEqual(verdict);
  });

  it.each([
    ['no MAXSCORE declared', outcome('SCORE', '1')],
    ['no SCORE declared', outcome('MAXSCORE', '1')],
    ['MAXSCORE is 0', outcome('SCORE', '1') + outcome('MAXSCORE', '0')]
  ])('gives no verdict when there is %s', async (_label, declarations) => {
    const { item, essay } = await mount(declarations);

    item.showCandidateCorrection(true);
    await settle();

    expect(verdictOf(essay)).toEqual([]);
  });

  it('follows a score set while it shows, and goes when the answer changes', async () => {
    const { item, essay } = await mount(outcome('SCORE', '0') + outcome('MAXSCORE', '2'));

    item.showCandidateCorrection(true);
    await settle();
    expect(verdictOf(essay), 'the default SCORE of 0 reads as incorrect').toEqual(['candidate-incorrect']);

    item.setOutcomes([{ identifier: 'SCORE', value: '1' }]);
    await settle();
    expect(verdictOf(essay), 'a human score arrives while shown').toEqual(['candidate-partial']);

    item.updateResponseVariable('RESPONSE', 'Een ander antwoord.');
    await settle();
    expect(verdictOf(essay), 'a changed answer takes the verdict away').toEqual([]);
  });

  it('takes the verdict away when hidden', async () => {
    const { item, essay } = await mount(outcome('SCORE', '1') + outcome('MAXSCORE', '1'));

    item.showCandidateCorrection(true);
    await settle();
    item.showCandidateCorrection(false);
    await settle();

    expect(verdictOf(essay)).toEqual([]);
  });
});
