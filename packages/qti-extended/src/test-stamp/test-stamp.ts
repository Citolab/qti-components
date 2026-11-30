import { html, LitElement, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { prepareTemplate } from '@heximal/templates';
import { consume } from '@lit/context';
import { computedContext } from '@citolab/qti-components/qti-base';
import {
  activeItem as activeItemOf,
  activeSection as activeSectionOf,
  activeTestPart as activeTestPartOf,
  itemsInOrder,
  sectionsInOrder
} from '@citolab/qti-components/qti-test/plugin-api';

import type { View } from '@citolab/qti-components/qti-base';
import type { PropertyValues } from 'lit';
import type { ComputedContext, ComputedItem, ComputedSection } from '@citolab/qti-components/qti-base';
import type { TemplateFunction } from '@heximal/templates';

/**
 * The stamp plugin: renders its `<template>` child with the state of the test (`test`,
 * `activeTestpart`, `activeSection`, `activeItem`, `view`), again on every change, so a player
 * can show progress or numbered navigation without writing a component.
 * @customElement
 * @extends {LitElement}
 */

export class TestStamp extends LitElement {
  /**
   * Indicates whether the component is in debug mode.
   * When set to `true`, the available objects and properties (i.e.: stampContext) is displayed.
   */
  @property({ type: Boolean, reflect: true })
  public debug = false;

  @state()
  @consume({ context: computedContext, subscribe: true })
  private computedContext: ComputedContext;

  @state()
  private stampContext: {
    view?: View;
    test?: unknown;
    activeTestpart?: unknown;
    activeSection?: unknown;
    activeItem?: unknown;
  } = {
    view: 'candidate',
    activeItem: {},
    activeSection: {
      items: []
    },
    activeTestpart: {
      items: [],
      sections: []
    },
    test: {}
  };

  myTemplate: TemplateFunction;

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const templateElement = this.querySelector<HTMLTemplateElement>('template');
    if (!templateElement) {
      this.myTemplate = null;
      return;
    }
    this.myTemplate = prepareTemplate(templateElement);
  }

  protected override willUpdate(_changedProperties: PropertyValues): void {
    if (!this.computedContext) {
      return;
    }
    const activeTestPart = activeTestPartOf(this.computedContext);
    if (!activeTestPart) {
      return;
    }
    const activeSection = activeSectionOf(this.computedContext);
    // In `navigate="section"` the test shows a section, not one item, so there may be no active item.
    const { variables, ...augmentedItem } = activeItemOf(this.computedContext) || {};

    // The shape stamp templates read, from the tree: every item of the part in document order, every
    // section once (depth first) with only its own items. Roadmap 1 T2a makes this the stamp's own view.
    const withoutVariables = ({ variables, ...rest }: ComputedItem) => rest;
    const flatSection = ({ content, ...section }: ComputedSection) => ({
      ...section,
      items: content.filter((node): node is ComputedItem => node.kind === 'item').map(withoutVariables)
    });

    const augmentedTestPart = {
      ...activeTestPart,
      items: itemsInOrder(activeTestPart).map(withoutVariables),
      sections: sectionsInOrder(activeTestPart).map(flatSection)
    };

    const augmentedSection = activeSection ? flatSection(activeSection) : { items: [] };
    const { testParts, ...activeTest } = this.computedContext;

    this.stampContext = {
      view: this.computedContext.view,
      activeItem: augmentedItem,
      activeSection: augmentedSection,
      activeTestpart: augmentedTestPart,
      test: activeTest
    };
    this.dispatchEvent(
      new CustomEvent('qti-stamp-context-updated', {
        detail: this.stampContext,
        bubbles: true
      })
    );
  }

  override render() {
    // if (!this.stampContext) return nothing;
    return html` ${this.debug ? html`<small><pre>${JSON.stringify(this.stampContext, null, 2)}</pre></small>` : nothing}
    ${this.myTemplate ? this.myTemplate(this.stampContext) : nothing}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-stamp': TestStamp;
  }
}
