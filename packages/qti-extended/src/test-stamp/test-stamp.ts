import { html, LitElement, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { prepareTemplate } from '@heximal/templates';
import { consume } from '@lit/context';
import { computedContext } from '@citolab/qti-components/qti-base';

import { stampContextOf } from './stamp-context.js';
import { dispatchStampEvent } from './stamp-events.js';

import type { PropertyValues } from 'lit';
import type { ComputedContext } from '@citolab/qti-components/qti-base';
import type { TemplateFunction } from '@heximal/templates';
import type { StampContext } from './stamp-context.js';

/**
 * The stamp plugin: renders its `<template>` child with a flat view of the test part the candidate
 * is in (`StampContext`), again on every change, so a player can show progress or numbered
 * navigation without writing a component. A template reads `view`, `test.title`, `test.plugins`
 * (plugin state), `activeTestpart.submitted` (the part was handed in, Q-64), `activeTestpart.items` (every item of the part, in the order the candidate takes
 * them), `activeTestpart.sections` (every section once, flat, with its own items) and `activeItem`; each item is its `computedContext` entry without `variables`, so `index`,
 * `active`, `instance` and the host's own fields under `data` are there.
 * @customElement test-stamp
 * @fires qc-stamp-context-updated - After every update of the view; `detail` is the `StampContext`.
 * @fires qti-stamp-context-updated - Deprecated alias of `qc-stamp-context-updated`, sent next to it until the next major.
 *
 * @public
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
  private stampContext: StampContext = {
    view: 'candidate',
    test: { identifier: '', title: '', plugins: {} },
    activeTestpart: {
      identifier: '',
      navigationMode: 'nonlinear',
      submissionMode: 'individual',
      submitted: false,
      active: false,
      items: [],
      sections: []
    },
    activeSection: { items: [] },
    activeItem: {}
  };

  #template: TemplateFunction | null = null;

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const templateElement = this.querySelector<HTMLTemplateElement>('template');
    if (!templateElement) {
      this.#template = null;
      return;
    }
    this.#template = prepareTemplate(templateElement);
  }

  protected override willUpdate(_changedProperties: PropertyValues): void {
    const stampContext = stampContextOf(this.computedContext);
    // Before a test part is active there is nothing new to show: the stamp keeps what it showed.
    if (!stampContext) return;
    this.stampContext = stampContext;
    dispatchStampEvent(this, 'qc-stamp-context-updated', stampContext);
  }

  override render() {
    // if (!this.stampContext) return nothing;
    return html` ${this.debug ? html`<small><pre>${JSON.stringify(this.stampContext, null, 2)}</pre></small>` : nothing}
    ${this.#template ? this.#template(this.stampContext) : nothing}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-stamp': TestStamp;
  }
  interface HTMLElementEventMap {
    'qc-stamp-context-updated': CustomEvent<StampContext>;
    /** @deprecated Use `qc-stamp-context-updated`; removed in the next major. */
    'qti-stamp-context-updated': CustomEvent<StampContext>;
  }
}
