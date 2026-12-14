import { QtiAssessmentItem } from '@qti-components/elements/elements';

import type { CandidateCorrection } from '../mixins/active-element-correction.mixin';

type CorrectionInteraction = {
  toggleCorrectResponse(show: boolean): void;
  toggleCandidateCorrection(show: boolean): void;
};

/** An interaction that cannot judge itself, such as the extended-text correction: it is told. */
type ScoredInteraction = { candidateCorrection: CandidateCorrection };

/**
 * Assessment-item extension that coordinates correction-capable interactions.
 *
 * @public
 */
export class QtiAssessmentItemCorrection extends QtiAssessmentItem {
  #candidateCorrectionShown = false;

  readonly #onOutcomesChanged = () => {
    if (this.#candidateCorrectionShown) this.showCandidateCorrection(true);
  };

  /** An interaction's answer changed while its verdicts showed (#255): the item's verdicts go. */
  readonly #onResponseChanged = () => {
    if (this.#candidateCorrectionShown) this.showCandidateCorrection(false);
  };

  constructor() {
    super();
    this.addEventListener('qc-item-outcomes-changed', this.#onOutcomesChanged);
    this.addEventListener('qc-interaction-response-changed', this.#onResponseChanged);
  }

  public showCorrectResponse(show: boolean): void {
    for (const interaction of this.interactionElements) {
      (interaction as unknown as Partial<CorrectionInteraction>).toggleCorrectResponse?.(show);
    }

    this.updateControlState('item-show-correct-response', show);
  }

  /**
   * Marks the candidate's answers right or wrong, or takes the marks away. An interaction with a
   * correct response judges itself. The extended text has none: a person scores it, and it takes
   * the item's verdict from `SCORE` against `MAXSCORE` (qti-decisions.md Q-54): `SCORE` at or above
   * `MAXSCORE` is correct, `0` or below incorrect, in between partially correct, and no verdict when
   * either is missing or `MAXSCORE` is not above `0`. Outcomes set while it shows, with
   * `setOutcomes`, update it; a change to the response takes it away.
   */
  public showCandidateCorrection(show: boolean): void {
    this.#candidateCorrectionShown = show;
    const verdict = show ? this.#scoreVerdict() : null;

    for (const interaction of this.interactionElements) {
      const correctable = interaction as unknown as Partial<CorrectionInteraction>;
      if (correctable.toggleCandidateCorrection) {
        correctable.toggleCandidateCorrection(show);
      } else if ('candidateCorrection' in interaction) {
        (interaction as unknown as ScoredInteraction).candidateCorrection = verdict;
      }
    }

    this.updateControlState('item-show-candidate-correction', show);
  }

  protected override afterResponseVariableUpdated(): void {
    this.showCandidateCorrection(false);
  }

  /** The item's verdict from its score, or null when the score cannot give one (Q-54). */
  #scoreVerdict(): CandidateCorrection {
    const score = this.#numericOutcome('SCORE');
    const maxScore = this.#numericOutcome('MAXSCORE');
    if (score === null || maxScore === null || maxScore <= 0) return null;
    if (score >= maxScore) return 'correct';
    if (score <= 0) return 'incorrect';
    return 'partially-correct';
  }

  #numericOutcome(identifier: string): number | null {
    const value = this.getOutcome(identifier)?.value;
    if (value === null || value === undefined || value === '' || Array.isArray(value)) return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  private updateControlState(selector: string, shown: boolean): void {
    let root = this.getRootNode();
    while (true) {
      (root as ParentNode)
        .querySelectorAll<HTMLElement & { shown: boolean }>(selector)
        .forEach(control => (control.shown = shown));

      if (!(root instanceof ShadowRoot)) return;
      root = root.host.getRootNode();
    }
  }
}
