import { css, html, LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { computedItemContext } from '@qti-components/base/internal';

import { dispatchCorrectionEvent } from '../../public-events';
import * as styles from '../styles';

import type { ComputedItemContext } from '@qti-components/base';

/** @public */
export class ItemShowCandidateCorrection extends LitElement {
  /** @internal */
  @consume({ context: computedItemContext, subscribe: true })
  public computedContext?: ComputedItemContext;

  static override styles = css`
    :host {
      ${styles.hostBox};
    }
    div {
      ${styles.btn};
    }
    :host([disabled]) {
      ${styles.dis};
    }
  `;

  @property({ type: Boolean, reflect: true }) shown = false;
  @property({ type: Boolean, reflect: true }) disabled = false; // Reflects to `disabled` attribute
  @property({ type: String, attribute: 'show-candidate-correction-text' }) showCandidateCorrectionText =
    'Show candidate correction';
  @property({ type: String, attribute: 'hide-candidate-correction-text' }) hideCandidateCorrectionText =
    'Hide candidate correction';
  @property({ type: String, attribute: 'no-correct-response-text' }) noCorrectResponseText =
    'No correct response specified';

  #hasCorrectResponse = false; // correct response is removed on certain point
  #previousActiveItem = ''; // Store previous active item reference

  constructor() {
    super();
  }

  override updated() {
    if (!this.#hasCorrectResponse || this.#previousActiveItem !== this.computedContext?.identifier) {
      this.#previousActiveItem = this.computedContext?.identifier;
      const containsCorrectResponse = !!this.computedContext?.variables.some(v => (v as any)['correctResponse']);
      const containsMapping = !!this.computedContext?.variables.some(v => {
        return (v as any)['mapping']?.mapEntries?.length > 0 || (v as any)['areaMapping']?.areaMapEntries?.length > 0;
      });
      this.#hasCorrectResponse = containsCorrectResponse || containsMapping;
    }
    this.disabled = !this.#hasCorrectResponse;
  }

  #toggleState() {
    if (this.disabled) return; // Prevent toggle if disabled

    dispatchCorrectionEvent(this, 'qc-item-show-candidate-correction', { show: !this.shown });
  }

  #getDisplayedText(): string {
    return this.disabled
      ? this.noCorrectResponseText
      : this.shown
        ? this.hideCandidateCorrectionText
        : this.showCandidateCorrectionText;
  }

  override render() {
    return html` <div @click="${this.#toggleState}">${this.#getDisplayedText()}</div> `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'item-show-candidate-correction': ItemShowCandidateCorrection;
  }
}
