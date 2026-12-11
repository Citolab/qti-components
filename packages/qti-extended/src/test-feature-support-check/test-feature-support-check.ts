import { css, html, LitElement, nothing } from 'lit';
import { property } from 'lit/decorators.js';

import { browserLabel, checkFeatureSupport, supportStatus } from './feature-support.js';

import type { FeatureResult, SupportStatus } from './feature-support.js';

/**
 * Checks once, when it connects, whether this browser supports what a test needs, and shows a
 * banner where it is placed when it does not. In a browser that supports everything it shows
 * nothing and takes no space.
 *
 * It checks capabilities and behaviour (`CSS.supports()`, API checks, a small probe), never the
 * browser's name. The banner is red (`unsupported`) when a required feature is missing, and orange
 * (`limited`) when only something optional is: the test runs, but not everything works as intended.
 * It names the missing features and the browser with its version, which is for the reader only.
 *
 * Place it above the test, outside `<test-navigation>` or inside it; it needs no test. It paints
 * itself with fixed colours rather than the theme's inputs, because those need some of the very
 * features it checks; restyle it through its parts and the reflected `status`.
 *
 * @customElement test-feature-support-check
 * @slot unsupported - The message when a required feature is missing.
 * @slot limited - The message when only an optional feature is missing.
 * @attr status - Reflected, set by the check: `supported`, `limited` or `unsupported`.
 * @csspart banner - The banner; not rendered while `status` is `supported`.
 * @csspart text - The message. Not `message`: that part is an interaction's validation message, which the theme paints.
 * @csspart details - The disclosure with the browser and the missing features.
 * @csspart browser - The browser and its version (the disclosure's summary).
 * @csspart features - The list of missing features.
 *
 * @public
 */
export class TestFeatureSupportCheck extends LitElement {
  /** The outcome of the check. Reflected; set by the element, not by a host. */
  @property({ reflect: true }) status: SupportStatus = 'supported';

  #results: FeatureResult[] = [];

  /** The features this browser lacks, required ones first. Empty until the element connects. */
  get missing(): readonly FeatureResult[] {
    return this.#results
      .filter(result => !result.supported)
      .sort((a, b) => Number(a.level === 'optional') - Number(b.level === 'optional'));
  }

  /*
   * Plain CSS on purpose: no nesting, no `light-dark()`, no `:state()`, no tier-1 inputs (whose
   * defaults use `light-dark()`). The banner has to paint in the browsers that lack those.
   */
  static override styles = css`
    :host {
      display: block;
    }
    :host([status='supported']) {
      display: none;
    }
    [part='banner'] {
      box-sizing: border-box;
      padding: 0.75rem 1rem;
      border: 1px solid #b42318;
      border-left-width: 4px;
      border-radius: 4px;
      background: #fef3f2;
      color: #55160c;
      font: inherit;
      line-height: 1.4;
    }
    :host([status='limited']) [part='banner'] {
      border-color: #b54708;
      background: #fffaeb;
      color: #4e1d09;
    }
    [part='text'] {
      margin: 0;
    }
    [part='details'] {
      margin-top: 0.5rem;
    }
    [part='browser'] {
      cursor: pointer;
    }
    [part='features'] {
      margin: 0.25rem 0 0;
      padding-left: 1.25rem;
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    this.#results = checkFeatureSupport();
    this.status = supportStatus(this.#results);
  }

  override render() {
    if (this.status === 'supported') return nothing;
    const unsupported = this.status === 'unsupported';
    return html`<div part="banner" role=${unsupported ? 'alert' : 'status'}>
      <p part="text">
        ${unsupported
          ? html`<slot name="unsupported"
              >This browser cannot run this test reliably. Use a newer browser, or update this one.</slot
            >`
          : html`<slot name="limited"
              >This browser does not support everything in this test. Some parts may not work as intended.</slot
            >`}
      </p>
      <details part="details">
        <summary part="browser">${browserLabel()}</summary>
        <ul part="features">
          ${this.missing.map(
            result => html`<li data-feature=${result.id} data-level=${result.level}>${result.label}</li>`
          )}
        </ul>
      </details>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-feature-support-check': TestFeatureSupportCheck;
  }
}
