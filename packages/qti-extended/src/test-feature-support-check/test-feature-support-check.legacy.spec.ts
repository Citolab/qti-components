import { describe, expect, it } from 'vitest';

import '../register';

import type { TestFeatureSupportCheck } from './test-feature-support-check';

/**
 * The check in a real old browser, where its own banner has to paint without the features it
 * reports missing. Runs in the `legacy` project (`pnpm run test:legacy`, Chrome 120); point
 * `executablePath` at Chrome for Testing 125 to see the orange case. The expectation follows the
 * browser the run uses: the element never reads the version, this test does.
 */
const chrome = Number(navigator.userAgent.match(/Chrome\/(\d+)/)?.[1] ?? 0);

const expected: { status: string; missing: string[] } =
  chrome < 125
    ? { status: 'unsupported', missing: ['light-dark', 'round', 'anchor-positioning', 'position-try', 'standard-zoom'] }
    : chrome < 128
      ? { status: 'limited', missing: ['position-try', 'standard-zoom'] }
      : { status: 'supported', missing: [] };

describe(`test-feature-support-check in Chrome ${chrome}`, () => {
  it(`reports ${expected.status}, naming what is missing`, async () => {
    document.body.insertAdjacentHTML('beforeend', '<test-feature-support-check></test-feature-support-check>');
    const element = document.body.lastElementChild as TestFeatureSupportCheck;
    await element.updateComplete;

    expect(element.status).toBe(expected.status);
    expect(element.missing.map(result => result.id).sort()).toEqual([...expected.missing].sort());

    const banner = element.shadowRoot!.querySelector<HTMLElement>('[part="banner"]');
    if (expected.status === 'supported') {
      expect(banner).toBeNull();
    } else {
      // The banner paints itself here, where the theme's colours do not.
      expect(getComputedStyle(banner!).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(banner!.getBoundingClientRect().height).toBeGreaterThan(20);
      expect(element.shadowRoot!.querySelector('[part="browser"]')!.textContent).toContain(String(chrome));
    }
    element.remove();
  });
});
