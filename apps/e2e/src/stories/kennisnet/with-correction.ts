import { nothing, render } from 'lit';

import { qtiBaseElements } from '@qti-components/base/elements';
import { qtiContentElements } from '@qti-components/elements/elements';
import { qtiInteractionElements } from '@qti-components/interactions/elements';
import { qtiItemElements } from '@qti-components/item/elements';
import { qtiProcessingElements } from '@qti-components/processing/elements';
import { qtiCorrectionElements } from '@qti-components/corrections/elements';
import { qtiTestElements } from '@qti-components/test/elements';
import correctionsCss from '@qti-components/corrections/corrections-css';
import itemCss from '@qti-components/theme/item-css';

import type { Decorator } from '@storybook/web-components-vite';

/*
 * Built on first use, not at import: `new CustomElementRegistry()` throws in browsers without
 * scoped registries (Chrome 120), and kennisnet.legacy.spec.ts imports these stories there
 * without ever applying this decorator.
 */
let correctionRegistryInstance: CustomElementRegistry | undefined;
export const correctionRegistry = (): CustomElementRegistry =>
  (correctionRegistryInstance ??= createCorrectionRegistry());

const createCorrectionRegistry = () => {
  const registry = new CustomElementRegistry();
  const overrides = new Map<string, CustomElementConstructor>(
    qtiCorrectionElements.map(({ tag, ctor }) => [tag, ctor])
  );
  const everyElement = [
    ...qtiBaseElements,
    ...qtiProcessingElements,
    ...qtiContentElements,
    ...qtiItemElements,
    ...qtiTestElements,
    ...qtiInteractionElements,
    ...qtiCorrectionElements
  ];

  for (const { tag, ctor } of everyElement) {
    if (!registry.get(tag)) registry.define(tag, overrides.get(tag) ?? ctor);
  }

  return registry;
};

const itemSheet = new CSSStyleSheet();
itemSheet.replaceSync(itemCss);
// The corrections paint is not in the theme: a host showing corrections loads it next to it.
const correctionsSheet = new CSSStyleSheet();
correctionsSheet.replaceSync(correctionsCss);

type BoundContainerState = {
  itemXML?: string;
  testXML?: string;
};

const collectBoundContainerState = (root: ParentNode): BoundContainerState[] =>
  Array.from(root.querySelectorAll<HTMLElement & BoundContainerState>('item-container, test-container')).map(
    container => ({
      itemXML: container.itemXML,
      testXML: container.testXML
    })
  );

const applyContainerRegistry = (root: ParentNode): void => {
  for (const container of root.querySelectorAll<HTMLElement & { customElementRegistry: CustomElementRegistry }>(
    'item-container, test-container'
  )) {
    container.customElementRegistry = correctionRegistry();
  }
};

export const withCorrection: Decorator = story => {
  const scratch = document.createElement('div');
  render(story() as Parameters<typeof render>[0], scratch);

  // For container-driven stories, preserve live DOM so lit event listeners keep working.
  const hasContainerStory = !!scratch.querySelector('item-container, test-container');

  if (hasContainerStory) {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open', customElementRegistry: correctionRegistry() });
    shadow.adoptedStyleSheets = [itemSheet, correctionsSheet];

    const wrapper = document.createElement('div');
    while (scratch.firstChild) {
      wrapper.appendChild(scratch.firstChild);
    }
    shadow.appendChild(wrapper);

    applyContainerRegistry(shadow);
    return host;
  }

  const sourceContainerState = collectBoundContainerState(scratch);
  const markup = scratch.innerHTML;
  render(nothing, scratch);

  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open', customElementRegistry: correctionRegistry() });
  shadow.adoptedStyleSheets = [itemSheet, correctionsSheet];

  // Keep a wrapper so correction clones can be inserted via interaction.parentElement.
  shadow.innerHTML = `<div>${markup}</div>`;
  applyContainerRegistry(shadow);

  // Rehydrate lit property bindings (e.g. .testXML/.itemXML) that are not preserved by innerHTML.
  const mountedContainers = Array.from(
    shadow.querySelectorAll<HTMLElement & { customElementRegistry: CustomElementRegistry } & BoundContainerState>(
      'item-container, test-container'
    )
  );

  mountedContainers.forEach((container, index) => {
    const sourceState = sourceContainerState[index];
    if (!sourceState) {
      return;
    }

    if (typeof sourceState.itemXML === 'string') {
      container.itemXML = sourceState.itemXML;
    }

    if (typeof sourceState.testXML === 'string') {
      container.testXML = sourceState.testXML;
    }
  });

  return host;
};
