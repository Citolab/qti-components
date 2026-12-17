import { afterEach, describe, expect, it, vi } from 'vitest';

import '@citolab/qti-components/corrections';

/**
 * A right answer gets no copy with the correct response (#599), a wrong one does, whatever the question
 * type. Drag answers were compared as one text with a list, so a right one counted as wrong, and the
 * order of an answer did not count, so a wrong order in a graphic order counted as right.
 */

type Judged = HTMLElement & {
  correctness: string | null;
  responseVariable: { identifier: string; correctResponse: string | string[] };
};
type Item = HTMLElement & {
  updateResponseVariable(identifier: string, value: string | string[]): void;
  showCorrectResponse(show: boolean): void;
};

const choice = (id: string, max = 1) =>
  `<qti-simple-associable-choice identifier="${id}" match-max="${max}">${id}</qti-simple-associable-choice>`;

const IMAGE = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22100%22/%3E';
const hotspot = (tag: string, id: string, x: number) =>
  `<${tag} identifier="${id}" match-max="1" shape="circle" coords="${x},50,10"></${tag}>`;

const QUESTIONS = {
  match: {
    type: 'multiple" base-type="directedPair',
    correct: ['A X', 'B Y'],
    body: `<qti-match-interaction response-identifier="RESPONSE" max-associations="2">
      <qti-simple-match-set>${choice('A')}${choice('B')}</qti-simple-match-set>
      <qti-simple-match-set>${choice('X')}${choice('Y')}</qti-simple-match-set></qti-match-interaction>`
  },
  'gap match': {
    type: 'multiple" base-type="directedPair',
    correct: ['A X', 'B Y'],
    body: `<qti-gap-match-interaction response-identifier="RESPONSE" max-associations="2">
      <qti-gap-text identifier="A" match-max="1">A</qti-gap-text><qti-gap-text identifier="B" match-max="1">B</qti-gap-text>
      <p><qti-gap identifier="X"></qti-gap> <qti-gap identifier="Y"></qti-gap></p></qti-gap-match-interaction>`
  },
  'graphic gap match': {
    type: 'multiple" base-type="directedPair',
    correct: ['A X', 'B Y'],
    body: `<qti-graphic-gap-match-interaction response-identifier="RESPONSE" max-associations="2">
      <img src="${IMAGE}" width="200" height="100" alt="" />
      <qti-gap-text identifier="A" match-max="1">A</qti-gap-text><qti-gap-text identifier="B" match-max="1">B</qti-gap-text>
      ${hotspot('qti-associable-hotspot', 'X', 50)}${hotspot('qti-associable-hotspot', 'Y', 150)}</qti-graphic-gap-match-interaction>`
  },
  associate: {
    type: 'multiple" base-type="pair',
    correct: ['A B', 'C D'],
    body: `<qti-associate-interaction response-identifier="RESPONSE" max-associations="2">
      ${choice('A')}${choice('B')}${choice('C')}${choice('D')}</qti-associate-interaction>`
  },
  order: {
    type: 'ordered" base-type="identifier',
    correct: ['A', 'B', 'C'],
    body: `<qti-order-interaction response-identifier="RESPONSE">
      <qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice>
      <qti-simple-choice identifier="C">C</qti-simple-choice></qti-order-interaction>`
  },
  'graphic order': {
    type: 'ordered" base-type="identifier',
    correct: ['A', 'B', 'C'],
    body: `<qti-graphic-order-interaction response-identifier="RESPONSE">
      <img src="${IMAGE}" width="200" height="100" alt="" />
      ${hotspot('qti-hotspot-choice', 'A', 30)}${hotspot('qti-hotspot-choice', 'B', 90)}${hotspot('qti-hotspot-choice', 'C', 150)}</qti-graphic-order-interaction>`
  }
};

type Question = keyof typeof QUESTIONS;

const mount = async (question: Question) => {
  const { type, correct, body } = QUESTIONS[question];
  const container = document.createElement('item-container') as HTMLElement & { itemXML: string };
  const host = document.createElement('qti-item') as HTMLElement & { configContext: unknown };
  host.configContext = { correctResponseMode: 'full' };
  container.itemXML = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item" title="item" adaptive="false" time-dependent="false">
    <qti-response-declaration identifier="RESPONSE" cardinality="${type}"><qti-correct-response>
      ${correct.map(value => `<qti-value>${value}</qti-value>`).join('')}</qti-correct-response></qti-response-declaration>
    <qti-item-body>${body}</qti-item-body></qti-assessment-item>`;
  host.append(container);
  document.body.append(host);
  const item = await vi.waitFor(() => {
    const found = container.shadowRoot?.querySelector<Item>('qti-assessment-item');
    if (!found?.querySelector('[response-identifier]')?.shadowRoot) throw new Error('the item is not there yet');
    return found;
  });
  await settle();
  return { item, interaction: item.querySelector<Judged>('[response-identifier]')! };
};

const settle = () => new Promise(resolve => setTimeout(resolve, 200));

const copies = (item: Item) => item.querySelectorAll('.full-correct-response').length;

describe('correctness and the copy with the correct response', () => {
  afterEach(() => document.body.replaceChildren());

  it.each<[Question, string, string[], string]>([
    ['match', 'every pair, in another order', ['B Y', 'A X'], 'correct'],
    ['match', 'one of two pairs', ['A X'], 'partially-correct'],
    ['match', 'the pairs crossed', ['A Y', 'B X'], 'incorrect'],
    ['gap match', 'every gap', ['A X', 'B Y'], 'correct'],
    ['gap match', 'the gaps crossed', ['A Y', 'B X'], 'incorrect'],
    ['graphic gap match', 'every hotspot', ['A X', 'B Y'], 'correct'],
    ['graphic gap match', 'the hotspots crossed', ['A Y', 'B X'], 'incorrect'],
    ['associate', 'every pair, one the other way round', ['B A', 'C D'], 'correct'],
    ['associate', 'other pairs', ['A C', 'B D'], 'incorrect'],
    ['order', 'the right order', ['A', 'B', 'C'], 'correct'],
    ['order', 'one in its place', ['B', 'A', 'C'], 'partially-correct'],
    ['order', 'none in its place', ['B', 'C', 'A'], 'incorrect'],
    ['graphic order', 'the right order', ['A', 'B', 'C'], 'correct'],
    ['graphic order', 'none in its place', ['B', 'C', 'A'], 'incorrect']
  ])('%s: %s', async (question, _, response, verdict) => {
    const { item, interaction } = await mount(question);

    item.updateResponseVariable('RESPONSE', response);
    await settle();
    expect(interaction.correctness).toBe(verdict);

    item.showCorrectResponse(true);
    await settle();
    expect(copies(item)).toBe(verdict === 'correct' ? 0 : 1);
  });
});

describe('a right answer opened again in review', () => {
  afterEach(() => document.body.replaceChildren());

  // The test asks for the correct response as the item renders, before its answer is placed.
  it('gets no copy, whatever the question type', async () => {
    const test = document.createElement('qti-test') as HTMLElementTagNameMap['qti-test'] & {
      showCorrectResponse(show: boolean): void;
    };
    test.setAttribute('src', '/assets/api/kennisnet/AssessmentTest.xml');
    test.configContext = { correctResponseMode: 'full' } as typeof test.configContext;
    test.innerHTML = '<test-navigation><test-container></test-container></test-navigation>';
    document.body.append(test);

    const open = async (id: string) => {
      test.navigateTo('item', id);
      return vi.waitFor(
        () => {
          const ref = test
            .querySelector('test-container')!
            .shadowRoot!.querySelector(`qti-assessment-item-ref[identifier="${id}"]`) as
            | (HTMLElement & { assessmentItem?: Item })
            | null;
          const item = ref?.assessmentItem;
          if (!item?.querySelector('[response-identifier]')?.shadowRoot) throw new Error(`${id} is not there yet`);
          return item;
        },
        { timeout: 5000 }
      );
    };
    await vi.waitFor(() => {
      if (!test.querySelector('test-container')!.shadowRoot!.querySelector('qti-assessment-item')) throw new Error();
    }, 10000);

    const ids = ['ITEM001', 'ITEM006', 'ITEM007', 'ITEM008', 'ITEM009', 'ITEM013', 'ITEM014', 'ITEM015', 'ITEM017'];
    for (const id of ids) {
      const item = await open(id);
      await settle();
      const answers = Array.from(item.querySelectorAll<Judged>('[response-identifier]'), interaction => ({
        identifier: interaction.responseVariable.identifier,
        value: interaction.responseVariable.correctResponse
      }));
      test.updateItemVariables(id, answers);
      await settle();
    }

    test.showCorrectResponse(true);
    const shown: Record<string, number> = {};
    for (const id of ids) {
      const item = await open(id);
      await settle();
      shown[id] = copies(item);
    }
    expect(shown).toEqual(Object.fromEntries(ids.map(id => [id, 0])));
  }, 40000);
});
