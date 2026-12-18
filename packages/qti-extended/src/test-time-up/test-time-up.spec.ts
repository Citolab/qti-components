import '@citolab/qti-components';
import '../register';

import { html, render } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import type { Mock } from 'vitest';
import type { TestTimeUp } from './test-time-up';
import type { QtiAssessmentItemRef, QtiTest } from '@qti-components/test';
import type { QtiTestState } from '@qti-components/test/plugin-api';

/**
 * `<test-time-up>` reads the test's time from `computedContext`, so it blocks the player when the
 * test's `max-time` runs out, and again after a state whose time was up is restored. A clock set by
 * the spec stands in for the browser's.
 */
const assessmentTest = (submit: boolean) => html`
  <qti-test>
    <test-navigation>
      <test-time-up ?submit=${submit}>De tijd is om.</test-time-up>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Time">
          <qti-time-limits max-time="60"></qti-time-limits>
          <qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode="individual">
            <qti-assessment-section identifier="S1" title="S1" visible="true">
              <qti-assessment-item-ref identifier="ITEM-1" href="items/item-1.xml"></qti-assessment-item-ref>
            </qti-assessment-section>
          </qti-test-part>
        </qti-assessment-test>
      </test-container>
    </test-navigation>
  </qti-test>
`;

const itemDoc = (): DocumentFragment =>
  document.createRange().createContextualFragment(`
    <qti-assessment-item identifier="ITEM-1" title="ITEM-1" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"></qti-response-declaration>
      <qti-item-body><p>Item</p></qti-item-body>
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('test-time-up', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;
  let timeUp: TestTimeUp;
  let submitted: Mock;
  let now: number;

  const dialog = () => timeUp.shadowRoot!.querySelector('dialog')!;
  const tick = async () => {
    (qtiTest.querySelector('test-navigation') as unknown as { requestUpdate(): void }).requestUpdate();
    await settle();
  };

  const mount = async (submit: boolean, restore?: QtiTestState) => {
    host = document.createElement('div');
    render(assessmentTest(submit), host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    qtiTest.clock = { now: () => now };
    timeUp = host.querySelector('test-time-up') as TestTimeUp;
    submitted = vi.fn();
    qtiTest.addEventListener('qc-test-submit', submitted);
    if (restore) qtiTest.state = restore;
    document.body.append(host);
    await settle();
    qtiTest.querySelector<QtiAssessmentItemRef>('qti-assessment-item-ref')!.xmlDoc = itemDoc();
    qtiTest[SESSION_CONTEXT] = {
      ...qtiTest[SESSION_CONTEXT],
      navPartId: 'P1',
      navSectionId: 'S1',
      navItemRefId: 'ITEM-1'
    };
    await settle();
  };

  beforeEach(() => {
    now = 1_000_000;
  });

  afterEach(() => host.remove());

  it("shows nothing until the test's time is up, then blocks the player", async () => {
    await mount(false);
    now += 59_000;
    await tick();
    expect(dialog().open).toBe(false);
    expect(timeUp.hasAttribute('time-up')).toBe(false);

    now += 1_000;
    await tick();
    expect(dialog().open).toBe(true);
    expect(timeUp.hasAttribute('time-up')).toBe(true);
    expect(submitted).not.toHaveBeenCalled();
  });

  it('stays open on Escape', async () => {
    await mount(false);
    now += 60_000;
    await tick();
    dialog().dispatchEvent(new Event('cancel', { cancelable: true }));
    await settle();
    expect(dialog().open).toBe(true);
  });

  it('with submit, submits the test once', async () => {
    await mount(true);
    now += 60_000;
    await tick();
    expect(submitted).toHaveBeenCalledTimes(1);
    now += 5_000;
    await tick();
    expect(submitted).toHaveBeenCalledTimes(1);
  });

  it('blocks the player again when a state whose time was up is restored', async () => {
    await mount(false, {
      version: 1,
      test: { items: [], outcomes: [] },
      session: {
        navItemRefId: 'ITEM-1',
        timing: { test: { spent: 61_000, since: null }, testParts: {}, sections: {}, items: {} }
      }
    });
    await tick();
    expect(dialog().open).toBe(true);
  });
});
