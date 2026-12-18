import '@citolab/qti-components';
import '../register';

import { html, render } from 'lit';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import type { TestTimer } from './test-timer';
import type { QtiAssessmentItemRef, QtiTest } from '@qti-components/test';

/**
 * `<test-timer>` shows the time left of a limit (`qti-time-limits` `max-time`), read from
 * `computedContext`, as `role="timer"`. A clock set by the spec stands in for the browser's.
 */
const assessmentTest = (scope: string, testMaxTime = 3600) => html`
  <qti-test>
    <test-navigation>
      <test-timer scope=${scope} warn-at="30">Tijd over</test-timer>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Timer">
          <qti-time-limits max-time=${testMaxTime}></qti-time-limits>
          <qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode="individual">
            <qti-assessment-section identifier="S1" title="S1" visible="true">
              <qti-assessment-item-ref identifier="ITEM-1" href="items/item-1.xml">
                <qti-time-limits max-time="45"></qti-time-limits>
              </qti-assessment-item-ref>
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
    <qti-assessment-item identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"></qti-response-declaration>
      <qti-item-body><p>${identifier}</p></qti-item-body>
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('test-timer', () => {
  let host: HTMLDivElement;
  let qtiTest: QtiTest;
  let timer: TestTimer;
  let now: number;

  const shown = () => timer.shadowRoot!.querySelector('[part="time"]')?.textContent?.trim() ?? null;
  const tick = async () => {
    (qtiTest.querySelector('test-navigation') as unknown as { requestUpdate(): void }).requestUpdate();
    await settle();
  };

  const open = async (identifier: string) => {
    for (const itemRef of qtiTest.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref')) {
      if (itemRef.identifier !== identifier && itemRef.assessmentItem) itemRef.xmlDoc = null;
    }
    qtiTest[SESSION_CONTEXT] = { ...qtiTest[SESSION_CONTEXT], navItemRefId: identifier };
    qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${identifier}"]`)!.xmlDoc =
      itemDoc(identifier);
    await settle();
  };

  const mount = async (scope: string, testMaxTime?: number) => {
    host = document.createElement('div');
    render(assessmentTest(scope, testMaxTime), host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    qtiTest.clock = { now: () => now };
    timer = host.querySelector('test-timer') as TestTimer;
    document.body.append(host);
    await settle();
    await open('ITEM-1');
  };

  beforeEach(() => {
    now = 1_000_000;
  });

  afterEach(() => host.remove());

  it("shows the test's time left as a timer, hours when there are", async () => {
    await mount('test');
    expect(shown()).toBe('1:00:00');
    now += 15_400;
    await tick();
    expect(shown()).toBe('59:45');
  });

  it('is a timer for assistive technology, labelled by its content', async () => {
    await mount('test');
    const time = timer.shadowRoot!.querySelector('[part="time"]')!;
    expect(time.getAttribute('role')).toBe('timer');
    expect(time.getAttribute('aria-labelledby')).toBe('label');
    expect(timer.shadowRoot!.querySelector('slot')!.assignedNodes()[0].textContent).toBe('Tijd over');
  });

  it('warns from warn-at seconds left, and says when the time is over', async () => {
    await mount('test', 60);
    const states = () => ['warning', 'expired'].filter(state => timer.matches(`:state(${state})`));
    expect(states()).toEqual([]);
    now += 30_000;
    await tick();
    expect(shown()).toBe('0:30');
    expect(states()).toEqual(['warning']);
    now += 30_000;
    await tick();
    expect(shown()).toBe('0:00');
    expect(states()).toEqual(['warning', 'expired']);
  });

  it('with scope=item, shows the time of the item on screen, and hides for an item without a limit', async () => {
    await mount('item');
    expect(shown()).toBe('0:45');
    expect(timer.hidden).toBe(false);
    await open('ITEM-2');
    expect(timer.hidden).toBe(true);
  });
});
