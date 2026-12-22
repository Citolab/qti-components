import { html } from 'lit';

import { Interaction } from '@qti-components/base';
import {
  DragDropSlottedMixin,
  DragDropSlottedSortableMixin
} from '@qti-components/interactions-core/mixins/drag-drop-observables';

import styles from './qti-gap-match-interaction.styles.js';

import type { CSSResultGroup } from 'lit';
/**
 * A block interaction that contains a number of gaps that the candidate can fill from an
 * associated set of choices.
 *
 * QTI: [3.2.5 Gap Match Interaction](https://www.imsglobal.org/spec/qti/v3p0/impl#h.7sroqk3xl8e1)
 *
 * @customElement qti-gap-match-interaction
 *
 * @attr {string} response-identifier - Required. Identifier of the bound response variable.
 * @attr {number} [max-associations=1] - Maximum gaps that may be filled across the whole
 *   interaction; `0` means unlimited.
 * @attr {number} [min-associations=0] - Minimum filled gaps for a valid response; at 0 an empty one is valid.
 * @attr {boolean} [shuffle=false] - Requests shuffling of the `qti-gap-text` sources. Applied
 *   by the transform pipeline (`qti-transformers`), not by this element.
 * @attr {'qti-choices-top'|'qti-choices-bottom'|'qti-choices-left'|'qti-choices-right'} class -
 *   QTI shared presentation vocabulary positioning the gap-choices container.
 * @attr {boolean} [auto-size-dropzones=true] - Extension, not QTI. Sizes every gap to the
 *   widest chip so placement does not reflow the prose. On by default: a gap is a slot, and a slot
 *   that is already the size of the chip it will hold does not resize when one lands in it.
 * @attr {boolean} [disable-animations=false] - Extension, not QTI. Disables the FLIP move
 *   animation.
 *
 * @slot prompt - The prompt shown above the interaction.
 * @slot drags - The draggable choice sources.
 * @slot - Default slot for the drop targets (gaps).
 *
 * @csspart bank - The slot holding the unplaced chips (was `drags`).
 * @csspart drops - Wrapper around the drop targets slot. The targets themselves are `qti-gap`
 *   elements in the light DOM; they carry their own states (`drop`, `filled`, `full`, …).
 * @csspart message - Live validation message region (role="alert").
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 * @cssstate drag-active - A drag is in progress (was `dragzone-active`, `dragzone-enabled`).
 *
 * @public
 */
export class QtiGapMatchInteraction extends DragDropSlottedSortableMixin(
  DragDropSlottedMixin(Interaction, 'qti-gap-text', 'qti-gap', `slot[part~='bank']`),
  '[data-draggable="true"]'
) {
  static override styles: CSSResultGroup = styles;

  /** QTI's default (information model §5.57). */
  public override maxAssociations = 1;

  override render() {
    return html`<slot name="prompt"> </slot>
      <slot part="bank" name="drags"></slot>
      <slot part="drops"></slot>
      <div role="alert" part="message" id="validation-message"></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-gap-match-interaction': QtiGapMatchInteraction;
  }
}
