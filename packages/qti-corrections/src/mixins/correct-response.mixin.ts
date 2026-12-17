import { property, state } from 'lit/decorators.js';

import { watch } from '@qti-components/utilities';
import { type Interaction, type ResponseValue } from '@qti-components/base';
import { responseAttributeConverter, setState } from '@qti-components/base/internal';

import type { CorrectionConfig } from '../context/correction-config';

type AbstractConstructor<T = {}> = abstract new (...args: any[]) => T;

/** @public */
export enum Correctness {
  Correct = 'correct',
  PartiallyCorrect = 'partially-correct',
  Incorrect = 'incorrect'
}

/**
 * Adds correct-response and full-correct-response behaviour
 * on top of any `Interaction` subclass.
 *
 * @cssstate answer-key - This host IS the answer key: the clone the full mode inserts after the
 *   interaction.
 * @cssstate answer-key-shown - This host shows its answer key inline, next to the candidate's
 *   answer (internal mode; alias `show-correct-response` for one major). The clone also carries the `answer-key` attribute and sits in a
 *   `div.full-correct-response` wrapper, which a `<div>` has no internals to replace.
 * @csspart correction - The verdict badge, bare `correction` until a verdict is set.
 *
 * Usage:
 * ```ts
 * export abstract class CorrectableInteraction extends CorrectResponseMixin(Interaction) {}
 * ```
 *
 * Interactions that genuinely have no correct-response concept
 * (extended-text, upload, media) should extend `Interaction` directly
 * and omit this mixin.
 *
 * @internal
 */
export const CorrectResponseMixin = <T extends AbstractConstructor<Interaction>>(superClass: T) => {
  abstract class CorrectResponseMixinClass extends superClass {
    // ─── Correct-response attribute ──────────────────────────────────────────

    /**
     * The correct response for this interaction. Can be set as a comma-separated
     * string via attribute or as string/string[] via property.
     *
     * @example
     * ```html
     * <qti-choice-interaction correct-response="A,B">
     * ```
     */
    @property({
      attribute: 'correct-response',
      reflect: true,
      converter: responseAttributeConverter({ emptyAs: null })
    })
    set correctResponseAttr(val: ResponseValue) {
      this._correctResponse = val;
    }

    get correctResponseAttr(): ResponseValue {
      return this._correctResponse;
    }

    // ─── Show-correct-response ────────────────────────────────────────────────

    @property({ type: Boolean, attribute: 'show-correct-response', reflect: true })
    showCorrectResponse = false;

    @watch('showCorrectResponse', { waitUntilFirstUpdate: true })
    protected _handleShowCorrectResponseChange = (_: boolean, show: boolean) => {
      this.toggleInternalCorrectResponse(show);
    };

    // ─── Show-full-correct-response ───────────────────────────────────────────

    @property({ type: Boolean, attribute: 'show-full-correct-response', reflect: true })
    showFullCorrectResponse = false;

    @watch('showFullCorrectResponse', { waitUntilFirstUpdate: true })
    protected _handleShowFullCorrectResponseChange = (_: boolean, show: boolean) => {
      this.toggleFullCorrectResponse(show);
    };

    // ─── Show-candidate-correction ────────────────────────────────────────────

    @property({ type: Boolean, attribute: 'show-candidate-correction', reflect: true })
    showCandidateCorrection = false;

    @watch('showCandidateCorrection', { waitUntilFirstUpdate: true })
    protected _handleShowCandidateCorrectionChange = (_: boolean, show: boolean) => {
      this.toggleCandidateCorrection(show);
    };

    /**
     * A changed answer takes its verdicts away, whichever way it changed: the candidate's own change
     * does it through the item, and a write from a host (the interaction's `response`, the item's
     * variables, the test's state) reaches the interaction without an event. The verdicts are not
     * judged again for the new answer: the host shows candidate correction again (host-api.md,
     * 2026-12-04). The item clears the others; a standalone interaction clears itself.
     *
     * The first answer an interaction takes over from its item is not a change: it is where the
     * interaction starts (an item shown again, restored from the test's state). Verdicts shown
     * before it judged no answer yet, so they are judged for it instead of taken away.
     */
    @watch('response', { waitUntilFirstUpdate: true })
    protected _handleResponseChangeForCandidateCorrection = () => {
      if (this.adoptingFirstResponse) {
        if (this.showCandidateCorrection) this.toggleCandidateCorrection(true);
        return;
      }
      this.clearCandidateVerdicts();
    };

    /** Takes the verdicts away when the answer changed while they show (see above). @internal */
    public clearCandidateVerdicts(): void {
      if (!this.showCandidateCorrection) return;
      this.toggleCandidateCorrection(false);
      this.dispatchEvent(new CustomEvent('qc-interaction-response-changed', { bubbles: true }));
    }

    // ─── isFullCorrectResponse ────────────────────────────────────────────────

    @state()
    protected _isFullCorrectResponse: boolean;

    get isFullCorrectResponse(): boolean {
      return this._isFullCorrectResponse;
    }

    protected override get registersWithItem(): boolean {
      return !this.isFullCorrectResponse && super.registersWithItem;
    }

    set isFullCorrectResponse(val: boolean) {
      this._isFullCorrectResponse = val;
      if (val) {
        // `inert` already makes the answer-key clone non-interactive. Do NOT also set `disabled`:
        // it would mark every choice `:state(disabled)`, which the theme dims (opacity), fading the
        // answer key that is meant to be crisp. inert is enough.
        this.setAttribute('inert', '');
        this.setAttribute('response-identifier', this.responseIdentifier + '_cr');
        // An answer key shows the answer, not the means of giving one, so every drag-drop
        // interaction hides its chip bank here. Each one does that in its own stylesheet, keyed on
        // this attribute — hiding removes a box from the flow, which makes it layout, and layout is
        // not the theme's to declare (CONTRACT.md §7).
        //
        // The class the theme used instead, `.full-correct-response`, is on the wrapper *around*
        // this element, so only a document selector could see it. This attribute is on the clone
        // itself, which is what a shadow root can reach.
        this.setAttribute('answer-key', '');
        // The clone has internals, so it carries the state too (CONTRACT.md §3). Only the new name:
        // the clone never had `show-correct-response`, whose paint is the internal mode's outline.
        setState(this._internals.states, 'answer-key', true, []);
      }
    }

    // ─── correctResponse property ─────────────────────────────────────────────

    @state()
    protected _correctResponse: string | string[] | null = null;

    get correctResponse(): Readonly<string | string[] | null> {
      const responseVariable = this.responseVariable;
      if (responseVariable?.correctResponse) {
        return responseVariable.correctResponse;
      }
      return this._correctResponse;
    }

    set correctResponse(val: Readonly<string | string[] | null>) {
      const oldVal = this._correctResponse;
      this._correctResponse = val as string | string[] | null;
      if (val === null || val === undefined) {
        this.removeAttribute('correct-response');
      } else {
        this.setAttribute('correct-response', Array.isArray(val) ? val.join(',') : (val as string));
      }
      this.requestUpdate('_correctResponse', oldVal);
    }

    // ─── correctness getter ───────────────────────────────────────────────────

    get correctness(): Readonly<Correctness | null> {
      const correctResponse = this.correctResponse;
      if (!correctResponse) return null;

      // A drag interaction gives its answers as one comma-separated text. No identifier or pair holds a comma.
      const response = this.response ?? [];
      const entries = Array.isArray(response)
        ? response
        : Array.isArray(correctResponse)
          ? response.split(',')
          : [response];

      const variable = this.responseVariable;
      // A pair has no direction: "A B" is "B A".
      const normalize = (entry: string) => (variable?.baseType === 'pair' ? entry.split(' ').sort().join(' ') : entry);
      const correctArr = (Array.isArray(correctResponse) ? correctResponse : [correctResponse]).map(normalize);
      const filteredResponseArr = entries.filter(entry => entry !== '').map(normalize);
      if (filteredResponseArr.length === 0) return null;

      // In an ordered response an entry is right in its own place only. Without a declaration, an order
      // interaction on its own is ordered too.
      const ordered = variable ? variable.cardinality === 'ordered' : this.localName.includes('-order-interaction');
      const isRight = (entry: string, index: number) =>
        ordered ? correctArr[index] === entry : correctArr.includes(entry);
      const correctCount = filteredResponseArr.filter(isRight).length;
      const incorrectCount = filteredResponseArr.length - correctCount;

      if (
        correctCount === correctArr.length &&
        incorrectCount === 0 &&
        filteredResponseArr.length === correctArr.length
      ) {
        return Correctness.Correct;
      }

      if (correctCount > 0 && (correctCount < correctArr.length || incorrectCount > 0)) {
        return Correctness.PartiallyCorrect;
      }

      return Correctness.Incorrect;
    }

    // ─── correctionPart ───────────────────────────────────────────────────────

    public get correctionPart(): string {
      return 'correction';
    }

    // ─── toggle methods ───────────────────────────────────────────────────────

    public toggleCorrectResponse(show: boolean): void {
      const correctionConfig = this.configContext as CorrectionConfig | undefined;
      const correctResponseMode = correctionConfig?.correctResponseMode || 'internal';

      if (correctResponseMode === 'full') {
        this.toggleFullCorrectResponse(show);
      } else {
        this.toggleInternalCorrectResponse(show);
      }
    }

    /**
     * Shows a copy of the interaction, filled in with the correct response, after this one. A right
     * answer gets no copy: it already is the correct response. That is judged per interaction, so an
     * item with a right and a wrong field shows one copy, beside the wrong one (#599).
     */
    protected async toggleFullCorrectResponse(show: boolean): Promise<void> {
      this.#fullCorrectResponseAsked = show;
      const nextSibling = this.nextSibling;
      const nextSiblingIsFullCorrectResponse =
        nextSibling instanceof HTMLDivElement && nextSibling?.classList.contains('full-correct-response');

      const correctResponse = this.correctResponse;

      if (!correctResponse) {
        return;
      }

      if (!show || this.correctness === Correctness.Correct) {
        if (!nextSiblingIsFullCorrectResponse) {
          return;
        }
        this.parentElement?.removeChild(nextSibling);
        return;
      }

      if (nextSiblingIsFullCorrectResponse) {
        return;
      }

      const clone = this.cloneNode(true) as Interaction & CorrectResponseMixinClass;

      clone.removeAttribute('show-full-correct-response');
      clone.removeAttribute('show-correct-response');
      clone.removeAttribute('show-candidate-correction');

      const containerDiv = document.createElement('div');
      containerDiv.classList.add('full-correct-response');
      // Structure, not paint, so it is set here rather than left to a stylesheet the host may not
      // load: an inline key that fell back to a block would break the sentence it sits in.
      containerDiv.classList.add(this.isInline ? 'full-correct-response-inline' : 'full-correct-response-block');
      containerDiv.style.display = this.isInline ? 'inline-block' : 'block';
      containerDiv.role = 'full-correct-response';
      containerDiv.appendChild(clone);

      clone.isFullCorrectResponse = true;

      this.parentElement?.insertBefore(containerDiv, this.nextSibling);
      await clone.updateComplete;

      clone.response = Array.isArray(correctResponse)
        ? ([...correctResponse] as string[])
        : (correctResponse as string);
    }

    #fullCorrectResponseAsked = false;

    /**
     * Judges the copy again once a drag interaction has placed a restored answer: the test asks for the
     * copy as the item renders, when that answer may still be waiting for its drop targets.
     * @internal
     */
    public judgeFullCorrectResponse(): void {
      if (this.#fullCorrectResponseAsked) void this.toggleFullCorrectResponse(true);
    }

    public toggleInternalCorrectResponse(show: boolean): void {
      // The host shows its key inline, next to the candidate's answer: `answer-key-shown`, not
      // `answer-key`, which is what the clone (and a choice in the key) IS. `show-correct-response`
      // is the old name, set for one major; `correct-response` was a choice's and never a host's
      // (see `ChoiceCorrectionMixin`).
      setState(this._internals.states, 'answer-key-shown', Boolean(show && this.correctResponse), [
        'show-correct-response'
      ]);
    }

    public toggleCandidateCorrection(show: boolean): void {
      if (!show) {
        return;
      }
    }

    // ─── Lifecycle ────────────────────────────────────────────────────────────

    protected override firstUpdated(): void {
      super.firstUpdated();

      if (this.isFullCorrectResponse) {
        return;
      }

      if (this.showCorrectResponse) {
        this.toggleInternalCorrectResponse(true);
      }
      if (this.showFullCorrectResponse) {
        this.toggleFullCorrectResponse(true);
      }
    }
  }

  // Cast strips the anonymous class type so TypeScript can generate clean .d.ts
  // for any named class that extends this mixin (avoids TS4094).
  return CorrectResponseMixinClass as unknown as AbstractConstructor<CorrectResponseInterface> & T;
};

/**
 * Public type surface exposed by `CorrectResponseMixin`.
 *
 * @internal
 */
export interface CorrectResponseInterface {
  correctResponseAttr: ResponseValue;
  showCorrectResponse: boolean;
  showFullCorrectResponse: boolean;
  showCandidateCorrection: boolean;
  isFullCorrectResponse: boolean;
  correctResponse: Readonly<string | string[] | null>;
  readonly correctness: Readonly<Correctness | null>;
  readonly correctionPart: string;
  toggleCorrectResponse(show: boolean): void;
  toggleCandidateCorrection(show: boolean): void;
  /** @internal Takes the verdicts away when the answer changed while they show. */
  clearCandidateVerdicts(): void;
  /** Protected at runtime; exposed here so subclasses can call `super.toggleInternalCorrectResponse()`. */
  toggleInternalCorrectResponse(show: boolean): void;
  /** Protected at runtime. */
  toggleFullCorrectResponse(show: boolean): Promise<void>;
  /** @internal */
  judgeFullCorrectResponse(): void;
}
