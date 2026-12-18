import { describe, expect, it, vi } from 'vitest';

import { dispatchPublic, listenPublic } from './public-events';

/**
 * 10.0 sends and handles the `qc-*` names only: the 9.x `cito-*` names and the 7.x names
 * (`qti-request-navigation`, `test-end-attempt`, …) are gone, with no alias or warning.
 */
describe('removed names of the qc- events', () => {
  it('a listener on the 9.x name cito-test-navigated does not fire', () => {
    const el = document.createElement('div');
    const old = vi.fn();
    el.addEventListener('cito-test-navigated', old);

    dispatchPublic(el, 'qc-test-navigated', { type: 'item', id: 'item-2' });

    expect(old).not.toHaveBeenCalled();
  });

  it.each(['cito-test-navigate', 'qti-request-navigation'])('a request sent as %s is not handled', name => {
    const el = document.createElement('div');
    const handled = vi.fn();
    listenPublic(el, 'qc-test-navigate', handled);

    el.dispatchEvent(new CustomEvent(name, { detail: { type: 'section', id: 's1' }, bubbles: true, composed: true }));
    expect(handled).not.toHaveBeenCalled();

    dispatchPublic(el, 'qc-test-navigate', { type: 'item', id: 'i1' });
    expect(handled).toHaveBeenCalledTimes(1);
  });
});
