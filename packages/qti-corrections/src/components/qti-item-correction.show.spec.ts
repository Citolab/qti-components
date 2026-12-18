import { expect, describe, it, beforeEach, afterEach } from 'vitest';

import { QtiItemCorrection } from './qti-item-correction';

import type { QtiAssessmentItem } from '@qti-components/elements';

/**
 * `showCorrectResponse(show)` and `showCandidateCorrection(show)` on the corrections package's
 * `qti-item` (host-api.md → `<qti-item>` methods): the host asks the host element, never the
 * inner `qti-assessment-item` through `item-container`'s shadow root. What the host asked for
 * holds until it asks otherwise: a view change does not withdraw it, and an item that connects
 * later (a reload of the same `qti-item`) arrives with it.
 *
 * The correction subclass is registered under the REAL tag, as in the other correction specs.
 */
if (!customElements.get('qti-item')) {
  customElements.define('qti-item', QtiItemCorrection);
}

describe('QtiItemCorrection show methods', () => {
  let container: HTMLDivElement;
  let host: QtiItemCorrection;
  let keyCalls: boolean[];
  let verdictCalls: boolean[];

  /** A stand-in assessment item exposing the correction API; `_context` is read by `QtiItem`. */
  const connectItem = (): void => {
    const assessmentItem = document.createElement('div');
    Object.assign(assessmentItem, {
      _context: { variables: [] },
      identifier: 'ITEM',
      title: 'Item',
      showCorrectResponse: (show: boolean) => void keyCalls.push(show),
      showCandidateCorrection: (show: boolean) => void verdictCalls.push(show)
    });
    host.appendChild(assessmentItem);
    host.dispatchEvent(
      new CustomEvent('qti-assessment-item-connected', { detail: assessmentItem as unknown as QtiAssessmentItem })
    );
  };

  beforeEach(async () => {
    keyCalls = [];
    verdictCalls = [];
    container = document.createElement('div');
    document.body.appendChild(container);
    host = document.createElement('qti-item') as QtiItemCorrection;
    container.appendChild(host);
    await host.updateComplete;
  });

  afterEach(() => {
    container.remove();
  });

  it('passes showCorrectResponse on to the assessment item and its controls', () => {
    const control = document.createElement('item-show-correct-response') as HTMLElement & { shown?: boolean };
    host.appendChild(control);
    connectItem();
    keyCalls.length = 0;

    host.showCorrectResponse(true);

    expect(keyCalls).toEqual([true]);
    expect(control.shown).toBe(true);
  });

  it('passes showCandidateCorrection on to the assessment item and its controls', () => {
    const control = document.createElement('item-show-candidate-correction') as HTMLElement & { shown?: boolean };
    host.appendChild(control);
    connectItem();

    host.showCandidateCorrection(true);

    expect(verdictCalls).toEqual([true]);
    expect(control.shown).toBe(true);
  });

  it('keeps the answer key through a view change', async () => {
    connectItem();
    host.showCorrectResponse(true);
    keyCalls.length = 0;

    host.view = 'tutor';
    await host.updateComplete;

    expect(keyCalls).toEqual([true]);
  });

  it('shows both on an item that connects after the call', () => {
    host.showCorrectResponse(true);
    host.showCandidateCorrection(true);

    connectItem();

    expect(keyCalls.at(-1)).toBe(true);
    expect(verdictCalls.at(-1)).toBe(true);
  });

  it('withdraws the key with showCorrectResponse(false), outside scorer view', async () => {
    connectItem();
    host.showCorrectResponse(true);
    keyCalls.length = 0;

    host.showCorrectResponse(false);
    host.view = 'tutor';
    await host.updateComplete;

    expect(keyCalls).toEqual([false, false]);
  });
});
