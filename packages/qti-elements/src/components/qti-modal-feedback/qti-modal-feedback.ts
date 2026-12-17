import { css, html } from 'lit';

import { QtiFeedback } from '@qti-components/base';

import { dispatchFeedback } from '../../internal/feedback-events';

/**
 * Modal feedback: a dialog opened by the outcome it is bound to.
 *
 * @slot - The feedback content.
 *
 * @csspart feedback - The feedback box (the dialog).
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

  override render() {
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
    if (this.showStatus === 'on') {
      this.openFeedback();
    }
  }

  protected override updated(changedProperties: Map<string | number | symbol, unknown>): void {
    if (changedProperties.has('showStatus')) {
      if (this.showStatus === 'on') {
        this.openFeedback();
      } else {
        this.closeFeedback();
      }
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-modal-feedback': QtiModalFeedback;
  }
}
