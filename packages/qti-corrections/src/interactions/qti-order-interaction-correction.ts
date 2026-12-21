import { css } from 'lit';

import { QtiOrderInteraction, QtiOrderInteractionSlots } from '@qti-components/order-interaction/elements';

import { DragDropCorrectionMixin } from '../mixins/drag-drop-correction.mixin';
import { findCorrectlyPlacedIdentifiers } from '../utils/longest-increasing-subsequence';
import { type CorrectableChoice } from './shared';

type OrderCorrectionHost = {
  readonly shadowRoot: ShadowRoot | null;
  chipsIn(droppable: HTMLElement): HTMLElement[];
  readonly correctResponse?: unknown;
};

/**
 * Marks each placed choice correct or incorrect against the correct order: the longest run of
 * choices already in the right relative order is correct, the rest incorrect. The same for the list
 * and the fixed slots: the choices are read from every drop in order, and a response entry's
 * `droplistN` (slots) gives its position, else its place in the response (`list`).
 */
function markOrderCorrections(host: OrderCorrectionHost, show: boolean): void {
  const dropTargets = Array.from(host.shadowRoot!.querySelectorAll<HTMLElement>(`[part~='drop']`));
  const placedChoices = dropTargets.flatMap(drop => host.chipsIn(drop) as CorrectableChoice[]);
  for (const choice of placedChoices) choice.candidateCorrection = null;
  if (!show) return;

  const response = host.correctResponse as string | string[] | null | undefined;
  const entries = response ? (Array.isArray(response) ? response : [response]) : [];
  const correctOrder = entries
    .map((entry, index) => {
      const [identifier, dropId] = entry.split(' ');
      const parsed = dropId?.startsWith('droplist') ? parseInt(dropId.slice('droplist'.length), 10) : index;
      return { identifier, dropIndex: Number.isNaN(parsed) ? index : parsed };
    })
    .filter(entry => entry.identifier)
    .sort((a, b) => a.dropIndex - b.dropIndex)
    .map(entry => entry.identifier);
  if (correctOrder.length === 0) return;

  const placedEntries = placedChoices
    .map(choice => ({ choice, identifier: choice.getAttribute('identifier') }))
    .filter((entry): entry is { choice: CorrectableChoice; identifier: string } => Boolean(entry.identifier));
  const correctlyPlaced = findCorrectlyPlacedIdentifiers(
    placedEntries.map(entry => entry.identifier),
    correctOrder
  );
  for (const { choice, identifier } of placedEntries) {
    choice.candidateCorrection = correctlyPlaced.has(identifier) ? 'correct' : 'incorrect';
  }
}

/** @public */
export class QtiOrderInteractionCorrection extends DragDropCorrectionMixin(QtiOrderInteraction) {
  /** An answer key shows the answer, not the bank you would have dragged it from. `answer-key` is
   * the attribute the correct-response mixin sets on the clone. */
  static override styles = [
    ...QtiOrderInteraction.styles,
    css`
      :host([answer-key]) [part~='bank'] {
        display: none;
      }
    `
  ];

  public override toggleCandidateCorrection(show: boolean): void {
    super.toggleCandidateCorrection(show);
    markOrderCorrections(this, show);
  }
}

/** @public The correction overlay for the fixed-slot order (`qti-order-interaction-slots`). */
export class QtiOrderInteractionSlotsCorrection extends DragDropCorrectionMixin(QtiOrderInteractionSlots) {
  static override styles = [
    ...QtiOrderInteractionSlots.styles,
    css`
      :host([answer-key]) [part~='bank'] {
        display: none;
      }
    `
  ];

  public override toggleCandidateCorrection(show: boolean): void {
    super.toggleCandidateCorrection(show);
    markOrderCorrections(this, show);
  }
}
