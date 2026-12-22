import { expect, test, describe, beforeEach } from 'vitest';

import { QtiTextEntryInteractionCorrection } from '../interactions/qti-text-entry-interaction-correction';

/**
 * A candidate who is already right gets no copy with the correct response (#599). Driven through
 * text-entry; the rule is the mixin's, the same for every interaction that shows a copy.
 */

const settle = () => new Promise(r => setTimeout(r, 150));

type Corrected = HTMLElement & {
  showCorrectResponse: boolean;
  updateComplete: Promise<boolean>;
};

if (!customElements.get('qti-text-entry-interaction')) {
  customElements.define('qti-text-entry-interaction', QtiTextEntryInteractionCorrection);
}

const mount = async (response: string): Promise<Corrected> => {
  document.body.innerHTML = `
    <div>
      <qti-text-entry-interaction response-identifier="RESPONSE" correct-response="Kennedy"
        response="${response}"></qti-text-entry-interaction>
    </div>
  `;
  await settle();
  return document.querySelector('qti-text-entry-interaction') as unknown as Corrected;
};

/** The answer-key wrapper the full variant inserts after the field, or null while there is none. */
const keyWrapper = (element: Corrected) =>
  (element.nextElementSibling as HTMLElement | null)?.classList.contains('full-correct-response') ? 'shown' : 'absent';

const show = async (element: Corrected, on: boolean) => {
  element.showCorrectResponse = on;
  await element.updateComplete;
  await settle();
};

describe('withholding the full correct response', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  test('an incorrect candidate is shown the key', async () => {
    const element = await mount('Gorbatsjov');

    await show(element, true);

    expect(keyWrapper(element)).toBe('shown');
  });

  test('a correct candidate is not — their answer already is the key', async () => {
    const element = await mount('Kennedy');

    await show(element, true);

    expect(keyWrapper(element)).toBe('absent');
  });
});
