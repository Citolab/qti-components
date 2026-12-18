/**
 * Registers the standard elements with the correction variants substituted, globally, as
 * `import '@citolab/qti-components/corrections'` does on a host's page. The umbrella is this package's
 * dependent, so the legacy spec does the same here rather than import it.
 *
 * `/elements` subpaths only: the package roots would define the standard constructors first.
 */
import { qtiBaseElements } from '@qti-components/base/elements';
import { qtiContentElements } from '@qti-components/elements/elements';
import { qtiInteractionElements } from '@qti-components/interactions/elements';
import { qtiItemElements } from '@qti-components/item/elements';
import { qtiProcessingElements } from '@qti-components/processing/elements';
import { qtiTestElements } from '@qti-components/test/elements';

import { qtiCorrectionElements } from '../../elements';

const corrections = new Map<string, CustomElementConstructor>(
  qtiCorrectionElements.map(({ tag, ctor }) => [tag, ctor])
);
for (const { tag, ctor } of [
  ...qtiBaseElements,
  ...qtiProcessingElements,
  ...qtiContentElements,
  ...qtiItemElements,
  ...qtiTestElements,
  ...qtiInteractionElements,
  ...qtiCorrectionElements
]) {
  if (!customElements.get(tag)) customElements.define(tag, corrections.get(tag) ?? ctor);
}
