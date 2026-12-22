import './register';

import type { QtiCustomInteraction } from './qti-custom-interaction';

/** QTI gives a custom interaction no constraint of its own, so no response is invalid. */
describe('the validity of a custom interaction', () => {
  it.each([null, '', 'A', [], [''], ['A', '']])('takes %j as valid', response => {
    // Not connected: connecting fetches a manifest, and validity needs none.
    const interaction = document.createElement('qti-custom-interaction') as QtiCustomInteraction;
    interaction.response = response;
    expect(interaction.validate()).toBe(true);
  });
});
