/**
 * Every test control of `@qti-components/extended` works when it connects into a test that is
 * already running, and when it is removed and added back: a host or a Stampino template may render
 * it conditionally. The controls of `@qti-components/test` have the same check in that package's
 * `components/test-controls-connect.spec.ts`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { html, render } from 'lit';

import '@citolab/qti-components';
import './register';
import { qtiExtendedElements } from './elements';

const TEST_URL = '/assets/qti-conformance/Basic/T4-T7/assessment.xml';

/** Every element the package registers. */
const CONTROLS = qtiExtendedElements.map(({ tag }) => tag);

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
    // An undefined tag is a plain element that never throws: the case would pass without testing anything.
    expect(customElements.get(tag), tag).toBeDefined();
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
});
