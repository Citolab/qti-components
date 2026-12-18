import { expect, describe, it, beforeEach, afterEach } from 'vitest';

import { SESSION_CONTEXT } from '@qti-components/base/internal';

import { QtiTest } from '../components/qti-test/qti-test';

import type { View } from '@qti-components/base';
import type { QtiAssessmentTest } from '../components/qti-assessment-test/qti-assessment-test';

/**
 * `view` on `<qti-test>` (host-api.md → `<qti-test>` properties): who looks at the test, an input
 * the host sets, the same as `view` on `<qti-item>`. It shows the matching `[view]` content (the
 * test stylesheet hides `[view]` and shows it again on `.show`, so the class is the behaviour) and
 * is what `qc-test-switch-view` sets. `sessionContext.view` follows it for the readers of the
 * deprecated context; it is never read back from there.
 *
 * The rendered test is a stand-in carrying one block per audience, as in the correction specs.
 */
if (!customElements.get('qti-test')) {
  customElements.define('qti-test', QtiTest);
}

describe('view on qti-test', () => {
  let container: HTMLDivElement;
  let host: QtiTest;
  let testElement: HTMLElement;

  const shown = (id: string): boolean => !!testElement.querySelector(`#${id}`)?.classList.contains('show');

  const setView = async (view: View): Promise<void> => {
    host.view = view;
    await host.updateComplete;
  };

  beforeEach(async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    host = document.createElement('qti-test') as QtiTest;
    container.appendChild(host);
    testElement = document.createElement('div');
    testElement.innerHTML = `
      <div view="scorer" id="scorer">answer model</div>
      <div view="tutor" id="tutor">teaching note</div>
    `;
    host.appendChild(testElement);
    host._testElement = testElement as unknown as QtiAssessmentTest;
    await host.updateComplete;
  });

  afterEach(() => {
    container.remove();
  });

  it('defaults to the candidate view', () => {
    expect(host.view).toBe('candidate');
    expect(host[SESSION_CONTEXT].view).toBe('candidate');
  });

  it('shows only the content addressed to the view the host sets', async () => {
    await setView('scorer');

    expect(shown('scorer')).toBe(true);
    expect(shown('tutor')).toBe(false);

    await setView('candidate');
    expect(shown('scorer')).toBe(false);
  });

  it('is read from the view attribute, and not written back to it', async () => {
    host.setAttribute('view', 'tutor');
    await host.updateComplete;
    expect(host.view).toBe('tutor');

    await setView('scorer');
    expect(host.getAttribute('view')).toBe('tutor');
  });

  it('is what the qc-test-switch-view request sets', async () => {
    testElement.dispatchEvent(
      new CustomEvent('qc-test-switch-view', { detail: 'scorer', bubbles: true, composed: true })
    );
    await host.updateComplete;

    expect(host.view).toBe('scorer');
    expect(shown('scorer')).toBe(true);
  });

  it('is followed by sessionContext.view, which never sets it', async () => {
    await setView('scorer');
    expect(host[SESSION_CONTEXT].view).toBe('scorer');

    // A restore replaces the session context; the view stays the host's.
    host[SESSION_CONTEXT] = { navItemRefId: null };
    await host.updateComplete;
    expect(host.view).toBe('scorer');
    expect(host[SESSION_CONTEXT].view).toBe('scorer');

    host[SESSION_CONTEXT] = { ...host[SESSION_CONTEXT], view: 'tutor' };
    await host.updateComplete;
    expect(host.view).toBe('scorer');
    expect(host[SESSION_CONTEXT].view).toBe('scorer');
  });
});
