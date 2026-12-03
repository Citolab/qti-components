import '@citolab/qti-components';

import { html, render } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { QtiTest } from '../components/qti-test/qti-test';
import type { QtiAssessmentItemRef } from '../components/qti-assessment-item-ref/qti-assessment-item-ref';
import type { QtiTestState } from '../types/qti-test-state';

/**
 * Time limits at run time (roadmap 1 T5b): the time spent is measured from `qtiTest.clock`, saved in
 * `state.session.timing` and read back without counting the time the test was closed. A clock set
 * by the spec stands in for the browser's.
 */
const timedTest = (limits: 'test' | 'none') => html`
  <qti-test>
    <test-navigation>
      <test-container>
        <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Timed">
          ${limits === 'test' ? html`<qti-time-limits max-time="60"></qti-time-limits>` : ''}
          <qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode="individual">
            <qti-assessment-section identifier="S1" title="S1" visible="true">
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
    <qti-assessment-item identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"></qti-response-declaration>
      <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"></qti-outcome-declaration>
      <qti-item-body>
        <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
          <qti-simple-choice identifier="A">A</qti-simple-choice>
        </qti-choice-interaction>
      </qti-item-body>
    </qti-assessment-item>
  `);

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setTimeout(resolve));
};

describe('qti-test time limits', () => {
  let host: HTMLDivElement | undefined;
  let qtiTest: QtiTest;
  let now: number;

  const mount = async (limits: 'test' | 'none', stored?: QtiTestState, config: QtiTest['configContext'] = {}) => {
    host = document.createElement('div');
    render(timedTest(limits), host);
    qtiTest = host.querySelector('qti-test') as QtiTest;
    qtiTest.clock = { now: () => now };
    qtiTest.configContext = config;
    // Stopped at the target: the real handler would fetch the item's href.
    qtiTest.addEventListener('qc-test-navigate', e => e.stopImmediatePropagation(), { capture: true });
    if (stored) qtiTest.state = stored;
    document.body.append(host);
    await settle();
  };

  /** The candidate opens an item: it is current and rendered; the one before is taken off screen. */
  const open = async (identifier: string) => {
    for (const itemRef of qtiTest.querySelectorAll<QtiAssessmentItemRef>('qti-assessment-item-ref')) {
      if (itemRef.identifier !== identifier && itemRef.assessmentItem) itemRef.xmlDoc = null;
    }
    qtiTest.sessionContext = { ...qtiTest.sessionContext, navItemRefId: identifier };
    const itemRef = qtiTest.querySelector<QtiAssessmentItemRef>(`qti-assessment-item-ref[identifier="${identifier}"]`)!;
    itemRef.xmlDoc = itemDoc(identifier);
    await settle();
  };

  const computedTime = async () => {
    const navigation = qtiTest.querySelector('test-navigation')!;
    navigation.requestUpdate();
    await settle();
    return (navigation as unknown as { computedContext: { time?: { remaining: number | null; spent: number } } })
      .computedContext.time;
  };

  beforeEach(() => {
    now = 1_000_000;
  });

  afterEach(() => {
    host?.remove();
    vi.useRealTimers();
    visibility = 'visible';
  });

  let visibility: DocumentVisibilityState = 'visible';
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
  const setVisibility = (state: DocumentVisibilityState) => {
    visibility = state;
    document.dispatchEvent(new Event('visibilitychange'));
  };

  /** How many times the state is saved over `ms` of ticks, or while `act` runs. */
  const savesOver = async (ms: number, act?: () => void) => {
    const saved = vi.fn();
    qtiTest.addEventListener('qc-test-state-changed', saved);
    act?.();
    vi.advanceTimersByTime(ms);
    await settle();
    qtiTest.removeEventListener('qc-test-state-changed', saved);
    return saved.mock.calls.length;
  };

  it('saves no timing for a test without time limits', async () => {
    await mount('none');
    await open('ITEM-1');
    now += 5_000;
    expect(qtiTest.state.session.timing).toBeUndefined();
    expect(await computedTime()).toBeUndefined();
  });

  it('measures the time spent from the clock, the running stretch folded into what is read', async () => {
    await mount('test');
    await open('ITEM-1');
    now += 3_000;
    const { timing } = qtiTest.state.session;
    expect(timing?.test).toEqual({ spent: 3_000, since: now });
    expect(timing?.testParts.P1).toEqual({ spent: 3_000, since: now });
    expect(timing?.sections.S1).toEqual({ spent: 3_000, since: now });
    expect(timing?.items['ITEM-1']).toEqual({ spent: 3_000, since: now });
    expect(timing?.items['ITEM-2']).toEqual({ spent: 0, since: null });
  });

  it("counts an item's duration only while it is interacting", async () => {
    await mount('test');
    await open('ITEM-1');
    now += 2_000;
    await open('ITEM-2');
    now += 1_000;
    const { timing } = qtiTest.state.session;
    expect(timing?.items['ITEM-1']).toEqual({ spent: 2_000, since: null });
    expect(timing?.items['ITEM-2']).toEqual({ spent: 1_000, since: now });
    expect(timing?.test).toEqual({ spent: 3_000, since: now });
  });

  it('goes on from a stored state without counting the time the test was closed', async () => {
    const running = { spent: 20_000, since: 500 };
    const stored: QtiTestState = {
      version: 1,
      test: { items: [], outcomes: [] },
      session: {
        navItemRefId: 'ITEM-1',
        timing: { test: running, testParts: { P1: running }, sections: { S1: running }, items: { 'ITEM-1': running } }
      }
    };
    await mount('test', stored);
    await open('ITEM-1');
    now += 1_000;
    const { timing } = qtiTest.state.session;
    expect(timing?.test).toEqual({ spent: 21_000, since: now });
    expect(timing?.items['ITEM-1']).toEqual({ spent: 21_000, since: now });
  });

  it('gives the time spent and left in computedContext', async () => {
    await mount('test');
    await open('ITEM-1');
    now += 15_000;
    expect(await computedTime()).toMatchObject({ spent: 15, remaining: 45 });
  });

  it('saves the time spent every 10 seconds by default, and when the page is hidden', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    await mount('test');
    await open('ITEM-1');
    expect(await savesOver(9_000)).toBe(0);
    expect(await savesOver(1_000)).toBe(1);
    expect(await savesOver(0, () => setVisibility('hidden'))).toBe(1);
  });

  it('saves on the interval config.timingSaveInterval sets, and with 0 only when the page is hidden', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    await mount('test', undefined, { timingSaveInterval: 3 });
    await open('ITEM-1');
    expect(await savesOver(9_000)).toBe(3);

    host?.remove();
    await mount('test', undefined, { timingSaveInterval: 0 });
    await open('ITEM-1');
    expect(await savesOver(30_000)).toBe(0);
    expect(await savesOver(0, () => setVisibility('hidden'))).toBe(1);
  });

  it('keeps counting while the page is hidden, unless config.pauseWhenHidden', async () => {
    await mount('test');
    await open('ITEM-1');
    setVisibility('hidden');
    now += 4_000;
    expect(qtiTest.state.session.timing?.test.spent).toBe(4_000);
    setVisibility('visible');
    host?.remove();

    await mount('test', undefined, { pauseWhenHidden: true });
    await open('ITEM-1');
    now += 1_000;
    setVisibility('hidden');
    now += 4_000;
    expect(qtiTest.state.session.timing?.test).toEqual({ spent: 1_000, since: null });
    expect(qtiTest.state.session.timing?.items['ITEM-1']).toEqual({ spent: 1_000, since: null });
    setVisibility('visible');
    await settle();
    now += 2_000;
    expect(qtiTest.state.session.timing?.test).toEqual({ spent: 3_000, since: now });
  });
});
