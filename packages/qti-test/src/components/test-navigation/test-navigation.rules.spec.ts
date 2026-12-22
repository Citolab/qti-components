import '@citolab/qti-components';

import { html, nothing, render } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';

import { SESSION_CONTEXT, TEST_CONTEXT } from '@qti-components/base/internal';

import { stateFromContexts } from '../../state-from-contexts';

import type { TemplateResult } from 'lit';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiTest } from '../qti-test/qti-test';
import type { QtiAssessmentItemRef } from '../qti-assessment-item-ref/qti-assessment-item-ref';
import type { TestEndAttempt } from '../test-end-attempt/test-end-attempt';
import type { QtiTestState } from '../../types/qti-test-state';

/**
 * The readers of an item session's rules (roadmap 1, T3b2b): Next in a linear individual part ends
 * the attempt of the item it leaves, and is refused while `allow-skipping="false"` has no answer;
 * feedback after the last attempt follows `show-feedback`, also at the moment the attempt ends; a
 * completed adaptive item is locked like any closed item. QTI decides each, never the score.
 */

const testMarkup = ({
  navigationMode = 'linear',
  maxAttempts = 1,
  showFeedback = false,
  allowSkipping = true,
  validateResponses = false
}: {
  navigationMode?: string;
  maxAttempts?: number;
  showFeedback?: boolean;
  allowSkipping?: boolean;
  validateResponses?: boolean;
} = {}) => html`
  <qti-test>
    <test-navigation>
      <test-end-attempt id="end-1" item="ITEM-1">Nakijken</test-end-attempt>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Rules">
          <qti-test-part identifier="P1" navigation-mode=${navigationMode} submission-mode="individual">
            <qti-assessment-section identifier="S1" title="S1" visible="true">
              <qti-item-session-control
                max-attempts=${maxAttempts}
                show-feedback=${showFeedback ? 'true' : nothing}
                allow-skipping=${allowSkipping ? nothing : 'false'}
                validate-responses=${validateResponses ? 'true' : nothing}
              ></qti-item-session-control>
              <qti-assessment-item-ref identifier="ITEM-1" href="items/item-1.xml"></qti-assessment-item-ref>
              <qti-assessment-item-ref identifier="ITEM-2" href="items/item-2.xml"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-test-part>
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

/** A choice item whose processing sets FEEDBACK to SHOWN on every attempt, with a feedback block for it. */
const itemDoc = (identifier: string): DocumentFragment =>
  document.createRange().createContextualFragment(`
    <qti-assessment-item identifier="Q-${identifier}" title="${identifier}" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
        <qti-correct-response><qti-value>A</qti-value></qti-correct-response>
      </qti-response-declaration>
      <qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"></qti-outcome-declaration>
      <qti-response-processing>
        <qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">SHOWN</qti-base-value></qti-set-outcome-value>
      </qti-response-processing>
      <qti-item-body>
        <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
          <qti-simple-choice identifier="A">A</qti-simple-choice>
          <qti-simple-choice identifier="B">B</qti-simple-choice>
        </qti-choice-interaction>
        <qti-feedback-block outcome-identifier="FEEDBACK" identifier="SHOWN" show-hide="show"><p>Feedback</p></qti-feedback-block>
      </qti-item-body>
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('test-navigation reads the item session rules', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;

  const itemRef = (identifier: string) =>
    qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${identifier}"]`)!;
  const item = (identifier: string) => itemRef(identifier).assessmentItem as QtiAssessmentItem;
  const variable = (identifier: string, name: string) =>
    item(identifier).variables.find(v => v.identifier === name)?.value;
  const storedAttempts = (identifier: string) =>
    qtiTest[TEST_CONTEXT].items
      .find(i => i.identifier === identifier)
      ?.variables.find(v => v.identifier === 'numAttempts')?.value;
  const feedback = () => item('ITEM-1').querySelector('qti-feedback-block') as HTMLElement & { showStatus: string };

  const mount = async (markup: TemplateResult, state?: QtiTestState, doc = itemDoc('ITEM-1')) => {
    host = document.createElement('div');
    render(markup, host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    if (state) qtiTest.state = state;
    document.body.append(host);
    await settle();
    itemRef('ITEM-1').xmlDoc = doc;
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: 'ITEM-1'
    };
    await settle();
  };

  afterEach(() => host?.remove());

  it('ends the attempt of the item Next leaves in a linear individual part', async () => {
    await mount(testMarkup());
    item('ITEM-1').querySelector<HTMLElement>('qti-simple-choice[identifier="B"]')!.click();
    await settle();
    expect(variable('ITEM-1', 'numAttempts')).toBe('0');

    qtiTest.navigateTo('item', 'ITEM-2');

    expect(variable('ITEM-1', 'numAttempts')).toBe('1');
  });

  it('does not end another attempt of an item whose answer was already submitted', async () => {
    await mount(testMarkup({ maxAttempts: 3 }));
    item('ITEM-1').querySelector<HTMLElement>('qti-simple-choice[identifier="B"]')!.click();
    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();

    qtiTest.navigateTo('item', 'ITEM-2');

    expect(variable('ITEM-1', 'numAttempts')).toBe('1');
  });

  it('refuses Next with allow-skipping="false" while the item has no answer', async () => {
    await mount(testMarkup({ allowSkipping: false }));
    const failures: CustomEvent[] = [];
    qtiTest.addEventListener('qc-test-navigation-failed', event => failures.push(event as CustomEvent));

    qtiTest.navigateTo('item', 'ITEM-2');
    await settle();

    expect(failures).toHaveLength(1);
    expect(failures[0].detail.details).toMatchObject({ reason: 'allow-skipping', itemId: 'ITEM-1' });
    expect(qtiTest[SESSION_CONTEXT].navItemRefId).toBe('ITEM-1');
    expect(variable('ITEM-1', 'numAttempts')).toBe('0');
  });

  // §7.19: `validate-responses` refuses a response the interaction's constraints refuse, and an empty
  // one breaks none here; `allow-skipping` is the setting that refuses an empty item.
  it.each([
    ['text entry', '<p><qti-text-entry-interaction response-identifier="RESPONSE"></qti-text-entry-interaction></p>'],
    [
      'tabular match',
      `<qti-match-interaction response-identifier="RESPONSE" class="qti-match-tabular" max-associations="2">
        <qti-simple-match-set>
          <qti-simple-associable-choice identifier="A" match-max="1">A</qti-simple-associable-choice>
          <qti-simple-associable-choice identifier="B" match-max="1">B</qti-simple-associable-choice>
        </qti-simple-match-set>
        <qti-simple-match-set>
          <qti-simple-associable-choice identifier="T" match-max="2">T</qti-simple-associable-choice>
        </qti-simple-match-set>
      </qti-match-interaction>`
    ],
    ['upload', '<qti-upload-interaction response-identifier="RESPONSE"></qti-upload-interaction>']
  ])('lets an empty %s be checked with validate-responses, and not with allow-skipping="false"', async (_, body) => {
    const doc = () =>
      document.createRange().createContextualFragment(`
        <qti-assessment-item identifier="Q" title="Q" adaptive="false" time-dependent="false">
          <qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="string"></qti-response-declaration>
          <qti-item-body>${body}</qti-item-body>
        </qti-assessment-item>`);
    const endAttempt = () => host.querySelector<TestEndAttempt>('#end-1')!;
    const click = async () => {
      endAttempt().click();
      await settle();
      return variable('ITEM-1', 'numAttempts');
    };

    await mount(testMarkup({ navigationMode: 'nonlinear', validateResponses: true }), undefined, doc());
    expect(await click()).toBe('1');
    host.remove();

    await mount(
      testMarkup({ navigationMode: 'nonlinear', validateResponses: true, allowSkipping: false }),
      undefined,
      doc()
    );
    expect(await click()).toBe('0');
  });

  it('ends no attempt when a state is restored in a linear part, through state', async () => {
    const atItem2: QtiTestState = {
      version: 1,
      test: {
        items: [
          {
            identifier: 'ITEM-1',
            variables: [
              { identifier: 'numAttempts', type: 'response', value: '2' },
              { identifier: 'RESPONSE', type: 'response', value: 'B' }
            ]
          }
        ],
        outcomes: []
      },
      session: { navPartId: 'P1', navSectionId: 'S1', navItemRefId: 'ITEM-1' }
    };
    await mount(testMarkup({ maxAttempts: 3 }), atItem2);
    expect(storedAttempts('ITEM-1')).toBe('2');

    qtiTest.state = { ...atItem2, session: { ...atItem2.session, navItemRefId: 'ITEM-2' } };
    await settle();

    expect(storedAttempts('ITEM-1')).toBe('2');
  });

  it('ends no attempt when a host resumes a 9.x test context and then navigates on', async () => {
    await mount(testMarkup({ maxAttempts: 3 }));
    // 9.x assigned the stored `testContext`; from 10.0 it goes through `stateFromContexts`.
    qtiTest.state = stateFromContexts(
      {
        items: [
          {
            identifier: 'ITEM-1',
            variables: [
              { identifier: 'numAttempts', type: 'response', value: '2' },
              { identifier: 'RESPONSE', type: 'response', value: 'B' }
            ]
          }
        ]
      },
      { navItemRefId: 'ITEM-1' }
    );
    await settle();

    qtiTest.navigateTo('item', 'ITEM-2');

    expect(storedAttempts('ITEM-1')).toBe('2');
  });

  it('never ends an attempt on Next in a nonlinear part', async () => {
    await mount(testMarkup({ navigationMode: 'nonlinear' }));
    item('ITEM-1').querySelector<HTMLElement>('qti-simple-choice[identifier="B"]')!.click();
    await settle();

    qtiTest.navigateTo('item', 'ITEM-2');

    expect(variable('ITEM-1', 'numAttempts')).toBe('0');
  });

  it('shows feedback after an attempt while one is left', async () => {
    await mount(testMarkup({ navigationMode: 'nonlinear', maxAttempts: 2 }));

    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();

    expect(feedback().showStatus).toBe('on');
  });

  it('never shows feedback after the last attempt without show-feedback, not even for a moment', async () => {
    await mount(testMarkup({ navigationMode: 'nonlinear', maxAttempts: 1 }));

    host.querySelector<TestEndAttempt>('#end-1')!.click();
    expect(feedback().showStatus).not.toBe('on');
    await settle();
    expect(feedback().showStatus).not.toBe('on');
  });

  it('shows feedback after the last attempt with show-feedback', async () => {
    await mount(testMarkup({ navigationMode: 'nonlinear', maxAttempts: 1, showFeedback: true }));

    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();

    expect(feedback().showStatus).toBe('on');
  });

  it('locks a completed adaptive item restored from a state', async () => {
    const completed: QtiTestState = {
      version: 1,
      test: {
        items: [
          {
            identifier: 'ITEM-1',
            variables: [
              { identifier: 'numAttempts', type: 'response', value: '2' },
              { identifier: 'completionStatus', type: 'outcome', value: 'completed' }
            ]
          }
        ],
        outcomes: []
      },
      session: { navItemRefId: 'ITEM-1' }
    };
    host = document.createElement('div');
    render(testMarkup({ navigationMode: 'nonlinear', maxAttempts: 5 }), host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    qtiTest.state = completed;
    document.body.append(host);
    await settle();
    itemRef('ITEM-1').xmlDoc = document
      .createRange()
      .createContextualFragment(
        itemDoc('ITEM-1').firstElementChild!.outerHTML.replace('adaptive="false"', 'adaptive="true"')
      );
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: 'ITEM-1'
    };
    await settle();

    expect(item('ITEM-1').disabled).toBe(true);
  });
});
