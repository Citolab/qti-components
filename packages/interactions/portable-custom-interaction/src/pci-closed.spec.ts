import '@citolab/qti-components';
import { userEvent } from 'vitest/browser';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiPortableCustomInteraction } from './qti-portable-custom-interaction';

/**
 * A closed PCI keeps its answer. The PCI's iframe is `inert` while the item is closed, so a real
 * click on its content does nothing: the button's own counter stays, and the response stays too.
 * The clicks are trusted (vitest's `userEvent`, through the browser); a click made in the iframe
 * with `element.click()` would skip `inert` and prove nothing.
 */

const waitFor = async (check: () => boolean, timeout = 10000) => {
  const start = performance.now();
  while (!check()) {
    if (performance.now() - start > timeout) throw new Error('timed out');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
};

type Manager = {
  pciInstance: { checkValidity?: () => boolean } | null;
  notifyReady(): void;
  notifyInteractionChanged(response: unknown, state: string | null, valid: boolean | undefined): void;
};

/** A RequireJS that never finishes loading a module, so the iframe's PCI is the one the test registers. */
const neverLoads = `data:text/javascript,${encodeURIComponent(
  'window.define = () => {}; window.requirejs = window.require = () => {}; requirejs.config = () => () => {};'
)}`;

/** An item with a PCI whose iframe holds one button that counts its clicks and reports the count. */
const mount = async () => {
  document.body.innerHTML = `
    <qti-assessment-item identifier="closed-pci" title="PCI" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"></qti-response-declaration>
      <qti-item-body>
        <qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="t" data-require-js-url="${neverLoads}">
          <qti-interaction-markup></qti-interaction-markup>
        </qti-portable-custom-interaction>
      </qti-item-body>
    </qti-assessment-item>`;
  const item = document.querySelector('qti-assessment-item') as QtiAssessmentItem;
  const element = document.querySelector('qti-portable-custom-interaction') as QtiPortableCustomInteraction;
  const iframe = element.querySelector('iframe') as HTMLIFrameElement;
  await waitFor(() => !!iframe.contentDocument?.querySelector('#pci-container'));
  const manager = iframe.contentWindow as unknown as { PCIManager: Manager };

  // The PCI is "loaded": the bridge knows its instance and is ready.
  manager.PCIManager.pciInstance = {};
  manager.PCIManager.notifyReady();

  // The candidate's button, in the PCI's own document. It counts clicks and reports the count
  // through the bridge, as a real PCI does.
  const doc = iframe.contentDocument!;
  const button = doc.createElement('button');
  button.id = 'count';
  button.textContent = 'Count';
  button.style.cssText = 'display:block;margin:20px;padding:10px 20px;font-size:18px;';
  let count = 0;
  button.addEventListener('click', () => {
    count++;
    manager.PCIManager.notifyInteractionChanged({ base: { string: String(count) } }, null, undefined);
  });
  doc.querySelector('#pci-container')!.appendChild(button);

  /** A trusted click at the middle of the button, in the iframe's own coordinates. */
  const clickButton = async () => {
    const rect = button.getBoundingClientRect();
    await userEvent.click(iframe, {
      position: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      force: true
    });
  };

  const response = () => item.variables.find(v => v.identifier === 'RESPONSE')?.value;
  const settle = () => new Promise(resolve => setTimeout(resolve, 300));

  return { item, element, iframe, manager, button, clickButton, response, settle, count: () => count };
};

// A trusted click goes through Playwright, which is slow when the whole suite runs: the stories' timeout.
describe('a closed portable custom interaction', { timeout: 40000 }, () => {
  afterEach(() => document.body.replaceChildren());

  it('takes a real click while open, and the answer follows the counter', async () => {
    const { button, clickButton, response, count } = await mount();
    await clickButton();
    await waitFor(() => response() === '1');
    expect(count()).toBe(1);
    expect(button.isConnected).toBe(true);
  });

  it('takes no real click while closed: the counter and the response stay', async () => {
    const { item, element, iframe, clickButton, response, settle, count } = await mount();
    await clickButton();
    await waitFor(() => response() === '1');

    item.disabled = true;
    await waitFor(() => element.disabled === true);
    await settle();

    await clickButton();
    await clickButton();
    await settle();
    expect(count()).toBe(1);
    expect(response()).toBe('1');
    expect(iframe.inert).toBe(true);
  });

  it('does not keep a report from the PCI while closed, even when it sends one directly', async () => {
    const { item, element, manager, response, settle } = await mount();
    item.disabled = true;
    await waitFor(() => element.disabled === true);
    await settle();

    manager.PCIManager.notifyInteractionChanged({ base: { string: '9' } }, null, undefined);
    await settle();
    expect(response()).toBeNull();
  });

  it('takes a real click again once reopened', async () => {
    const { item, element, iframe, clickButton, response, count } = await mount();
    await clickButton();
    await waitFor(() => response() === '1');
    item.disabled = true;
    await waitFor(() => element.disabled === true && iframe.inert);

    item.disabled = false;
    await waitFor(() => iframe.inert === false);
    await clickButton();
    await waitFor(() => response() === '2');
    expect(count()).toBe(2);
  });
});
