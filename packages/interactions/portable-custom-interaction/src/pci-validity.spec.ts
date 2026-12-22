import '@citolab/qti-components';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiPortableCustomInteraction } from './qti-portable-custom-interaction';

/**
 * The PCI's `checkValidity()` is the only constraint on its response (implementation guide
 * §3.7.19.3): false is invalid, true is valid, and undefined (or no such method) is no verdict.
 * Until the PCI has loaded it cannot say, and an empty response does not pass.
 */

const waitFor = async (check: () => boolean, timeout = 3000) => {
  const start = performance.now();
  while (!check()) {
    if (performance.now() - start > timeout) throw new Error('timed out');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
};

type Verdict = boolean | undefined;
type Pci = { checkValidity?: () => Verdict; getCustomValidity?: () => string };
type Manager = {
  pciInstance: Pci | null;
  notifyReady(): void;
  notifyError(message: string): void;
  notifyInteractionChanged(response: unknown, state: string | null, valid: Verdict, message?: string): void;
};

/** A RequireJS that never finishes loading a module, so the PCI says only what a test has it say. */
const neverLoads = `data:text/javascript,${encodeURIComponent(
  'window.define = () => {}; window.requirejs = window.require = () => {}; requirejs.config = () => () => {};'
)}`;

/** An item with a PCI that is still loading, with `answer` as the response it starts with. */
const mountLoading = async (answer = '') => {
  const defaultValue = answer && `<qti-default-value><qti-value>${answer}</qti-value></qti-default-value>`;
  document.body.innerHTML = `
    <qti-assessment-item identifier="I" title="PCI" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string">${defaultValue}</qti-response-declaration>
      <qti-item-body>
        <qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="t" data-require-js-url="${neverLoads}">
          <qti-interaction-markup></qti-interaction-markup>
        </qti-portable-custom-interaction>
      </qti-item-body>
    </qti-assessment-item>`;
  const item = document.querySelector('qti-assessment-item') as QtiAssessmentItem;
  const element = document.querySelector('qti-portable-custom-interaction') as QtiPortableCustomInteraction;
  const manager = () =>
    (element.querySelector('iframe')?.contentWindow as unknown as { PCIManager?: Manager })?.PCIManager;
  await waitFor(() => !!element.querySelector('iframe')?.contentDocument?.querySelector('qti-interaction-markup'));
  return { item, element, manager };
};

/** A PCI in an item, with `pci` as the instance its module would have registered. */
const mount = async (pci: Pci) => {
  const { item, element, manager } = await mountLoading();
  manager()!.pciInstance = pci;
  const ready = new Promise(resolve =>
    element.addEventListener('qti-portable-custom-interaction-loaded', resolve, { once: true })
  );
  manager()!.notifyReady();
  await ready;
  /** What the runtime sends when the candidate changes the answer. */
  const respond = async (value: string | null, valid: Verdict, message?: string) => {
    const changed = new Promise(resolve =>
      element.addEventListener('qti-interaction-response', resolve, { once: true })
    );
    manager()!.notifyInteractionChanged(value === null ? null : { base: { string: value } }, null, valid, message);
    await changed;
  };
  return { item, element, respond };
};

describe('the validity of a portable custom interaction', () => {
  afterEach(() => document.body.replaceChildren());

  it('does not pass while empty until the PCI has loaded', async () => {
    const { item, element, manager } = await mountLoading();
    expect(item.validate()).toBe(false);
    expect(item.itemContext.valid).toBe(false);

    manager()!.pciInstance = {};
    manager()!.notifyReady();
    await waitFor(() => item.itemContext.valid === true);
    expect(element.validate()).toBe(true);
  });

  it('is valid with an answer while the PCI loads', async () => {
    const { item } = await mountLoading('A');
    expect(item.validate()).toBe(true);
  });

  it('is valid once the PCI has answered without saying it was ready', async () => {
    const { item, manager } = await mountLoading();
    manager()!.notifyInteractionChanged({ base: { string: 'A' } }, null, undefined);
    await waitFor(() => item.itemContext.valid === true);
    manager()!.notifyInteractionChanged(null, null, undefined);
    await waitFor(() => !item.variables.find(v => v.identifier === 'RESPONSE')?.value);
    expect(item.validate()).toBe(true);
  });

  it('does not keep the item invalid when the PCI fails to load', async () => {
    const { item, manager } = await mountLoading();
    expect(item.validate()).toBe(false);
    manager()!.notifyError('Module load error');
    await waitFor(() => item.itemContext.valid === true);
  });

  it('is valid while empty when the PCI has no checkValidity', async () => {
    const { item, element } = await mount({});
    expect(element.validate()).toBe(true);
    expect(item.itemContext.valid).toBe(true);
  });

  it('is valid while empty when checkValidity gives undefined', async () => {
    const { element } = await mount({ checkValidity: () => undefined });
    expect(element.validate()).toBe(true);
  });

  it('is invalid from the start when checkValidity gives false, in the item too', async () => {
    const { item, element } = await mount({ checkValidity: () => false, getCustomValidity: () => 'Mark a point' });
    expect(element.internals.validity.valid).toBe(false);
    expect(element.internals.validationMessage).toBe('Mark a point');
    expect(item.itemContext.valid).toBe(false);
  });

  it('is valid with an answer cleared, unless the PCI says otherwise', async () => {
    const { element, respond } = await mount({});
    await respond('A', undefined);
    await respond(null, undefined);
    expect(element.validate()).toBe(true);
  });

  it('forgets an earlier false once the PCI gives no verdict', async () => {
    const { item, element, respond } = await mount({});
    await respond('A', false, 'Too short');
    expect(element.validate()).toBe(false);
    expect(item.itemContext.valid).toBe(false);

    await respond('AB', undefined);
    expect(element.validate()).toBe(true);
    expect(item.itemContext.valid).toBe(true);
  });

  it('survives a checkValidity that throws before the PCI is set up', async () => {
    const { element } = await mount({
      checkValidity: () => {
        throw new Error('not yet');
      }
    });
    expect(element.validate()).toBe(true);
  });
});
