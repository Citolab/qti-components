import '@citolab/qti-components';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiPortableCustomInteraction } from './qti-portable-custom-interaction';

/**
 * The PCI's `checkValidity()` is the only constraint on its response (implementation guide
 * §3.7.19.3): false is invalid, true is valid, and undefined (or no such method) is no verdict.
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
  notifyInteractionChanged(response: unknown, state: string | null, valid: Verdict, message?: string): void;
};

/** A PCI in an item, with `pci` as the instance its module would have registered. */
const mount = async (pci: Pci) => {
  document.body.innerHTML = `
    <qti-assessment-item identifier="I" title="PCI" adaptive="false" time-dependent="false">
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"></qti-response-declaration>
      <qti-item-body>
        <qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="t">
          <qti-interaction-markup></qti-interaction-markup>
        </qti-portable-custom-interaction>
      </qti-item-body>
    </qti-assessment-item>`;
  const item = document.querySelector('qti-assessment-item') as QtiAssessmentItem;
  const element = document.querySelector('qti-portable-custom-interaction') as QtiPortableCustomInteraction;
  const manager = () =>
    (element.querySelector('iframe')?.contentWindow as unknown as { PCIManager?: Manager })?.PCIManager;
  await waitFor(() => !!element.querySelector('iframe')?.contentDocument?.querySelector('qti-interaction-markup'));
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
