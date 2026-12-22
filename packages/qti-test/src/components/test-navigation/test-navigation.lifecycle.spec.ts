import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import { itemsInOrder } from '../../computed-tree';

import type { TemplateResult } from 'lit';
import type { ComputedContext, ComputedItem } from '@qti-components/base';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiTest } from '../qti-test/qti-test';
import type { QtiAssessmentItemRef } from '../qti-assessment-item-ref/qti-assessment-item-ref';
import type { TestEndAttempt } from '../test-end-attempt/test-end-attempt';
import type { TestNavigation } from './test-navigation';
import type { QtiTestState } from '../../types/qti-test-state';

/**
 * Every item in `computedContext` carries its session's state in QTI's lifecycle (`lifecycle`) and
 * what the session may do now (`rules`), kept by `test-navigation` through the lifecycle table as
 * items come on screen, attempts end and the candidate moves on (roadmap 1, T3b2a). Nothing reads
 * them yet: `done` and the lock keep their rules until T3b2b.
 */

const testMarkup = (maxAttempts: number, { navigationMode = 'nonlinear' }: { navigationMode?: string } = {}) => html`
  <qti-test>
    <test-navigation>
      <test-end-attempt id="end-1" item="ITEM-1">Nakijken</test-end-attempt>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Lifecycle">
          <qti-test-part identifier="P1" navigation-mode=${navigationMode} submission-mode="individual">
            <qti-assessment-section identifier="S1" title="S1" visible="true">
              <qti-item-session-control max-attempts=${maxAttempts}></qti-item-session-control>
              <qti-assessment-item-ref identifier="ITEM-1" href="items/item-1.xml"></qti-assessment-item-ref>
              <qti-assessment-item-ref identifier="ITEM-2" href="items/item-2.xml"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-test-part>
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

const itemDoc = (identifier: string): DocumentFragment =>
  document.createRange().createContextualFragment(`
    <qti-assessment-item identifier="Q-${identifier}" title="${identifier}" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
        <qti-correct-response><qti-value>A</qti-value></qti-correct-response>
      </qti-response-declaration>
      <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"></qti-outcome-declaration>
      <qti-response-processing
        template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"
      ></qti-response-processing>
      <qti-item-body>
        <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
          <qti-simple-choice identifier="A">A</qti-simple-choice>
          <qti-simple-choice identifier="B">B</qti-simple-choice>
        </qti-choice-interaction>
      </qti-item-body>
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

const stateWith = (numAttempts: number): QtiTestState => ({
  version: 1,
  test: {
    items: [
      {
        identifier: 'ITEM-1',
        variables: [
          { identifier: 'numAttempts', type: 'response', value: String(numAttempts) },
          { identifier: 'RESPONSE', type: 'response', value: 'B' }
        ]
      }
    ],
    outcomes: []
  },
  session: { navItemRefId: 'ITEM-1' }
});

describe('test-navigation keeps each item session in the lifecycle', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;

  const navigation = () =>
    host.querySelector('test-navigation') as TestNavigation & { computedContext: ComputedContext };
  const computed = (identifier: string): ComputedItem =>
    navigation()
      .computedContext.testParts.flatMap(itemsInOrder)
      .find(item => item.identifier === identifier)!;
  const itemRef = (identifier: string) =>
    qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${identifier}"]`)!;
  const endAttempt = async () => {
    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();
  };
  /** Puts one item on screen as the current one, the way the navigation mixin does with `navigate="item"`. */
  const show = async (identifier: string) => {
    for (const other of ['ITEM-1', 'ITEM-2']) itemRef(other).xmlDoc = other === identifier ? itemDoc(other) : null;
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: identifier
    };
    await settle();
  };
  const mount = async (markup: TemplateResult, state?: QtiTestState) => {
    host = document.createElement('div');
    render(markup, host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    if (state) qtiTest.state = state;
    document.body.append(host);
    await settle();
    await show('ITEM-1');
  };

  afterEach(() => host?.remove());

  it('puts an item on screen in interacting and one not reached yet in initial', async () => {
    await mount(testMarkup(1));

    expect(computed('ITEM-1').lifecycle).toBe('interacting');
    expect(computed('ITEM-1').rules).toMatchObject({ interactive: true, mayEndAttempt: true, done: false });
    expect(computed('ITEM-2').lifecycle).toBe('initial');
    expect(computed('ITEM-2').rules).toMatchObject({ interactive: false, mayEndAttempt: false });
  });

  it('closes an item when its last attempt ends', async () => {
    await mount(testMarkup(1));

    await endAttempt();

    expect(computed('ITEM-1').lifecycle).toBe('closed');
    expect(computed('ITEM-1').rules).toMatchObject({
      attemptsUsed: true,
      done: true,
      mayEndAttempt: false,
      mayBeginReview: true
    });
  });

  it('keeps an item interacting while attempts are left', async () => {
    await mount(testMarkup(2));

    await endAttempt();

    expect(computed('ITEM-1').lifecycle).toBe('interacting');
    expect(computed('ITEM-1').rules).toMatchObject({ attemptsLeft: true, mayEndAttempt: true });
  });

  it('suspends an item the candidate leaves in a nonlinear part, and resumes it on return', async () => {
    await mount(testMarkup(2));

    await show('ITEM-2');
    expect(computed('ITEM-1').lifecycle).toBe('suspended');
    expect(computed('ITEM-2').lifecycle).toBe('interacting');

    await show('ITEM-1');
    expect(computed('ITEM-1').lifecycle).toBe('interacting');
  });

  it('closes an item a linear part has passed, whatever attempts it has left', async () => {
    await mount(testMarkup(3, { navigationMode: 'linear' }));

    await show('ITEM-2');

    expect(computed('ITEM-1').lifecycle).toBe('closed');
    expect(computed('ITEM-1').rules?.done).toBe(true);
  });

  it('seeds the state again when a restored state is assigned after load', async () => {
    await mount(testMarkup(1));

    qtiTest.state = stateWith(1);
    await settle();
    expect(computed('ITEM-1').lifecycle).toBe('closed');

    qtiTest.state = stateWith(0);
    await settle();
    expect(computed('ITEM-1').lifecycle).toBe('interacting');
  });

  it('never lets host data override the lifecycle or the rules', async () => {
    await mount(testMarkup(1));

    host.querySelector<QtiTest>('qti-test')!.itemData = [
      { identifier: 'ITEM-1', lifecycle: 'solution', rules: { done: true } }
    ];
    await settle();

    expect(computed('ITEM-1').lifecycle).toBe('interacting');
    expect(computed('ITEM-1').rules?.done).toBe(false);
  });
});

describe('submit() closes an individual part (Q-60)', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;

  const navigation = () =>
    host.querySelector('test-navigation') as TestNavigation & { computedContext: ComputedContext };
  const lifecycle = (identifier: string) =>
    navigation()
      .computedContext.testParts.flatMap(itemsInOrder)
      .find(item => item.identifier === identifier)!.lifecycle;
  const itemRef = (identifier: string) =>
    qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${identifier}"]`)!;
  const show = async (identifier: string) => {
    for (const other of ['ITEM-1', 'ITEM-2']) itemRef(other).xmlDoc = other === identifier ? itemDoc(other) : null;
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: identifier
    };
    await settle();
  };
  const mount = async (state?: QtiTestState) => {
    host = document.createElement('div');
    render(testMarkup(1), host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    if (state) qtiTest.state = state;
    document.body.append(host);
    await settle();
    await show('ITEM-1');
  };

  afterEach(() => host?.remove());

  it('closes the item on screen and the one never opened, counts no attempt, and says so', async () => {
    await mount();
    const handedIn: unknown[] = [];
    qtiTest.addEventListener('qc-test-part-submitted', e => handedIn.push((e as CustomEvent).detail));

    expect(lifecycle('ITEM-1')).toBe('interacting');
    expect(lifecycle('ITEM-2')).toBe('initial');

    qtiTest.submit();
    await settle();

    expect(lifecycle('ITEM-1')).toBe('closed');
    expect(lifecycle('ITEM-2')).toBe('closed');
    expect(qtiTest.state.test.items.find(i => i.identifier === 'ITEM-1')?.variables).toEqual(
      expect.arrayContaining([expect.objectContaining({ identifier: 'numAttempts', value: '0' })])
    );
    expect(qtiTest.state.session.submittedParts).toEqual(['P1']);
    expect(handedIn).toEqual([{ testPart: 'P1', items: [] }]);
  });

  it('closes a restored part that was handed in, though the stored sessions were open', async () => {
    await mount({
      ...stateWith(0),
      session: { navItemRefId: 'ITEM-1', submittedParts: ['P1'] }
    });

    expect(lifecycle('ITEM-1')).toBe('closed');
    expect(lifecycle('ITEM-2')).toBe('closed');
  });
});
