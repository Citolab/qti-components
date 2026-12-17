import { beforeEach, describe, expect, test } from 'vitest';

import { QtiSelectPointInteractionCorrection } from './qti-select-point-interaction-correction';

/**
 * How a select point answer is judged: by area, the way it is scored, not by the exact point the
 * correct response names (#598). The stories `Regression/corrections #598` cover what it shows.
 */

if (!customElements.get('qti-select-point-interaction')) {
  customElements.define('qti-select-point-interaction', QtiSelectPointInteractionCorrection);
}

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=';
const area = (coords: string, mappedValue = 1) => ({ shape: 'circle', coords, mappedValue });
const TWO_AREAS = [area('50,50,10'), area('150,50,10')];

const mount = async (response: string, areas: object[], correctResponse?: string) => {
  document.body.innerHTML = `
    <qti-select-point-interaction response-identifier="RESPONSE" max-choices="0" response="${response}"
      area-mappings='${JSON.stringify(areas)}' ${correctResponse ? `correct-response="${correctResponse}"` : ''}>
      <img src="${PIXEL}" width="200" height="100" alt="" />
    </qti-select-point-interaction>`;
  const element = document.querySelector('qti-select-point-interaction') as QtiSelectPointInteractionCorrection;
  await element.updateComplete;
  return element;
};

describe('select point, judging the answer', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  test.each([
    ['a point in each area is correct', '52 48,149 55', 'correct'],
    ['one of the two areas found is partially correct', '52 48', 'partially-correct'],
    ['two points in the same area find one area', '52 48,49 51', 'partially-correct'],
    ['both areas and a point outside them is partially correct', '52 48,149 55,100 90', 'partially-correct'],
    ['no point in an area is incorrect', '100 90', 'incorrect'],
    ['no point at all has no verdict', '', null]
  ])('%s', async (_, response, verdict) => {
    expect((await mount(response, TWO_AREAS, '50 50,150 50')).correctness).toBe(verdict);
    expect((await mount(response, TWO_AREAS)).correctness, 'the same without a correct response').toBe(verdict);
  });

  test('two areas that are each right on their own: one of them is enough', async () => {
    expect((await mount('149 55', TWO_AREAS, '50 50')).correctness).toBe('correct');
  });

  test('an area that earns nothing is a wrong place', async () => {
    const areas = [area('50,50,10'), area('150,50,10', 0)];
    expect((await mount('150 50', areas, '50 50')).correctness).toBe('incorrect');
  });

  test('without areas, a circle of 10 round the correct point decides', async () => {
    expect((await mount('56 58', [], '50 50')).correctness).toBe('correct');
    expect((await mount('61 50', [], '50 50')).correctness).toBe('incorrect');
  });
});
