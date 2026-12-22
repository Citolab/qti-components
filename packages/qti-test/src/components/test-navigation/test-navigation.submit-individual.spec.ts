import '@citolab/qti-components';

import { html, nothing, render } from 'lit';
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

/**
 * `submit()` of an individual test part (Q-60): the item sessions of the part close, the candidate's
 * responses stay as they are, and an answer changed since its last check stays unscored and counts no
 * attempt. A simultaneous part next to it is handed in as a whole, once. Each `it` fails without the change.
 */

const testMarkup = ({ twoParts = false, maxAttempts = 3 }: { twoParts?: boolean; maxAttempts?: number } = {}) => html`
  <qti-test>
    <test-navigation>
      <test-end-attempt id="end-1" item="ITEM-1">Nakijken</test-end-attempt>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Submit">
          <qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode="individual">
            <qti-assessment-section identifier="S1" title="S1" visible="true">
              <qti-item-session-control max-attempts=${maxAttempts}></qti-item-session-control>
              <qti-assessment-item-ref identifier="ITEM-1" href="items/item-1.xml"></qti-assessment-item-ref>
              <qti-assessment-item-ref identifier="ITEM-2" href="items/item-2.xml"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-test-part>
          ${twoParts
            ? html`<qti-test-part identifier="P2" navigation-mode="nonlinear" submission-mode="simultaneous">
                <qti-assessment-section identifier="S2" title="S2" visible="true">
                  <qti-item-session-control max-attempts="1"></qti-item-session-control>
                  <qti-assessment-item-ref identifier="ITEM-3" href="items/item-3.xml"></qti-assessment-item-ref>
                </qti-assessment-section>
              </qti-test-part>`
            : nothing}
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

/** A choice item scored by match_correct: A is right. */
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

describe('submit() of an individual test part closes its item sessions', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;
  let handedIn: { testPart: string; items: string[] }[];

  const navigation = () =>
    host.querySelector('test-navigation') as TestNavigation & { computedContext: ComputedContext };
  const computed = (identifier: string): ComputedItem =>
    navigation()
      .computedContext.testParts.flatMap(itemsInOrder)
      .find(item => item.identifier === identifier)!;
  const itemRef = (identifier: string) =>
    qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${identifier}"]`)!;
  const item = (identifier: string) => itemRef(identifier).assessmentItem as QtiAssessmentItem;
  const variable = (identifier: string, name: string) =>
    item(identifier).variables.find(v => v.identifier === name)?.value;
  const answer = (identifier: string, choice: string) =>
    item(identifier).querySelector<HTMLElement>(`qti-simple-choice[identifier="${choice}"]`)!.click();
  const endAttempt = async () => {
    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();
  };
  /** Puts one item on screen, the way the navigation mixin does with `navigate="item"`. */
  const show = async (identifier: string, partId = 'P1', sectionId = 'S1') => {
    for (const other of ['ITEM-1', 'ITEM-2', 'ITEM-3']) {
      const ref = qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${other}"]`);
      if (ref) ref.xmlDoc = other === identifier ? itemDoc(other) : null;
    }
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: partId,
      navSectionId: sectionId,
      navItemRefId: identifier
    };
    await settle();
  };
  const mount = async (markup: TemplateResult, start = 'ITEM-1') => {
    host = document.createElement('div');
    render(markup, host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    handedIn = [];
    qtiTest.addEventListener('qc-test-part-submitted', e => handedIn.push((e as CustomEvent).detail));
    document.body.append(host);
    await settle();
    await show(start, start === 'ITEM-3' ? 'P2' : 'P1', start === 'ITEM-3' ? 'S2' : 'S1');
  };

  afterEach(() => host?.remove());

  it('leaves a changed answer unscored: no attempt counted, SCORE kept, the item listed as attempted', async () => {
    await mount(testMarkup());
    answer('ITEM-1', 'A');
    await endAttempt();
    expect(variable('ITEM-1', 'numAttempts')).toBe('1');
    expect(variable('ITEM-1', 'SCORE')).toBe('1');

    answer('ITEM-1', 'B');
    await settle();
    qtiTest.submit();
    await settle();

    expect(computed('ITEM-1').lifecycle).toBe('closed');
    expect(variable('ITEM-1', 'numAttempts')).toBe('1');
    expect(variable('ITEM-1', 'SCORE')).toBe('1');
    expect(variable('ITEM-1', 'RESPONSE')).toBe('B');
    expect(handedIn).toEqual([{ testPart: 'P1', items: ['ITEM-1'] }]);
  });

  it('disables the item on screen and an item visited earlier, keeps the responses, and still moves between them', async () => {
    await mount(testMarkup());
    answer('ITEM-1', 'B');
    await settle();
    qtiTest.submit();
    await settle();

    expect(item('ITEM-1').disabled).toBe(true);
    expect(computed('ITEM-1').rules).toMatchObject({ interactive: false });

    await show('ITEM-2');
    expect(item('ITEM-2').disabled).toBe(true);
    expect(computed('ITEM-2').lifecycle).toBe('closed');

    await show('ITEM-1');
    expect(item('ITEM-1').disabled).toBe(true);
    expect(variable('ITEM-1', 'RESPONSE')).toBe('B');
  });

  it('sets SCORE by setOutcomes on a closed item after submit', async () => {
    await mount(testMarkup());
    qtiTest.submit();
    await settle();

    qtiTest.setOutcomes([{ identifier: 'SCORE', value: '0.5' }], 'ITEM-1');
    await settle();

    expect(variable('ITEM-1', 'SCORE')).toBe('0.5');
  });

  it('closes the items of a test without outcome processing too, and submit() returns false', async () => {
    await mount(testMarkup());
    answer('ITEM-1', 'A');
    await settle();

    expect(qtiTest.submit()).toBe(false);
    await settle();

    expect(computed('ITEM-1').lifecycle).toBe('closed');
    expect(computed('ITEM-2').lifecycle).toBe('closed');
    expect(handedIn).toEqual([{ testPart: 'P1', items: [] }]);
  });

  it('hands in an individual and a simultaneous part next to it, each its own way, and sends each event once', async () => {
    await mount(testMarkup({ twoParts: true }), 'ITEM-3');
    expect(computed('ITEM-3').lifecycle).toBe('interacting');
    await show('ITEM-1');
    answer('ITEM-1', 'A');
    await endAttempt();

    qtiTest.submit();
    await settle();

    expect(computed('ITEM-1').lifecycle).toBe('closed');
    expect(computed('ITEM-2').lifecycle).toBe('closed');
    expect(computed('ITEM-3').lifecycle).toBe('closed');
    expect(variable('ITEM-1', 'numAttempts')).toBe('1');
    expect(qtiTest.state.test.items.find(i => i.identifier === 'ITEM-3')?.variables).toEqual(
      expect.arrayContaining([expect.objectContaining({ identifier: 'numAttempts', value: '1' })])
    );
    expect(handedIn).toEqual([
      { testPart: 'P1', items: ['ITEM-1'] },
      { testPart: 'P2', items: ['ITEM-3'] }
    ]);

    qtiTest.submit();
    await settle();
    expect(handedIn).toHaveLength(2);
  });
});
