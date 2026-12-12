import { QtiItem } from '@qti-components/item/elements';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { View } from '@qti-components/base';
import type { CorrectResponseMode } from '../context/correction-config';

type CorrectionAssessmentItem = {
  showCorrectResponse(show: boolean): void;
  showCandidateCorrection(show: boolean): void;
};

/**
 * `qti-item` with corrections: adds `showCorrectResponse(show)` and `showCandidateCorrection(show)`,
 * and answers the item controls (`item-show-correct-response`, `item-show-candidate-correction`,
 * `item-correct-response-mode`) placed inside it.
 *
 * @customElement qti-item
 *
 * @public
 */
export class QtiItemCorrection extends QtiItem {
  #correctResponseShown = false;
  #candidateCorrectionShown = false;

  readonly #onShowCorrectResponse = (event: Event) => {
    this.showCorrectResponse((event as CustomEvent<boolean>).detail);
  };

  readonly #onShowCandidateCorrection = (event: Event) => {
    this.showCandidateCorrection((event as CustomEvent<boolean>).detail);
  };

  readonly #onSwitchCorrectResponseMode = (event: Event) => {
    this.showCorrectResponse(false);
    this.configContext = {
      ...this.configContext,
      correctResponseMode: (event as CustomEvent<CorrectResponseMode>).detail
    } as typeof this.configContext;
  };

  /**
   * Shows the answer key in the item, or takes it away. It holds until the next call: a view
   * change keeps it, and the item arrives with it when it loads again. Scorer view shows the key
   * whatever was asked.
   */
  public showCorrectResponse(show: boolean): void {
    this.#correctResponseShown = show;
    this.#applyCorrectResponse(this.view === 'scorer' || show);
  }

  /**
   * Marks the candidate's answers right or wrong, or takes the marks away. It holds until the next
   * call, also when the item loads again.
   * A hand-scored extended text, which has no correct response, is marked from its item's `SCORE` against `MAXSCORE`, as set with `setOutcomes` (no mark when either is missing).
   */
  public showCandidateCorrection(show: boolean): void {
    this.#candidateCorrectionShown = show;
    (this.assessmentItem as unknown as Partial<CorrectionAssessmentItem>)?.showCandidateCorrection?.(show);
    this.updateControlState('item-show-candidate-correction', show);
  }

  #applyCorrectResponse(show: boolean, assessmentItem = this.assessmentItem): void {
    (assessmentItem as unknown as Partial<CorrectionAssessmentItem>)?.showCorrectResponse?.(show);
    this.updateControlState('item-show-correct-response', show);
  }

  /**
   * Scorer view IS the answer key, the same pairing `QtiTestCorrection` makes at test level.
   * A marker switching to `scorer` to read the rubric would otherwise have to ask for the key
   * separately, and the two would drift apart. Outside scorer view the key is what the host asked
   * for with `showCorrectResponse`.
   *
   * `scorer` alone because that is what the test side does — not because no other audience has
   * a use for a key. An author reviewing their own item plainly wants one, and arguably a tutor
   * does too. If that is ever granted it has to be granted in both places at once, or the same
   * item answers differently depending on whether it is delivered inside a test.
   *
   * @internal
   */
  override updateAssessmentItemView(assessmentItem: QtiAssessmentItem, view: View): void {
    this.#applyCorrectResponse(view === 'scorer' || this.#correctResponseShown, assessmentItem);
    if (this.#candidateCorrectionShown) {
      (assessmentItem as unknown as Partial<CorrectionAssessmentItem>)?.showCandidateCorrection?.(true);
    }
  }

  constructor() {
    super();
    this.addEventListener('item-show-correct-response', this.#onShowCorrectResponse);
    this.addEventListener('item-show-candidate-correction', this.#onShowCandidateCorrection);
    this.addEventListener('item-switch-correct-response-mode', this.#onSwitchCorrectResponseMode);
  }

  private updateControlState(selector: string, shown: boolean): void {
    this.querySelectorAll<HTMLElement & { shown: boolean }>(selector).forEach(control => (control.shown = shown));
  }

  override disconnectedCallback(): void {
    this.removeEventListener('item-show-correct-response', this.#onShowCorrectResponse);
    this.removeEventListener('item-show-candidate-correction', this.#onShowCandidateCorrection);
    this.removeEventListener('item-switch-correct-response-mode', this.#onSwitchCorrectResponseMode);
    super.disconnectedCallback();
  }
}
