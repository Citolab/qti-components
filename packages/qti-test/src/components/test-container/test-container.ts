import { ContextConsumer, consume } from '@lit/context';
import { LitElement, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { until } from 'lit/directives/until.js';

import { qtiContext } from '@qti-components/base';
import { watch } from '@qti-components/utilities';
import { qtiTransformTest } from '@qti-components/transformers';
import itemCss from '@qti-components/theme/item-css';

import { testHostContext } from '../../internal/test-host.context';

import type { PropertyValues } from 'lit';
import type { QtiContext } from '@qti-components/base';
import type { TestHost } from '../../internal/test-host.context';

/**
 * `<test-container>` is where a `qti-test` shows its test: it loads the test from the `src` of the
 * `qti-test` it is in, and renders the `qti-assessment-test` inside its shadow root.
 *
 * ```html
 * <qti-test src="./path/to/assessmenttest.xml">
 *   <test-container></test-container>
 * </qti-test>
 * ```
 */

/** @public */
export class TestContainer extends LitElement {
  /** Scoped registry used by the test shadow root. Must be set before connection. */
  @property({ attribute: false })
  customElementRegistry: CustomElementRegistry | null = null;

  /**
   * @deprecated Set `src` on `qti-test`. The URL of the test to load, used only while the
   * `qti-test` has no `src`. Warns once per element. Removed in 11.
   */
  @property({ type: String, attribute: 'test-url' })
  testURL: string | null = null;

  /**
   * A parsed HTML document
   *
   * @internal
   */
  @state()
  testDoc: DocumentFragment | null = null;

  /**
   * The raw XML string
   *
   * @internal
   */
  @state()
  testXML: string | null = null;

  /**
   * The `qti-test` this container is in: its `src`, and the host's `postLoadTestTransformCallback`.
   * The test re-sends itself when `src` changes, so this updates although the value is the same.
   */
  protected testHost?: TestHost;

  constructor() {
    super();
    new ContextConsumer(this, {
      context: testHostContext,
      subscribe: true,
      callback: host => {
        this.testHost = host;
        this.requestUpdate();
      }
    });
  }

  @state()
  @consume({ context: qtiContext, subscribe: true })
  protected qtiContext: QtiContext = {
    QTI_CONTEXT: { testIdentifier: '', candidateIdentifier: '', environmentIdentifier: 'default' }
  };

  /** Template content if provided */
  #templateContent: unknown = null;
  /** The URL last loaded, so a re-sent test host or an unchanged alias does not load it again. */
  #loadedURL: string | null = null;
  #warnedTestURL = false;
  #resolvedCustomElementRegistry: CustomElementRegistry | null = null;

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const registry = this.customElementRegistry;

    this.#resolvedCustomElementRegistry = registry;

    return (
      this.shadowRoot ??
      this.attachShadow({
        ...(this.constructor as typeof TestContainer).shadowRootOptions,
        ...(registry ? { customElementRegistry: registry } : {})
      })
    );
  }

  /** Callback function to transform the test after loading */
  // @property({ type: Function }) postLoadTestTransformCallback: PostLoadTestTransformCallback | null = null;

  /** The URL to load: the test's `src`, else the deprecated `test-url`. */
  get #url(): string | null {
    return this.testHost?.src || this.testURL || null;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('testURL') && this.testURL && !this.#warnedTestURL) {
      this.#warnedTestURL = true;
      console.warn(
        '[qti-components] `test-url` / `testURL` on `<test-container>` is deprecated and will be removed in 11. ' +
          'Set `src` on `<qti-test>` instead.'
      );
    }
    const url = this.#url;
    if (url && url !== this.#loadedURL) {
      this.#loadedURL = url;
      this.#load(url);
    }
  }

  /**
   * The seed to select and shuffle with: a saved state's (waiting for a promised one), else the
   * host's. Undefined lets the transformer fall back to one from the test's URL.
   */
  async #seed(): Promise<string | undefined> {
    return (await this.testHost?.settledStateSeed?.()) ?? this.qtiContext?.QTI_CONTEXT?.seed ?? undefined;
  }

  async #load(url: string) {
    try {
      // The test is fetched while a promised state settles; only the selection waits for the seed.
      const [loaded, seed] = await Promise.all([qtiTransformTest().load(url), this.#seed()]);
      let api = loaded.applySelection(seed).shuffleOrdering(seed);
      // Apply external transformation if provided
      const qtiTest = this.testHost;
      if (qtiTest?.postLoadTestTransformCallback) {
        // Create a temporary document to get the test element reference
        const tempDoc = api.htmlDoc(this.#resolvedCustomElementRegistry ?? undefined);
        const testElement = tempDoc.querySelector('qti-assessment-test') as any;

        if (testElement) {
          // Apply the callback with the test element
          api = await qtiTest.postLoadTestTransformCallback(api, testElement);
        }
      }

      // A newer URL was asked for while this one loaded: drop this one.
      if (url !== this.#loadedURL) return;
      // The transformer's own fallback, so the state names the seed that was used.
      this.#setTestDoc(api.htmlDoc(this.#resolvedCustomElementRegistry ?? undefined), seed?.trim() || url);
    } catch (error) {
      console.error('Error loading or parsing XML:', error);
    }
  }

  /**
   * Assign a new test document and announce it.
   *
   * The announcement has to happen here rather than on
   * `qc-test-loaded`, because by then the new document's
   * children have already connected and registered themselves — a host that
   * resets its context on that event throws those registrations away. Lit's
   * re-render is async, so a handler running now still gets in before any child
   * of the new `qti-assessment-test` connects.
   */
  #setTestDoc(testDoc: DocumentFragment, seed: string): void {
    this.testHost?.takeAdaptivePools(testDoc);
    this.testDoc = testDoc;
    this.dispatchEvent(
      new CustomEvent('qti-testdoc-loaded', {
        bubbles: true,
        composed: true,
        detail: { seed }
      })
    );
  }

  @watch('testXML', { waitUntilFirstUpdate: true })
  protected async handleTestXMLChange() {
    const xml = this.testXML;
    if (!xml) return;
    try {
      const seed = await this.#seed();
      if (xml !== this.testXML) return;
      this.#setTestDoc(
        qtiTransformTest()
          .parse(xml)
          .applySelection(seed)
          .shuffleOrdering(seed)
          .htmlDoc(this.#resolvedCustomElementRegistry ?? undefined),
        // The transformer's fallback for a parsed test, which has no URL.
        seed?.trim() || 'default-test-seed'
      );
    } catch (error) {
      console.error('Error parsing XML:', error);
    }
  }

  override async connectedCallback(): Promise<void> {
    super.connectedCallback();
    this.#initializeTemplateContent();
    this.#applyStyles();
    if (this.testXML) {
      this.handleTestXMLChange();
    }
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
      ${until(this.testDoc, html`<span>Loading...</span>`)}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-container': TestContainer;
  }
}
