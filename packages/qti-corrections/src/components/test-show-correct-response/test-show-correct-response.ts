import { css, html, LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { computedContext } from '@qti-components/base';
import { activeItem as activeItemOf } from '@qti-components/test/plugin-api';

import * as styles from '../styles';

import type { ComputedContext } from '@qti-components/base';

/**
 * A button that shows and hides the correct response of the active item. Put it inside
 * `<test-navigation>`: it reads the active item from there, and it is disabled when that item
 * declares no correct response or mapping. It switches back to "show" when the candidate moves on.
 *
 * Needs the corrections build (`@citolab/qti-components/corrections`), whose `<test-navigation>`
 * passes the request to the active item's `showCorrectResponse(show)`.
 *
 * The box paints from the `--button-*` slots: `--button-background-color`, `--button-color`,
 * `--button-border-color` (a ring inside the box, so the layout does not move), `--button-border-radius`
 * and `--button-size`. While the correct response is shown it paints `--button-selected-background-color`
 * and `--button-selected-color` instead, so a page styles the on state through the same slots as the
 * other test controls and needs no selector on the control.
 *
 * @customElement test-show-correct-response
 * @fires test-show-correct-response - `detail` is `true` to show the correct response, `false` to hide it.
 * @csspart button - the box the label is in.
 * @cssprop --button-background-color - The box while the correct response is hidden.
 * @cssprop --button-color - The label's colour.
 * @cssprop --button-border-color - A ring inside the box (transparent by default).
 * @cssprop --button-border-radius - The corner radius of the box.
 * @cssprop --button-size - The minimum height of the box.
 * @cssprop --button-selected-background-color - The box while the correct response is shown.
 * @cssprop --button-selected-color - The label's colour while the correct response is shown.
 *
 * @public
 */
export class TestShowCorrectResponse extends LitElement {
  /** @internal */
  @consume({ context: computedContext, subscribe: true })
  public computedContext?: ComputedContext;

  static override styles = css`
    :host {
      ${styles.hostBox};
    }
    div {
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      min-block-size: var(--button-size, auto);
      padding: 0.5rem 1rem;
      border-radius: var(--button-border-radius, 0.25rem);
      background-color: var(--button-background-color, lightgray);
      color: var(--button-color, inherit);
      box-shadow: inset 0 0 0 1px var(--button-border-color, transparent);
      cursor: pointer;
      user-select: none;
    }
    :host([shown]) div {
      background-color: var(--button-selected-background-color, Highlight);
      color: var(--button-selected-color, HighlightText);
    }
    :host(:focus-visible) {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }
    :host([disabled]) {
      ${styles.dis};
    }
  `;

  #internals: ElementInternals;

  constructor() {
    super();
    this.#internals = this.attachInternals();
    /** @internal The analyzer reads this as a public `role` field; it is not one. */
    this.#internals.role = 'button';
    this.addEventListener('click', () => this.#toggleState());
    this.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      this.#toggleState();
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
  }

  @property({ type: Boolean, reflect: true }) shown = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String, attribute: 'show-correct-text' }) showCorrectText = 'Show correct response';
  @property({ type: String, attribute: 'hide-correct-text' }) hideCorrectText = 'Hide correct response';
  @property({ type: String, attribute: 'no-correct-response-text' }) noCorrectResponseText =
    'No correct response specified';

  #previousActiveItem?: string; // The identifier of the item the control last showed

  override willUpdate(_changedProperties: Map<string | number | symbol, unknown>) {
    const activeItem = activeItemOf(this.computedContext);

    // Another item on screen: back to "show". By instance, because the context is rebuilt (new
    // objects) on every change, also on the one this control's own toggle causes.
    if (this.#previousActiveItem !== activeItem?.instance) {
      this.shown = false;
      this.#previousActiveItem = activeItem?.instance;
    }

    if (activeItem) {
      const containsCorrectResponse = !!activeItem?.variables?.some(v => (v as any)['correctResponse']);
      const containsMapping = !!activeItem?.variables?.some(v => {
        return (v as any)['mapping']?.mapEntries?.length > 0 || (v as any)['areaMapping']?.areaMapEntries?.length > 0;
      });
      this.disabled = !containsCorrectResponse && !containsMapping;
    } else {
      this.disabled = true;
    }
    this.#internals.ariaDisabled = String(this.disabled);
    this.#internals.ariaPressed = String(this.shown);
  }
  #toggleState() {
    if (this.disabled) return;
    this.shown = !this.shown;

    this.dispatchEvent(
      new CustomEvent('test-show-correct-response', {
        detail: this.shown,
        bubbles: true
      })
    );
  }

  #getDisplayedText(): string {
    return this.disabled ? this.noCorrectResponseText : this.shown ? this.hideCorrectText : this.showCorrectText;
  }

  override render() {
    // The look is on this inner element (see `styles`), where a page's CSS reset does not reach.
    return html`<div part="button">${this.#getDisplayedText()}</div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-show-correct-response': TestShowCorrectResponse;
  }
}
