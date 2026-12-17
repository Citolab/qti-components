import { html } from 'lit';
import { property } from 'lit/decorators.js';

import { Interaction } from '@qti-components/base';
import { ChoicesMixin } from '@qti-components/interactions-core/internal';

import styles from './qti-hottext-interaction.styles';

import type { ChoicesInterface } from '@qti-components/interactions-core';
import type { CSSResultGroup, PropertyValues } from 'lit';
/**
 * Presents a set of choices to the candidate as selectable runs of text embedded within a
 * surrounding context, such as a passage of text.
 *
 * QTI: [3.2.7 Hot Text Interaction](https://www.imsglobal.org/spec/qti/v3p0/impl#h.sbnpx830yzqu)
 *
 * @customElement qti-hottext-interaction
 *
 * @attr {string} response-identifier - Required. Identifier of the bound response variable.
 * @attr {number} [max-choices=1] - Maximum selectable hottexts; `0` means unlimited.
 * @attr {number} [min-choices=0] - Minimum selectable hottexts for a valid response.
 * @attr {'qti-unselected-hidden'} class - QTI shared presentation vocabulary.
 *   `qti-unselected-hidden` leaves the selectable words visually indistinguishable from the
 *   surrounding prose until they are selected.
 *
 * @slot - Default slot for the mixed content and `qti-hottext` choices.
 *
 * @csspart message - Live validation message region (role="alert").
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 *
 * @public
 */
export class QtiHottextInteraction extends ChoicesMixin(Interaction, 'qti-hottext') implements ChoicesInterface {
  static override styles: CSSResultGroup = styles;

  override render = () =>
    html`<slot></slot>
      <div part="message" role="alert" id="validation-message"></div>`;
}
