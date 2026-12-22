import { html } from 'lit';

import { Interaction } from '@qti-components/base';

import styles from './qti-upload-interaction.styles';

import type { CSSResultGroup } from 'lit';
/**
 * Allows the candidate to upload a pre-prepared file representing their response.
 *
 * QTI: [3.2.19 Upload](https://www.imsglobal.org/spec/qti/v3p0/impl#h.qtnex0r52anx)
 *
 * @attr {string} type - Not implemented. QTI: the MIME types the file is expected to have,
 *   space-separated; any file is accepted here.
 *
 * @slot prompt - The prompt shown above the file input.
 *
 * @csspart input - The file input element.
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 *
 * @public
 */
export class QtiUploadInteraction extends Interaction {
  static override styles: CSSResultGroup = styles;

  #file: File | null = null;
  #base64: string | null = null;

  override reset() {
    this.resetValidityReport();
    this.#file = null;
    this.#base64 = null;
    this._internals.setFormValue(null);
    this.saveResponse(null);
  }

  /** QTI gives upload no constraint: whether it may stay empty is the session control's `allow-skipping`. */
  validate(): boolean {
    return true;
  }

  get response(): string | null {
    return this.#base64; // Return the Base64 string
  }

  set response(base64: string | null) {
    if (typeof base64 === 'string') {
      this.#base64 = base64;
      // The form carries the file as the response holds it: a base64 data URL.
      this._internals.setFormValue(base64);
      this.saveResponse(base64); // Save Base64 string as the response
    } else if (base64 === null) {
      this.reset();
    } else {
      throw new Error('Value must be a Base64-encoded string or null');
    }
  }

  static override get properties() {
    return {
      ...Interaction.properties
    };
  }

  override render() {
    return html`
      <div>
        <slot name="prompt"></slot>
        <input
          type="file"
          part="input"
          @change="${this.#onFileChange}"
          ?disabled="${this.disabled}"
          ?readonly="${this.readonly}"
        />
      </div>
    `;
  }

  async #onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.#file = input.files[0];
      this.#base64 = await this.#convertToBase64(this.#file);
      this._internals.setFormValue(this.#base64);
      this.saveResponse(this.#base64); // Save the Base64 string
      this.dispatchEvent(
        new CustomEvent('qti-interaction-response', {
          detail: { response: this.#base64 }
        })
      );
    }
  }

  #convertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file); // Converts to Base64
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-upload-interaction': QtiUploadInteraction;
  }
}
