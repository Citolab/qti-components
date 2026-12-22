import { ContextConsumer, consume } from '@lit/context';
import { LitElement, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { until } from 'lit/directives/until.js';

import { qtiContext } from '@qti-components/base';
import { dispatchTransform } from '@qti-components/elements/public-events';
import { qtiTransformItem } from '@qti-components/transformers';
import itemCss from '@qti-components/theme/item-css';

import { itemHostContext } from '../../internal/item-host.context';
import { dispatchQtiItemEvent } from '../../public-events';

import type { PropertyValues } from 'lit';
import type { QtiContext } from '@qti-components/base';
import type { ItemTransformDetail } from '@qti-components/elements/public-events';
import type { transformItemApi } from '@qti-components/transformers';
import type { ItemHost } from '../../internal/item-host.context';

/**
 * `<item-container>` is where a `qti-item` shows its item: it loads the item from the `src` (or
 * `xml`) of the `qti-item` around it and renders it in its shadow root, styled by the item theme.
 * Put a `<template>` inside for styles of your own, as in `test-container`.
 *
 * ```html
 * <qti-item src="./path/to/item.xml">
 *   <item-container class="m-4 bg-white"></item-container>
 * </qti-item>
 * ```
 *
 * @customElement item-container
 */

/** @public */
export class ItemContainer extends LitElement {
  /** Scoped registry used by the item shadow root. Must be set before connection. */
  @property({ attribute: false })
  customElementRegistry: CustomElementRegistry | null = null;

  /**
   * A parsed HTML document
   *
   * @internal
   */
  @state()
  itemDoc: DocumentFragment | null = null;

  /** The `qti-item` this container is in. It re-sends itself when `src` or `xml` changes. */
  #host?: ItemHost;

  @state()
  @consume({ context: qtiContext, subscribe: true })
  protected qtiContext: QtiContext = {
    QTI_CONTEXT: { testIdentifier: '', candidateIdentifier: '', environmentIdentifier: 'default' }
  };

  /** Template content if provided */
  #templateContent: unknown = null;
  #resolvedCustomElementRegistry: CustomElementRegistry | null = null;
  /** What was loaded last, so a re-sent host does not load it again and a slow load can be dropped. */
  #loaded: string | null = null;

  constructor() {
    super();
    new ContextConsumer(this, {
      context: itemHostContext,
      subscribe: true,
      callback: host => {
        this.#host = host;
        this.requestUpdate();
      }
    });
  }

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const registry = this.customElementRegistry;

    this.#resolvedCustomElementRegistry = registry;

    return (
      this.shadowRoot ??
      this.attachShadow({
        ...(this.constructor as typeof ItemContainer).shadowRootOptions,
        ...(registry ? { customElementRegistry: registry } : {})
      })
    );
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const xml = this.#host?.xml || null;
    const src = xml ? null : this.#host?.src || null;
    const key = xml !== null ? `xml:${xml}` : src !== null ? `src:${src}` : null;
    if (key === null || key === this.#loaded) return;
    this.#loaded = key;
    void this.#load(key, src, xml);
  }

  /** Loads or parses the item, shuffles it, lets the host transform it, then renders it. */
  async #load(key: string, src: string | null, xml: string | null): Promise<void> {
    const host = this.#host;
    try {
      const api: transformItemApi = xml !== null ? qtiTransformItem().parse(xml) : await qtiTransformItem().load(src!);
      // The seed of a restored state wins, then the host's; else the transformer's own fallback.
      const seed = host?.stateSeed ?? this.qtiContext?.QTI_CONTEXT?.seed ?? undefined;
      api.shuffleInteractions(seed);
      await dispatchTransform<ItemTransformDetail>('qc-item-transform', { transformer: api }, detail =>
        dispatchQtiItemEvent(host ?? this, 'qc-item-transform', detail)
      );
      // A newer item was asked for while this one loaded: drop this one.
      if (key !== this.#loaded) return;
      // The seed the choices were shuffled with, so the item's state names it (`data-qc-seed`).
      const used = seed?.trim() || src || 'default-item-seed';
      api.xmlDoc().querySelector('qti-assessment-item')?.setAttribute('data-qc-seed', used);
      this.itemDoc = api.htmlDoc(this.#resolvedCustomElementRegistry ?? undefined);
    } catch (error) {
      if (key !== this.#loaded) return;
      console.error('[item-container] The item could not be loaded:', error);
      dispatchQtiItemEvent(host ?? this, 'qc-item-load-failed', {
        src,
        message: error instanceof Error ? error.message : String(error)
      });
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#initializeTemplateContent();
    this.#applyStyles();
  }

  #initializeTemplateContent() {
    const template = this.querySelector('template') as HTMLTemplateElement;
    this.#templateContent = template ? template.content : html``;
  }

  #applyStyles() {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(itemCss);
    this.shadowRoot.adoptedStyleSheets = [sheet];
  }

  override render() {
    return html`
      ${this.#templateContent}
      <slot></slot>
      ${until(this.itemDoc, html`<span>Loading...</span>`)}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'item-container': ItemContainer;
  }
}
