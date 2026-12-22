import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import type { TemplateResult } from 'lit';
import type { ConfigContext, Interaction } from '@qti-components/base';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiTest } from '../qti-test/qti-test';
import type { QtiAssessmentItemRef } from '../qti-assessment-item-ref/qti-assessment-item-ref';
import type { TestEndAttempt } from '../test-end-attempt/test-end-attempt';

/**
 * When `qti-test` reports validity (`plans/qti-decisions.md` Q-26): when an attempt ends, by End
 * Attempt or by Next in a linear individual part, the interactions report their validity, so a
 * too-few message shows. `validation-display-mode="none"` hides it. An attempt that closes the item
 * reports nothing: the candidate can no longer change the answer.
 */

const testMarkup = (navigationMode: 'linear' | 'nonlinear', maxAttempts = 0) => html`
  <qti-test>
    <test-navigation>
      <test-end-attempt id="end-1" item="ITEM-1">Nakijken</test-end-attempt>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Validity">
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

/**
 * A choice item that asks for at least two choices, with an end-attempt interaction (Hint) of its
 * own. The adaptive one is completed by its first attempt.
 */
const itemDoc = (adaptive = false): DocumentFragment =>
  document.createRange().createContextualFragment(`
    <qti-assessment-item identifier="Q-ITEM-1" title="ITEM-1" adaptive="${adaptive}" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier">
        <qti-correct-response><qti-value>A</qti-value><qti-value>B</qti-value></qti-correct-response>
      </qti-response-declaration>
      <qti-response-declaration identifier="HINT" cardinality="single" base-type="boolean"></qti-response-declaration>
      <qti-item-body>
        <qti-choice-interaction response-identifier="RESPONSE" min-choices="2" max-choices="0">
          <qti-simple-choice identifier="A">A</qti-simple-choice>
          <qti-simple-choice identifier="B">B</qti-simple-choice>
          <qti-simple-choice identifier="C">C</qti-simple-choice>
        </qti-choice-interaction>
        <qti-end-attempt-interaction response-identifier="HINT" title="Hint"></qti-end-attempt-interaction>
      </qti-item-body>
      ${
        adaptive
          ? `<qti-response-processing>
               <qti-set-outcome-value identifier="completionStatus">
                 <qti-base-value base-type="identifier">completed</qti-base-value>
               </qti-set-outcome-value>
             </qti-response-processing>`
          : ''
      }
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('qti-test reports validity when an attempt ends', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;

  const item = () =>
    qtiTest.querySelector<QtiAssessmentItemRef>('qti-assessment-item-ref[identifier="ITEM-1"]')!
      .assessmentItem as QtiAssessmentItem;
  const message = () =>
    item().querySelector('qti-choice-interaction')!.shadowRoot!.querySelector<HTMLElement>('#validation-message')!;
  const shown = () => message().style.display === 'block' && message().textContent !== '';

  const mount = async (markup: TemplateResult, config?: ConfigContext, doc = itemDoc()) => {
    host = document.createElement('div');
    render(markup, host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    if (config) qtiTest.configContext = config;
    document.body.append(host);
    await settle();
    qtiTest.querySelector<QtiAssessmentItemRef>('qti-assessment-item-ref[identifier="ITEM-1"]')!.xmlDoc = doc;
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: 'ITEM-1'
    };
    await settle();
    // One choice of the two asked for: too few, which a change does not report.
    item().querySelector<HTMLElement>('qti-simple-choice[identifier="A"]')!.click();
    await settle();
  };

  const choice = () => item().querySelector<Interaction>('qti-choice-interaction')!;
  const numAttempts = () => Number(item().getOutcome('numAttempts').value);
  const endAttempt = async () => {
    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();
  };

  afterEach(() => {
    host?.remove();
    vi.restoreAllMocks();
  });

  it('shows no too-few message while the candidate answers', async () => {
    await mount(testMarkup('nonlinear'));

    expect(shown()).toBe(false);
  });

  it('shows the too-few message when End Attempt ends the attempt', async () => {
    await mount(testMarkup('nonlinear'));

    host.querySelector<TestEndAttempt>('#end-1')!.click();
    await settle();

    expect(shown()).toBe(true);
  });

  it('shows the too-few message when Next ends the attempt in a linear individual part', async () => {
    await mount(testMarkup('linear'));

    qtiTest.navigateTo('item', 'ITEM-2');

    expect(shown()).toBe(true);
  });

  describe('an attempt that closes the item', () => {
    it('shows no message when End Attempt uses the last attempt', async () => {
      await mount(testMarkup('nonlinear', 1));

      await endAttempt();

      expect(numAttempts()).toBe(1);
      expect(choice().disabled).toBe(true);
      expect(shown()).toBe(false);
    });

    it('takes away the message of an earlier attempt', async () => {
      await mount(testMarkup('nonlinear', 2));

      await endAttempt();
      expect(shown()).toBe(true);
      expect(choice().disabled).toBe(false);

      await endAttempt();
      expect(numAttempts()).toBe(2);
      expect(choice().disabled).toBe(true);
      expect(shown()).toBe(false);
    });

    it.each([
      { maxAttempts: 1, message: false },
      { maxAttempts: 2, message: true }
    ])(
      'an end-attempt interaction with max-attempts $maxAttempts: message $message',
      async ({ maxAttempts, message: expected }) => {
        await mount(testMarkup('nonlinear', maxAttempts));

        item().querySelector('qti-end-attempt-interaction')!.shadowRoot!.querySelector('button')!.click();
        await settle();

        expect(numAttempts()).toBe(1);
        expect(shown()).toBe(expected);
      }
    );

    it('shows no message when the attempt completes an adaptive item', async () => {
      await mount(testMarkup('nonlinear'), undefined, itemDoc(true));

      await endAttempt();

      expect(item().getOutcome('completionStatus').value).toBe('completed');
      expect(choice().disabled).toBe(true);
      expect(shown()).toBe(false);
    });

    it.each([
      { maxAttempts: 1, reports: 0 },
      { maxAttempts: 2, reports: 1 }
    ])(
      'asks the browser for its bubble $reports times with max-attempts $maxAttempts',
      async ({ maxAttempts, reports }) => {
        await mount(testMarkup('nonlinear', maxAttempts), { validationDisplayMode: 'native' });
        const native = vi.spyOn(choice().internals, 'reportValidity');

        await endAttempt();

        expect(native).toHaveBeenCalledTimes(reports);
      }
    );
  });
});
