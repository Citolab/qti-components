import { css } from 'lit';

import { QtiAssociateInteraction } from '@qti-components/associate-interaction/elements';

import { DragDropCorrectionMixin } from '../mixins/drag-drop-correction.mixin';

/** @public */
export class QtiAssociateInteractionCorrection extends DragDropCorrectionMixin(QtiAssociateInteraction) {
  /** An answer key shows the answer, not the bank you would have dragged it from. `answer-key` is
   * the attribute the correct-response mixin sets on the clone. */
  static override styles = [
    QtiAssociateInteraction.styles,
    css`
      :host([answer-key]) ::slotted(qti-simple-associable-choice) {
        display: none;
      }
    `
  ];
}
