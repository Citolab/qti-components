import { expect, describe, it, beforeEach, afterEach } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import { QtiTestCorrection } from './test-correction-elements';

import type { QtiAssessmentTest } from '@qti-components/test/elements';
import type { QtiAssessmentItem } from '@qti-components/elements';

/**
 * `showCorrectResponse(show)` and `showCandidateCorrection(show)` on the corrections package's
 * `qti-test` (host-api.md → `<qti-test>` methods): every rendered item, not only the one on
 * screen. What the host asked for holds until it asks otherwise: the test re-applies the view to
 * the active item on every session change (navigation, a stored response), and that must not
 * take the key away again.
 *
 * The correction subclass is registered under the REAL tag, as in the other correction specs.
 */
if (!customElements.get('qti-test')) {
  customElements.define('qti-test', QtiTestCorrection);
}

type Calls = { key: boolean[]; verdict: boolean[] };

describe('QtiTestCorrection show methods', () => {
  let container: HTMLDivElement;
  let host: QtiTestCorrection;
  let testElement: HTMLElement;
  let calls: Record<string, Calls>;

  /** An item-ref with a stand-in rendered assessment item, as `qti-assessment-item-ref` exposes it. */
  const addItem = (identifier: string): unknown => {
    calls[identifier] = { key: [], verdict: [] };
    const assessmentItem = document.createElement('div');
    Object.assign(assessmentItem, {
      identifier,
      showCorrectResponse: (show: boolean) => void calls[identifier].key.push(show),
      showCandidateCorrection: (show: boolean) => void calls[identifier].verdict.push(show)
    });
    const ref = document.createElement('qti-assessment-item-ref');
    ref.setAttribute('identifier', identifier);
    Object.assign(ref, { assessmentItem });
    ref.appendChild(assessmentItem);
    testElement.appendChild(ref);
    return assessmentItem;
  };

  beforeEach(async () => {
    calls = {};
    container = document.createElement('div');
    document.body.appendChild(container);
    host = document.createElement('qti-test') as QtiTestCorrection;
    container.appendChild(host);
    testElement = document.createElement('div');
    host._testElement = testElement as unknown as QtiAssessmentTest;
    addItem('A');
    addItem('B');
    host[SESSION_CONTEXT] = { ...host[SESSION_CONTEXT], navItemRefId: 'A' };
    await host.updateComplete;
    for (const c of Object.values(calls)) {
      c.key.length = 0;
      c.verdict.length = 0;
    }
  });

  afterEach(() => {
    container.remove();
  });

  it('shows the answer key in every rendered item', () => {
    host.showCorrectResponse(true);

    expect(calls.A.key).toEqual([true]);
    expect(calls.B.key).toEqual([true]);
  });

  it('marks the candidate answers in every rendered item', () => {
    host.showCandidateCorrection(true);

    expect(calls.A.verdict).toEqual([true]);
    expect(calls.B.verdict).toEqual([true]);
  });

  it('keeps the answer key through the next session change', async () => {
    host.showCorrectResponse(true);

    host[SESSION_CONTEXT] = { ...host[SESSION_CONTEXT], navItemRefId: 'B' };
    await host.updateComplete;

    expect(calls.B.key.at(-1)).toBe(true);
  });

  it('shows both on an item that renders after the call', () => {
    host.showCorrectResponse(true);
    host.showCandidateCorrection(true);

    // What the view mixin does when an item connects (`qti-assessment-item-connected`).
    const item = addItem('C') as QtiAssessmentItem;
    host.updateAssessmentItemView(item, host[SESSION_CONTEXT].view);

    expect(calls.C.key.at(-1)).toBe(true);
    expect(calls.C.verdict.at(-1)).toBe(true);
  });

  it('withdraws the key from every rendered item with showCorrectResponse(false)', async () => {
    host.showCorrectResponse(true);
    host.showCorrectResponse(false);
    host[SESSION_CONTEXT] = { ...host[SESSION_CONTEXT], navItemRefId: 'B' };
    await host.updateComplete;

    expect(calls.A.key).toEqual([true, false]);
    expect(calls.B.key.at(-1)).toBe(false);
  });
});
