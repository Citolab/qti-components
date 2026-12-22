import { css, html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';

import { ScoringHelper } from '@qti-components/base/internal';
import { QtiSelectPointInteraction } from '@qti-components/select-point-interaction/elements';

import { CandidateCorrectionMixin } from '../mixins/candidate-correction.mixin';
import { Correctness } from '../mixins/correct-response.mixin';

import type { QtiAreaMapEntry } from '@qti-components/base';

type Area = Pick<QtiAreaMapEntry, 'shape' | 'coords'>;

const isInArea = (point: { x: number; y: number }, area: Area): boolean =>
  ScoringHelper.isPointInArea(`${point.x} ${point.y}`, `${area.shape},${area.coords}`, 'point');

/**
 * @csspart point - A placed marker; once judged it carries the verdict token (`point candidate-correct`,
 *   `point candidate-incorrect`).
 *
 * @public
 */
export class QtiSelectPointInteractionCorrection extends CandidateCorrectionMixin(QtiSelectPointInteraction) {
  #correctAreas: Area[] = [];

  #responseCorrection: boolean[] = [];

  static override styles = [
    QtiSelectPointInteraction.styles,
    css`
      [part~='candidate-correct'] {
        --qti-select-point-marker-color: var(--qti-correct);
      }
      [part~='candidate-incorrect'] {
        --qti-select-point-marker-color: var(--qti-incorrect);
      }
    `
  ];

  public override toggleCandidateCorrection(show: boolean): void {
    super.toggleCandidateCorrection(show);
    const previous = this.#responseCorrection;
    this.#responseCorrection = [];
    if (!show) {
      this.requestUpdate('responseCorrection', previous);
      return;
    }

    const areas = this.#rightAreas;
    this.#responseCorrection = this.responsePoints.map(point => areas.some(area => isInArea(point, area)));
    this.requestUpdate('responseCorrection', previous);
  }

  public override toggleInternalCorrectResponse(show: boolean): void {
    super.toggleInternalCorrectResponse(show);
    this.#showAreas(show);
  }

  #showAreas(show: boolean): void {
    const previous = this.#correctAreas;
    this.#correctAreas = show ? this.#rightAreas : [];
    this.requestUpdate('correctAreas', previous);
  }

  /**
   * The full correct response is the right areas on the candidate's own image, not a copy of the
   * interaction: a copy shows one marker, which does not say how far the right area reaches (#598).
   * A right answer gets them too: an area does not repeat the answer, as a copy would.
   * No `answer-key-shown` state: its outline belongs to the internal mode.
   */
  public override async toggleFullCorrectResponse(show: boolean): Promise<void> {
    // Asked for inline as well: that one shows the same areas.
    if (this.showCorrectResponse) return;
    this.#showAreas(show);
  }

  /**
   * Judged by area, as the markers are: a point is right anywhere inside a right area, not only on the
   * exact point the correct response names. Every right area counts once, however many points are in it.
   */
  public override get correctness(): Readonly<Correctness | null> {
    const areas = this.#rightAreas;
    const points = this.responsePoints;
    if (!areas.length || !points.length) return null;

    const hits = areas.filter(area => points.some(point => isInArea(point, area))).length;
    if (!hits) return Correctness.Incorrect;

    const allPointsRight = points.every(point => areas.some(area => isInArea(point, area)));
    return allPointsRight && hits >= this.#areasToFind ? Correctness.Correct : Correctness.PartiallyCorrect;
  }

  /** How many areas a right answer is in: one per point of the correct response, else all that can be. */
  get #areasToFind(): number {
    const response = this.correctResponse;
    const areas = this.#rightAreas.length;
    if (response?.length) return Math.min(Array.isArray(response) ? response.length : 1, areas);
    return this.responseVariable?.cardinality === 'single' ? 1 : areas;
  }

  /**
   * The areas of the area mapping that earn points (an area mapped to 0 or less is a wrong place), or a
   * circle of 10 round each correct point when there are none. A `default` area is left out: it is
   * "everywhere else", which scores a point outside the other areas but is no right place, and drawn
   * it covers the whole image (#618, qti-decisions.md Q-72).
   */
  get #rightAreas(): Area[] {
    const entries = this._effectiveAreaEntries.filter(entry => entry.shape !== 'default' && entry.mappedValue > 0);
    if (entries.length) return entries.map(({ shape, coords }) => ({ shape, coords }));

    const response = this.correctResponse;
    const points = response ? (Array.isArray(response) ? response : [response]) : [];
    if (points.some(point => point.split(' ').length < 2)) {
      console.error('No valid correct responses found.');
      return [];
    }
    return points.map(point => ({ shape: 'circle', coords: `${point.split(' ').join(',')},10` }));
  }

  protected override pointPart(_point: string, index: number): string {
    const verdict = this.#responseCorrection[index];
    if (verdict === undefined) return 'point';
    // The verdict state's name as a token (CONTRACT.md §3).
    return verdict ? 'point candidate-correct' : 'point candidate-incorrect';
  }

  protected override renderSupplementalLayer(): unknown {
    return repeat(
      this.#correctAreas,
      area => `${area.shape}:${area.coords}`,
      (area, index) =>
        html`<div
          style=${styleMap({
            position: 'absolute',
            pointerEvents: 'none',
            backgroundColor: 'var(--qti-correct)',
            opacity: '0.5'
          })}
          data-correction-area
          data-coord=${area.coords}
          data-shape=${area.shape}
          alt=${`correct-response-${index + 1}`}
        ></div>`
    );
  }

  protected override updated(changedProperties: Map<string | number | symbol, unknown>): void {
    super.updated(changedProperties);
    if (changedProperties.has('correctAreas' as never)) {
      this.positionOverlayElements(this.shadowRoot!.querySelectorAll<HTMLElement>('[data-correction-area]'));
    }
  }
}
