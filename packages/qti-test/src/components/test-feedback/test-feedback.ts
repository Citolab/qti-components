import { ContextConsumer, consume } from '@lit/context';
import { LitElement, css, html } from 'lit';
import { property, state } from 'lit/decorators.js';

import { testContext } from '@qti-components/base';

import { testHostContext } from '../../internal/test-host.context';

import type { TestContext } from '@qti-components/base';
import type { TestHost } from '../../internal/test-host.context';
import type { QtiTestFeedback } from '../qti-test-feedback/qti-test-feedback';

/**
 * Shows the test's feedback (`qti-test-feedback`) that applies, where the host places it. QTI leaves
 * where and how test feedback is shown to the delivery system; it decides when (QTI 3 impl. guide
 * §4.6.2):
 *
 * - `access="atEnd"` (the default): once the test is submitted (`qc-test-submitted`), the
 *   `atEnd` feedback whose outcome matches, and again when the test's outcomes change after that.
 * - `access="during"`: the `during` feedback whose outcome matches, after each run of the test's
 *   outcome processing.
 *
 * The feedback's content (its `qti-content-body`) is copied into this element, so the page's own
 * CSS styles it, and a `qti-printed-variable` in it prints the test's outcome. Whatever the host put
 * inside the element is replaced. The element is hidden while no feedback applies. Feedback on a
 * test part (its `atEnd` at the end of that part) is not separate yet: every feedback counts for the
 * whole test (roadmap 1 T7).
 *
 * @customElement test-feedback
 * @cssstate shown - Feedback applies and is shown; without it the element is hidden.
 * @public
 */
export class TestFeedback extends LitElement {
  static override styles = css`
    :host {
      display: block;
    }
    :host(:not(:state(shown))) {
      display: none;
    }
  `;

  /** Which feedback it shows: `atEnd` once the test is submitted, `during` while the test runs. */
  @property({ type: String, reflect: true }) access: 'atEnd' | 'during' = 'atEnd';

  /** The test's outcomes: a change runs the check again. @internal */
  @consume({ context: testContext, subscribe: true })
  @state()
  protected testContext?: Readonly<TestContext>;

  #host?: TestHost;
  #src: string | null = null;
  #submitted = false;
  /** The feedback shown now, as `outcome=identifier` pairs, so an unchanged list is not copied again. */
  #shown = '';
  #internals: ElementInternals;

  constructor() {
    super();
    this.#internals = this.attachInternals();
    new ContextConsumer(this, {
      context: testHostContext,
      subscribe: true,
      callback: host => this.#attach(host)
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#host?.removeEventListener('qc-test-submitted', this.#onSubmitted);
    this.#host = undefined;
  }

  /** The test this element is in; a new test (another `src`) is not submitted yet. */
  #attach(host: TestHost): void {
    if (host !== this.#host) {
      this.#host?.removeEventListener('qc-test-submitted', this.#onSubmitted);
      host.addEventListener('qc-test-submitted', this.#onSubmitted);
      this.#host = host;
    }
    if (host.src !== this.#src) {
      this.#src = host.src;
      this.#submitted = false;
    }
    this.requestUpdate();
  }

  #onSubmitted = (): void => {
    this.#submitted = true;
    this.requestUpdate();
  };

  override render() {
    return html`<slot></slot>`;
  }

  protected override updated(): void {
    this.#show(this.#applying());
  }

  #applying(): QtiTestFeedback[] {
    if (!this.#host) return [];
    if (this.access === 'during') return this.#host.getTestFeedback('during');
    return this.#submitted ? this.#host.getTestFeedback('atEnd') : [];
  }

  #show(feedback: readonly QtiTestFeedback[]): void {
    const shown = feedback
      .map(fb => `${fb.getAttribute('outcome-identifier')}=${fb.getAttribute('identifier')}`)
      .join(' ');
    if (shown === this.#shown) return;
    this.#shown = shown;
    // The content only: a copied qti-test-feedback would be a second feedback the test finds.
    const content = feedback.flatMap(fb =>
      Array.from(fb.querySelectorAll(':scope > qti-content-body')).flatMap(body =>
        Array.from(body.childNodes, node => document.importNode(node, true))
      )
    );
    this.replaceChildren(...content);
    if (content.length) this.#internals.states.add('shown');
    else this.#internals.states.delete('shown');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-feedback': TestFeedback;
  }
}
