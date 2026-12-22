import { afterEach, describe, expect, it, vi } from 'vitest';

import '../register';
import { browserLabel } from './feature-support';

import type { TestFeatureSupportCheck } from './test-feature-support-check';

/** Places the element as a host does, and waits for it to render. */
const place = async (content = '') => {
  document.body.insertAdjacentHTML('beforeend', `<test-feature-support-check>${content}</test-feature-support-check>`);
  const element = document.body.lastElementChild as TestFeatureSupportCheck;
  await element.updateComplete;
  return element;
};

const banner = (element: TestFeatureSupportCheck) => element.shadowRoot!.querySelector<HTMLElement>('[part="banner"]');

/** Makes `CSS.supports` say no for every check that mentions one of `texts`. */
const withoutSupportFor = (...texts: string[]) => {
  const supports = CSS.supports.bind(CSS);
  vi.spyOn(CSS, 'supports').mockImplementation(((...args: [string, string?]) =>
    texts.some(text => args.join(' ').includes(text))
      ? false
      : supports(...(args as [string, string]))) as typeof CSS.supports);
};

afterEach(() => {
  vi.restoreAllMocks();
  document.body.querySelectorAll('test-feature-support-check').forEach(element => element.remove());
});

describe('test-feature-support-check', () => {
  it('shows nothing and takes no space in a browser that supports everything', async () => {
    const element = await place();

    expect(element.status).toBe('supported');
    expect(element.getAttribute('status')).toBe('supported');
    expect(element.missing).toEqual([]);
    expect(banner(element)).toBeNull();
    expect(element.getBoundingClientRect().height).toBe(0);
  });

  it('shows a red banner, as an alert, when a required feature is missing', async () => {
    withoutSupportFor('light-dark');
    const element = await place();

    expect(element.status).toBe('unsupported');
    expect(element.missing.map(result => result.id)).toEqual(['light-dark']);
    expect(banner(element)!.getAttribute('role')).toBe('alert');
    expect(banner(element)!.textContent).toContain('cannot run this test reliably');
    expect(banner(element)!.textContent).toContain('light-dark()');
    expect(getComputedStyle(banner(element)!).backgroundColor).toBe('rgb(254, 243, 242)');
  });

  it('shows an orange banner, as a status, when only an optional feature is missing', async () => {
    withoutSupportFor('position-try-fallbacks');
    const element = await place();

    expect(element.status).toBe('limited');
    expect(element.missing).toEqual([expect.objectContaining({ id: 'position-try', level: 'optional' })]);
    expect(banner(element)!.getAttribute('role')).toBe('status');
    expect(getComputedStyle(banner(element)!).backgroundColor).toBe('rgb(255, 250, 235)');
  });

  it('lists required features before optional ones', async () => {
    withoutSupportFor('position-try-fallbacks', 'round(');
    const element = await place();

    expect(element.missing.map(result => result.id)).toEqual(['round', 'position-try']);
  });

  it("shows the host's own message instead of the default", async () => {
    withoutSupportFor('light-dark');
    const element = await place('<span slot="unsupported">Deze browser is te oud.</span>');

    const slot = element.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="unsupported"]')!;
    expect(slot.assignedNodes().map(node => node.textContent)).toEqual(['Deze browser is te oud.']);
  });

  it('names the browser and its version, for the reader', async () => {
    withoutSupportFor('light-dark');
    const element = await place();

    expect(element.shadowRoot!.querySelector('[part="browser"]')!.textContent).toBe(browserLabel());
    expect(browserLabel()).toMatch(/\d/);
  });
});

describe('browserLabel', () => {
  const nav = (userAgent: string, brands?: Array<{ brand: string; version: string }>) =>
    ({ userAgent, ...(brands ? { userAgentData: { brands } } : {}) }) as unknown as Navigator;

  it('reads the brand from client hints, skipping the placeholder and Chromium', () => {
    expect(
      browserLabel(
        nav('', [
          { brand: 'Not_A Brand', version: '8' },
          { brand: 'Chromium', version: '125' },
          { brand: 'Google Chrome', version: '125' }
        ])
      )
    ).toBe('Google Chrome 125');
  });

  it('falls back to the user agent string for Safari and Firefox', () => {
    expect(
      browserLabel(
        nav(
          'Mozilla/5.0 (iPad; CPU OS 16_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.4 Mobile/15E148 Safari/604.1'
        )
      )
    ).toBe('Safari 16.4');
    expect(browserLabel(nav('Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0'))).toBe(
      'Firefox 128'
    );
  });
});
