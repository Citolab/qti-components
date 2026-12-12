import { css, html } from 'lit';

import { QtiExtendedTextInteraction } from '@qti-components/extended-text-interaction/elements';

import { ActiveElementCorrectionMixin } from '../mixins/active-element-correction.mixin';
import { correctionPart } from '../styles/correction.styles';

/**
 * Extended-text, judged from OUTSIDE.
 *
 * Every other correction class in this folder derives its verdict: it is handed a `correct-response`
 * and compares. Extended-text cannot. The response is free prose with nothing to compare it to, which
 * is why the base component extends `Interaction` directly and carries no correction machinery
 * (correct-response.mixin.ts says so for extended-text, upload and media).
 *
 * A person scores it instead, and the host puts that score in the item with `setOutcomes`. With
 * candidate correction shown, the item turns its `SCORE` against `MAXSCORE` into a verdict and
 * hands it to this element (`QtiAssessmentItemCorrection`, qti-decisions.md Q-54). This class
 * computes no correctness; it only shows the one it is given.
 *
 * Hence `ActiveElementCorrectionMixin` rather than `CandidateCorrectionMixin`. The two are otherwise
 * the same bookkeeping (clear the three `candidate-*` states, add one, expose `correctionPart`), but
 * `CandidateCorrectionMixin` sits on top of `CorrectResponseMixin` and drives everything off a
 * computed `correctness` getter with no setter. `ActiveElementCorrectionMixin` is the settable one.
 *
 * There is no attribute for the verdict: the score is the one place it is set (Q-54 rejected a
 * second one). The verdict goes when the candidate changes the answer, as every verdict does.
 *
 * @cssstate candidate-correct - The verdict pushed in is `correct`.
 * @cssstate candidate-incorrect - The verdict pushed in is `incorrect`.
 * @cssstate candidate-partial - The verdict pushed in is `partially-correct` (alias `candidate-partially-correct`, one major).
 * @csspart correction - The verdict badge in the field's top end corner; its second token is the verdict state, followed by the old `correction-<verdict>` token for one major.
 *
 * @public
 */
export class QtiExtendedTextInteractionCorrection extends ActiveElementCorrectionMixin(QtiExtendedTextInteraction) {
  static override styles = [
    QtiExtendedTextInteraction.styles,
    correctionPart,
    css`
      /*
       * Placement only — the glyph itself is the theme's, keyed on ::part(correction-*). That split
       * is the contract in correction.styles.ts, which deliberately leaves the shared badge in flow
       * and invites a component to lift it out if it wants a corner badge.
       *
       * A textarea is a box the candidate writes in, so the badge goes in its top end corner (top
       * right in a left-to-right text) rather than trailing the text the way a chip's does, and the
       * theme reserves the gutter for it (the end padding on ::part(textarea)).
       *
       * Anchored to the TEXTAREA, not to the host. The badge's containing block is :host, and the
       * host also contains the prompt slot — so a plain top: 0.85rem measured from the host lands on
       * the prompt and the badge floats above the field, which is exactly what it did. Only the
       * vertical offset needs anchoring: the textarea spans the host's full width, so the left
       * offset is the same measured from either.
       */
      [part~='textarea'] {
        anchor-name: --qti-extended-text-field;
      }

      [part~='correction'] {
        position: absolute;
        position-anchor: --qti-extended-text-field;
        margin: 0;
        width: var(--qti-correction-size);

        /*
         * One FIELD line tall, not square — this is what puts the glyph on the text rather than near
         * it. The mask is drawn center / contain, so in a box exactly one line high it centres itself
         * on that line while the width still governs the glyph's size.
         *
         * Not 1lh: that unit resolves against the BADGE's own inherited line-height (measured 18.4px),
         * not the textarea's (24px), so it landed a third of a line low. --qti-field-line-height is
         * the same number @mixin field-typography gives the field, so the two cannot drift.
         */
        height: calc(var(--qti-correction-size) * var(--qti-field-line-height));

        /* In the gutter at the end of the line, inset exactly as the text is from the other side:
           the same trailing token the two field-shaped interactions use. The gutter was on the start
           side once, which left every answer indented by the badge's room even when ungraded. */
        inset-inline-end: var(--qti-correction-inset);

        /* Anchored to the field's first line: its top edge plus the field's own padding-top. */
        top: calc(anchor(top) + var(--qti-spacing));
      }

      /*
       * Fallback for engines without anchor positioning, where the top above does not parse and the
       * badge would fall to its static position below the field. The bottom of the gutter needs no
       * knowledge of where the field starts, and the gutter runs the full height, so the badge still
       * clears the text.
       *
       * Scoped by @supports rather than declared alongside. Both were set at first, on the assumption
       * that top + height over-constrains the box and bottom is ignored — it is not: measured, the
       * bottom won and put the badge on the third line.
       */
      @supports not (anchor-name: --probe) {
        [part~='correction'] {
          top: auto;
          bottom: var(--qti-correction-inset);
        }
      }
    `
  ];

  /**
   * The verdict the item hands in: `correct`, `partially-correct`, `incorrect`, or null. Set by
   * `QtiAssessmentItemCorrection.showCandidateCorrection` from the item's score; not host API.
   *
   * @internal
   */
  declare candidateCorrection: 'correct' | 'incorrect' | 'partially-correct' | null;

  /** The badge goes between the field and the validation message; everything else is the base's. */
  override render() {
    return html`${this.renderPrompt()}${this.renderTextarea()}
      <span part=${this.correctionPart} aria-hidden="true"></span>
      ${this.renderValidationMessage()}`;
  }
}
