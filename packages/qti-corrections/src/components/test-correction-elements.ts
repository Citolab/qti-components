import { QtiTest, TestNavigation } from '@qti-components/test/elements';

import type { ComputedItem, View } from '@qti-components/base';
import type { QtiAssessmentItem } from '@qti-components/elements';

type CorrectionAssessmentItem = QtiAssessmentItem & {
  showCorrectResponse(show: boolean): void;
  showCandidateCorrection(show: boolean): void;
};

/**
 * Test navigation extension that routes correction controls to the active item.
 *
 * @public
 */
export class TestNavigationCorrection extends TestNavigation {
  readonly #onShowCorrectResponse = (event: Event) => {
    (this.activeAssessmentItem as Partial<CorrectionAssessmentItem> | undefined)?.showCorrectResponse?.(
      (event as CustomEvent<boolean>).detail
    );
  };

  readonly #onShowCandidateCorrection = (event: Event) => {
    (this.activeAssessmentItem as Partial<CorrectionAssessmentItem> | undefined)?.showCandidateCorrection?.(
      (event as CustomEvent<boolean>).detail
    );
  };

  constructor() {
    super();
    this.addEventListener('test-show-correct-response', this.#onShowCorrectResponse);
    this.addEventListener('test-show-candidate-correction', this.#onShowCandidateCorrection);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('test-show-correct-response', this.#onShowCorrectResponse);
    this.removeEventListener('test-show-candidate-correction', this.#onShowCandidateCorrection);
    super.disconnectedCallback();
  }

  /**
   * Reflect correctness back to the candidate after an ended attempt, for items
   * the assessment opted in via the standard `qti-item-session-control
   * show-solution` (QTI 3.0 ItemSessionControl.show-solution) — the player takes
   * no opinion of its own:
   * - candidate correction (a mark on the learner's selection) after every attempt;
   * - the correct response (a mark on the right answer) once the item session is
   *   closed: its attempts used as `max-attempts` says, whatever the score.
   */
  protected override afterAttemptEnded(
    assessmentItem: QtiAssessmentItem | undefined,
    computedItem: ComputedItem | undefined,
    done: boolean
  ): void {
    if (!assessmentItem || !computedItem?.sessionControl?.showSolution) return;

    const correctable = assessmentItem as Partial<CorrectionAssessmentItem>;
    correctable.showCandidateCorrection?.(true);
    correctable.showCorrectResponse?.(done);
  }
}

/**
 * `qti-test` with corrections: adds `showCorrectResponse(show)` and `showCandidateCorrection(show)`
 * for every rendered item, and shows the answer key in scorer view.
 *
 * @customElement qti-test
 *
 * @public
 */
export class QtiTestCorrection extends QtiTest {
  #correctResponseShown = false;
  #candidateCorrectionShown = false;

  /**
   * Shows the answer key in every rendered item, or takes it away. It holds until the next call:
   * navigation keeps it, and an item rendered later arrives with it. Scorer view shows the key
   * whatever was asked.
   */
  public showCorrectResponse(show: boolean): void {
    this.#correctResponseShown = show;
    const shown = this.view === 'scorer' || show;
    for (const item of this.#renderedItems()) item.showCorrectResponse?.(shown);
  }

  /**
   * Marks the candidate's answers right or wrong in every rendered item, or takes the marks away.
   * It holds until the next call, also for an item rendered later.
   * A hand-scored extended text, which has no correct response, is marked from its item's `SCORE` against `MAXSCORE`, as set with `setOutcomes` (no mark when either is missing).
   */
  public showCandidateCorrection(show: boolean): void {
    this.#candidateCorrectionShown = show;
    for (const item of this.#renderedItems()) item.showCandidateCorrection?.(show);
  }

  /** @internal */
  public override updateAssessmentItemView(assessmentItem: QtiAssessmentItem, view: View): void {
    const correctable = assessmentItem as Partial<CorrectionAssessmentItem>;
    correctable.showCorrectResponse?.(view === 'scorer' || this.#correctResponseShown);
    if (this.#candidateCorrectionShown) correctable.showCandidateCorrection?.(true);
  }

  #renderedItems(): Partial<CorrectionAssessmentItem>[] {
    const refs = this._testElement?.querySelectorAll<HTMLElement & { assessmentItem?: QtiAssessmentItem | null }>(
      'qti-assessment-item-ref'
    );
    return Array.from(refs ?? [], ref => ref.assessmentItem as Partial<CorrectionAssessmentItem> | null).filter(
      (item): item is Partial<CorrectionAssessmentItem> => !!item
    );
  }
}
