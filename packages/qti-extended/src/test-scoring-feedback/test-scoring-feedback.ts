import { consume } from '@lit/context';
import { html, LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { computedContext } from '@citolab/qti-components/qti-base';
import { activeItem as activeItemOf, activeTestPart } from '@citolab/qti-components/qti-test/plugin-api';

import type { View } from '@citolab/qti-components/qti-base';
import type { OutcomeVariable } from '@citolab/qti-components/qti-base';
import type { ComputedContext } from '@citolab/qti-components/qti-base';

/**
 * The scoring feedback plugin: one line about the active item, chosen from the texts a host gives
 * as `data-*` attributes. No (valid) response gives `data-text-no-response`; a machine-scored item
 * gives `data-text-correct` or `data-text-incorrect` from its `SCORE`; an item whose `SCORE` is
 * `external-scored` says how it was scored, or `data-score-unknown`; until a score is known,
 * `data-in-progress`, which is also all a part with simultaneous submission shows until the part is
 * submitted and `show-feedback` allows more. An info item, one in `config.infoItemCategory` (it has no number), gives
 * `data-informational`, or nothing when that is not set. Reads only `computedContext`.
 *
 * @customElement test-scoring-feedback
 * @attr data-text-no-response - Shown when the item has no (valid) response.
 * @attr data-text-correct - Shown when a machine-scored item has a score above 0.
 * @attr data-text-incorrect - Shown when a machine-scored item scores 0.
 * @attr data-score-unknown - Shown for an `externalMachine` item with no score yet.
 * @attr data-in-progress - Shown while no other text applies.
 * @attr data-informational - Shown for an info item (`config.infoItemCategory`).
 *
 * @public
 */
export class TestScoringFeedback extends LitElement {
  @consume({ context: computedContext, subscribe: true })
  protected computedContext?: ComputedContext;

  @property({ type: String, attribute: 'view' })
  public view: View = null;

  override render() {
    const activeItem = activeItemOf(this.computedContext);

    if (!activeItem || !activeItem.variables) return html``;

    // An info item (in `config.infoItemCategory`, so it has no number) has nothing to score.
    if (activeItem.index === null) return html`<div>${this.dataset.informational ?? ''}</div>`;

    // A part with simultaneous submission shows no feedback during the test (QTI 3 info model
    // §2.8.2): its score is worked out in the background, and only the item's session says when the
    // candidate may see it (`rules.mayShowFeedback`, once the part is submitted).
    const simultaneous = activeTestPart(this.computedContext)?.submissionMode === 'simultaneous';
    if (simultaneous && !(activeItem.rules?.mayShowFeedback ?? false)) {
      return html`<div>${this.dataset.inProgress ?? ''}</div>`;
    }

    const scoreOutcome = activeItem?.variables.find(vr => vr.identifier == 'SCORE') as OutcomeVariable;

    const score = parseFloat(scoreOutcome?.value as string);
    // From `external-scored` on the item's SCORE declaration (QTI), never from host data.
    const externalScored = activeItem.externalScored;

    const feedbackText = () => {
      // No (valid) answer: completionStatus is QTI's, set by response processing, not "answered".
      if (activeItem.valid === false || activeItem.isDefaultResponse) {
        return this.dataset.textNoResponse;
      }

      if (!externalScored && score !== undefined && !Number.isNaN(score)) {
        return score > 0 ? this.dataset.textCorrect : this.dataset.textIncorrect;
      }

      if (externalScored === 'externalMachine') {
        return Number.isNaN(score) || score === undefined
          ? this.dataset.scoreUnknown
          : `We hebben je antwoord ${score === 0 ? 'geen punten' : score == 1 ? 'één punt' : `${score} punten`} gegeven. Je kunt je score zelf aanpassen als je denkt dat dat niet klopt.`;
      }

      if (externalScored === 'human') {
        return Number.isNaN(score) ? '' : 'Deze score heb je zelf toegekend.';
      }

      return this.dataset.inProgress;
    };

    return html`<div>${feedbackText()}</div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-scoring-feedback': TestScoringFeedback;
  }
}
