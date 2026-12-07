/**
 * Every test control works when it connects into a test that is already running, and when it is
 * removed and added back: a host or a Stampino template may render it conditionally (CitoTestUit
 * renders `<test-next>` only when there is a next item).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { html, render } from 'lit';

import '../register';

const TEST_URL = '/assets/qti-conformance/Basic/T4-T7/assessment.xml';

/** The controls a host places in a test; the structural `test-container` and `test-navigation` are not among them. */
const CONTROLS = [
  'test-check-item',
  'test-end-attempt',
  'test-item-link',
  'test-item-to-speech',
  'test-next',
  'test-paging-buttons-stamp',
  'test-prev',
  'test-print-context',
  'test-print-item-variables',
  'test-scoring-buttons',
  'test-scoring-feedback',
  'test-section-buttons-stamp',
  'test-section-link',
  'test-stamp',
  'test-view',
  'test-view-toggle'
];

const until = async (check: () => boolean, timeout = 5000) => {
  const start = performance.now();
  while (!check()) {
    if (performance.now() - start > timeout) throw new Error('timed out');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
};

/** Runs `act` and returns the errors custom element reactions reported meanwhile (they are not thrown to the caller). */
const errorsDuring = async (act: () => Promise<void>) => {
  const errors: string[] = [];
  const onError = (event: ErrorEvent) => {
    errors.push(event.message);
    event.preventDefault();
  };
  window.addEventListener('error', onError);
  try {
    await act();
    await new Promise(resolve => setTimeout(resolve, 50));
  } finally {
    window.removeEventListener('error', onError);
  }
  return errors;
};

describe('test controls connect into a running test', () => {
  let host: HTMLDivElement;

  const runningTest = async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    render(
      html`<qti-test navigate="item">
        <test-navigation>
          <test-container test-url=${TEST_URL}></test-container>
          <test-next>next</test-next>
        </test-navigation>
      </qti-test>`,
      host
    );
    // Before its first update `disabled` is not reflected yet, so wait for an update that enabled it.
    const next = host.querySelector('test-next')!;
    await until(() => next.hasUpdated && !next.hasAttribute('disabled'));
    return host.querySelector('test-navigation')!;
  };

  afterEach(() => host?.remove());

  it.each(CONTROLS)('%s, added late and added back', async tag => {
    const navigation = await runningTest();
    const control = document.createElement(tag) as HTMLElement & { updateComplete?: Promise<unknown> };
    // A stamp renders the `<template>` it is given; a host always gives it one.
    if (tag.endsWith('-stamp')) control.append(document.createElement('template'));

    const added = await errorsDuring(async () => {
      navigation.append(control);
      await control.updateComplete;
    });
    expect(added).toEqual([]);

    const readded = await errorsDuring(async () => {
      control.remove();
      navigation.append(control);
      await control.updateComplete;
    });
    expect(readded).toEqual([]);
  });

  it('test-next and test-prev show the right state at once when added late', async () => {
    const navigation = await runningTest();
    const next = document.createElement('test-next') as HTMLElement & { updateComplete: Promise<unknown> };
    const prev = document.createElement('test-prev') as HTMLElement & { updateComplete: Promise<unknown> };
    navigation.append(next, prev);
    await Promise.all([next.updateComplete, prev.updateComplete]);

    // On the first of several items: Next is available, Previous is not.
    expect(next.hasAttribute('disabled')).toBe(false);
    expect(prev.hasAttribute('disabled')).toBe(true);
  });
});
