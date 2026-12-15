import { html } from 'lit';

import { Interaction } from '@qti-components/base';

import styles from './qti-media-interaction.styles';

import type { CSSResultGroup } from 'lit';
/**
 * Gives more control over the way the candidate interacts with a time-based media object, and
 * reports the number of times the media object was experienced in the value of the associated
 * response variable.
 *
 * QTI: [3.2.15 Media](https://www.imsglobal.org/spec/qti/v3p0/impl#h.u9utgghwf8ck)
 *
 * @attr {boolean} autostart - Not implemented. QTI: start the media as soon as the attempt starts,
 *   instead of under the candidate's control.
 * @attr {boolean} [loop=false] - Not implemented. QTI: once started, play continuously (up to
 *   `max-plays`).
 * @attr {number} [min-plays=0] - Not implemented. QTI: the fewest plays for a valid response; every
 *   response counts as valid here.
 * @attr {number} [max-plays=0] - Not implemented. QTI: the most plays allowed; `0` is no limit.
 * @attr {string} coords - Not implemented. QTI: the size and place of the media, as
 *   `left-x, top-y, right-x, bottom-y`.
 *
 * @slot prompt - The prompt shown above the media element.
 * @slot - Default slot for the embedded media element.
 *
 * No parts: the media element is slotted light DOM and is styled directly.
 *
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 *
 * @public
 */
export class QtiMediaInteraction extends Interaction {
  static override styles: CSSResultGroup = styles;

  #value: number = null;

  override reset() {
    this.#value = null;
  }
  validate(): boolean {
    return true;
  }

  get response(): string | null {
    return this.#value ? this.#value.toString() : null;
  }

  set response(val: string | null) {
    if (val) {
      const isNumber = !isNaN(parseInt(val?.toString()));
      if (isNumber) {
        this.#value = parseInt(val.toString());
      } else {
        throw new Error(`Value must be a number ${val}`);
      }
    }
  }

  static override get properties() {
    return {
      ...Interaction.properties,
      ...{
        step: {
          type: Number,
          attribute: 'step',
          default: 10
        }
      }
    };
  }

  override render() {
    return html` <slot name="prompt"></slot>
      <slot></slot>`;
  }

  constructor() {
    super();
  }

  override connectedCallback() {
    super.connectedCallback();
    // get audio, video of object tag.
    const mediaObject = this.querySelector('audio') || this.querySelector('video') || this.querySelector('object');
    if (mediaObject) {
      // listen to ended event
      mediaObject.addEventListener('ended', () => {
        // set value to 0
        // check if this.value is a number
        this.#value++;
        this.saveResponse(this.value);
      });
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-media-interaction': QtiMediaInteraction;
  }
}
