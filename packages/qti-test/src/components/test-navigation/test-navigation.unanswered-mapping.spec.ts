import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import type { QtiTest } from '../qti-test/qti-test';
import type { TestEndAttempt } from '../test-end-attempt/test-end-attempt';
import type { QtiAssessmentItemRef } from '../qti-assessment-item-ref/qti-assessment-item-ref';

/**
 * In a part with simultaneous submission `test-navigation` scores each item in the background when
 * it is first shown, so before there is an answer. An item that maps its response without checking
 * for NULL first threw there, in an update nobody catches, and the items after it were not scored.
 * In an individual part the same item threw when the candidate ended the attempt without an answer.
 */

const testMarkup = (submissionMode: 'simultaneous' | 'individual') => html`
  <qti-test>
    <test-navigation>
      <test-end-attempt id="end-string" item="STRING">Check</test-end-attempt>
      <test-end-attempt id="end-pairs" item="PAIRS">Check</test-end-attempt>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Mapping">
          <qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode=${submissionMode}>
            <qti-assessment-section identifier="S1" title="S1" visible="true">
              <qti-assessment-item-ref identifier="STRING" href="items/string.xml"></qti-assessment-item-ref>
              <qti-assessment-item-ref identifier="PAIRS" href="items/pairs.xml"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-test-part>
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

/** An item whose response processing is a bare `qti-map-response`, unlike the `map_response` template. */
const itemDoc = (identifier: string, declaration: string, mapKey: string): DocumentFragment =>
  document.createRange().createContextualFragment(`
    <qti-assessment-item identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" ${declaration}>
        <qti-mapping default-value="-1">
          <qti-map-entry map-key="${mapKey}" mapped-value="1"></qti-map-entry>
        </qti-mapping>
      </qti-response-declaration>
      <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"></qti-outcome-declaration>
      <qti-item-body></qti-item-body>
      <qti-response-processing>
        <qti-set-outcome-value identifier="SCORE">
          <qti-map-response identifier="RESPONSE"></qti-map-response>
        </qti-set-outcome-value>
      </qti-response-processing>
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('test-navigation scores an unanswered item with a mapping', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;

  const itemRef = (identifier: string) =>
    qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${identifier}"]`)!;
  const heldScore = (identifier: string) =>
    qtiTest.state.test.items
      .find(item => item.identifier === identifier)
      ?.pendingOutcomes?.find(outcome => outcome.identifier === 'SCORE')?.value;

  const valueOf = (identifier: string, variable: string) =>
    qtiTest.state.test.items
      .find(item => item.identifier === identifier)
      ?.variables.find(({ identifier }) => identifier === variable)?.value;

  const mount = async (submissionMode: 'simultaneous' | 'individual') => {
    host = document.createElement('div');
    render(testMarkup(submissionMode), host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    document.body.append(host);
    await settle();
    // Both items on screen, as with navigate="section".
    itemRef('STRING').xmlDoc = itemDoc('STRING', 'cardinality="single" base-type="string"', 'York');
    itemRef('PAIRS').xmlDoc = itemDoc('PAIRS', 'cardinality="multiple" base-type="directedPair"', 'A B');
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: 'STRING'
    };
    await settle();
  };

  afterEach(() => host?.remove());

  it('holds a score of 0 for every item when a simultaneous part shows them', async () => {
    await mount('simultaneous');
    expect(heldScore('STRING')).toBe('0');
    expect(heldScore('PAIRS')).toBe('0');
  });

  it.each([
    ['STRING', 'end-string'],
    ['PAIRS', 'end-pairs']
  ])('ends the attempt with a score of 0 in an individual part (%s)', async (identifier, button) => {
    await mount('individual');
    host.querySelector<TestEndAttempt>(`#${button}`)!.click();
    await settle();

    expect(valueOf(identifier, 'numAttempts')).toBe('1');
    expect(valueOf(identifier, 'completionStatus')).toBe('completed');
    expect(valueOf(identifier, 'SCORE')).toBe('0');
  });
});
