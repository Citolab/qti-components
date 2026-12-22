import { css, html } from 'lit';
import { state } from 'lit/decorators.js';

import { QtiFeedback } from '@qti-components/base';

import { dispatchFeedback } from '../../internal/feedback-events';

/**
 * Modal feedback: shown or hidden by the outcome it is bound to.
 *
 * It opens as a dialog right after response processing. When it still applies later, because the
 * candidate comes back to the item or a saved state is restored, it shows inline below the item's
 * body, without a dialog to close. The next attempt opens the dialog again.
 *
 * @slot - The feedback content.
 *
 * @csspart feedback - The feedback box: the dialog, or the box inline in the item.
 *
 * @attr {string} title - Not shown: QTI lets a delivery system show it, for example as the dialog's
 *   title, but does not require it.
 *
 * @public
 */
export class QtiModalFeedback extends QtiFeedback {
  static override styles = css`
    .cito-dialog {
      background: var(--qti-bg);
      border: var(--qti-border-thickness) var(--qti-border-style) var(--qti-border-color);
      border-radius: var(--qti-border-radius);
      padding: var(--qti-padding-box);
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 1000;
      width: auto;
      max-width: 90%;
    }

    div[part='feedback'] {
      padding: var(--qti-padding-box);
      margin-top: var(--qti-gap);
    }

    .button {
      border-radius: var(--qti-border-radius);
      padding: var(--qti-padding-box);
      background-color: var(--qti-bg-active);
      border: var(--qti-border-active);
      cursor: pointer;
      position: relative;
      display: inline-block;
    }

    /* Inlined from --qti-disabled-bg / --qti-disabled-color, which this button was the only reader
       of anywhere in the repo. They were named as a global disabled vocabulary but no interaction
       ever used them: the theme's disabled treatment is cursor only (see the note in qti-mixins.css). */
    .button:disabled {
      background-color: transparent;
      color: var(--qti-fg);
      cursor: not-allowed;
    }

    .button:focus {
      outline: var(--qti-focus-border-width) solid var(--qti-focus-color);
    }
  `;

  /**
   * Response processing ran while the item was on screen, so feedback is a reply to what the candidate
   * just did (QTI info model §5.93: "directly following response processing"). Without it the outcome
   * was restored, and the feedback shows inline (implementation guide §3.7.3 leaves the display to us).
   */
  @state() private responseProcessed = false;

  /** The item this feedback belongs to; none for a `qti-test-feedback`. */
  #item: Element | null = null;

  #onResponseProcessed = (e: Event) => {
    // `qti-item-context-updated` also comes for plain updates; `qc-item-attempt-ended` only for an attempt.
    if (e.type === 'qc-item-attempt-ended' || (e as CustomEvent).detail?.responseProcessed) {
      this.responseProcessed = true;
    }
  };

  override render() {
    if (this.showStatus === 'on' && !this.responseProcessed) return html`<div part="feedback"><slot></slot></div>`;
    return html`
      <dialog class="cito-dialog" part="feedback" ?open="${this.showStatus === 'on'}">
        <slot></slot>
        <div style="margin-top: var(--qti-gap); text-align: center;">
          <button class="button close-button" @click="${this.closeFeedback}">Close</button>
        </div>
      </dialog>
    `;
  }

  openFeedback() {
    const dialog = this.shadowRoot?.querySelector('dialog') as HTMLDialogElement | null;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  closeFeedback() {
    const dialog = this.shadowRoot?.querySelector('dialog') as HTMLDialogElement | null;
    if (dialog && dialog.open) {
      dialog.close();
      const wasShowing = this.showStatus === 'on';
      this.showStatus = 'off';
      if (wasShowing) this.feedbackHidden();
    }
  }

  /** `qc-item-feedback-show`: a listener that calls `preventDefault()` keeps this hidden and shows it itself. */
  protected override feedbackShowing(): boolean {
    return dispatchFeedback(this, 'qc-item-feedback-show', 'modal', this.identifier);
  }

  protected override feedbackHidden(): void {
    dispatchFeedback(this, 'qc-item-feedback-hidden', 'modal', this.identifier);
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this.#item = this.closest('qti-assessment-item');
    // The item processed its responses itself; an attempt submitted with its test part only reports its end.
    this.#item?.addEventListener('qti-item-context-updated', this.#onResponseProcessed);
    this.#item?.addEventListener('qc-item-attempt-ended', this.#onResponseProcessed);
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#item?.removeEventListener('qti-item-context-updated', this.#onResponseProcessed);
    this.#item?.removeEventListener('qc-item-attempt-ended', this.#onResponseProcessed);
    this.#item = null;
    // Back on screen it is a look back, not a reply.
    this.responseProcessed = false;
  }

  protected override updated(changedProperties: Map<string | number | symbol, unknown>): void {
    if (!changedProperties.has('showStatus') && !changedProperties.has('responseProcessed')) return;
    if (this.showStatus !== 'on') this.closeFeedback();
    else if (this.responseProcessed) this.openFeedback();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-modal-feedback': QtiModalFeedback;
  }
}
