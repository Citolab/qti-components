import { provide } from '@lit/context';
import { html, LitElement } from 'lit';
import { state } from 'lit/decorators.js';

import { computedItemContext, DeliveryOptionsMixin } from '@qti-components/base/internal';
import { qtiContext } from '@qti-components/base';

import { ItemViewMixin } from '../../mixins/item-view.mixin';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiContext } from '@qti-components/base';
import type { ItemContext } from '@qti-components/base';
import type { VariableDeclaration } from '@qti-components/base';
import type { ComputedItemContext } from '@qti-components/base';

/**
 * `<qti-item>` is a custom element designed for rendering a single `qti-assessment-item`.
 * It can also host some functionalities to interact with the item like scoring, showing feedback, etc.
 * Placing a mandatory `<item-container>` inside '<qti-item>' will load or parse the item and render it.
 * See `<item-container>` for more details.
 *
 * ```html
 * <qti-item>
 *   <item-container class="m-4 bg-white" item-url="./path/to/item.xml"></item-container>
 * </qti-item>
 * ```
 *
 * `view` selects the audience the item is presented to, which is what reveals `view`-tagged
 * content such as a scorer's `qti-rubric-block` — see `ItemViewMixin`.
 *
 * Delivery options are attributes (`plans/host-api.md` → Delivery options); `configContext` is a
 * view over them.
 *
 * @attr validation-display-mode - Delivery option: where a validity message shows, `inline` (default), `native`, `both` or `none`.
 * @attr disable-at-max-choices - Delivery option: disable the remaining choices once `max-choices` is reached.
 * @attr allow-reorder - Delivery option: `true` or `false`, let a placed chip be moved to another position (unset: per interaction).
 * @attr inline-choice-prompt - Delivery option: the empty option's label in an inline choice (default `select`).
 * @attr inline-choice-autosize - Delivery option: `true` (default) or `false`, size an inline choice to its widest option.
 * @attr pci-sandbox - Delivery option: the `sandbox` attribute of every portable custom interaction's iframe.
 * @attr pci-allow - Delivery option: the `allow` attribute (permissions policy) of every portable custom interaction's iframe.
 * @fires qc-item-rendered - The item is in the page; decorate it here.
 * @fires qc-item-response-changed - The candidate changed an answer.
 * @fires qc-item-outcomes-changed - Response processing applied outcomes, with their final values.
 * @fires qc-item-feedback-show - Feedback is about to show. Cancelable: `preventDefault()` keeps it hidden so you can show `detail.element`'s content yourself. `detail` is `{ kind, identifier, outcomeIdentifier, element, item }`.
 * @fires qc-item-feedback-hidden - Feedback that was shown is hidden again: its condition turned false, or the candidate closed the modal. Not sent for feedback you took over. `detail` as for `qc-item-feedback-show`.
 * @fires qc-item-rubric-place - Instructions (a rubric block with the class `qti-rubric-discretionary-placement`) are about to be placed above the question. Cancelable: `preventDefault()` keeps the block where it is. `detail` is `{ className, element }`.
 * @fires qc-item-stimulus-place - A stimulus (`qti-assessment-stimulus-ref`) is about to be loaded into the item, once per reference. Cancelable: `preventDefault()` and place the text yourself.
 * @fires qc-item-attempt-ended - A counted attempt ended and its outcomes are final (`{ item, numAttempts, completionStatus }`).
 *
 * ```html
 * <qti-item view="scorer">
 *   <item-container item-url="./path/to/item.xml"></item-container>
 * </qti-item>
 * ```
 */

/** @public */
export class QtiItem extends ItemViewMixin(DeliveryOptionsMixin(LitElement)) {
  @state()
  @provide({ context: computedItemContext })
  public computedContext: ComputedItemContext;
  protected assessmentItem?: QtiAssessmentItem;

  /**
   * Provided so that descendants (e.g. `<item-container>`) can read the QTI runtime
   * context for standalone item delivery, including the optional shuffle `seed`.
   */
  @state()
  @provide({ context: qtiContext })
  public qtiContext: QtiContext = {
    QTI_CONTEXT: {
      testIdentifier: '',
      candidateIdentifier: '',
      environmentIdentifier: 'default'
    }
  };

  /**
   * Applies scores from a backend or a human scorer, in the shape `qc-item-outcomes-changed` sends
   * (`[{ identifier, value }]`), so a result goes back in unchanged. The item publishes once. Before
   * the item has loaded there is nothing to set: it warns and does nothing.
   */
  public setOutcomes(outcomes: readonly { identifier: string; value: string | string[] | null | undefined }[]): void {
    if (!this.assessmentItem) {
      console.warn('[qti-item] setOutcomes: the item has not loaded yet; nothing was set.');
      return;
    }
    this.assessmentItem.setOutcomes(outcomes);
  }

  // Store event handlers as instance properties
  #onItemContextChanged = this.#handleItemContextChanged.bind(this);
  #onAssessmentItemConnected = this.#handleAssessmentItemConnected.bind(this);

  constructor() {
    super();
    this.addEventListener('qti-item-context-updated', this.#onItemContextChanged);
    this.addEventListener('qti-assessment-item-connected', this.#onAssessmentItemConnected);
  }

  #handleItemContextChanged(e: CustomEvent<{ itemContext: ItemContext }>) {
    this.#updateItemVariablesInTestContext(e.detail.itemContext.identifier, e.detail?.itemContext?.variables || []);
  }

  #handleAssessmentItemConnected(e: CustomEvent<QtiAssessmentItem>) {
    const fullVariables = (e.detail as any)._context.variables;
    this.assessmentItem = e.detail;
    this.computedContext =
      this.computedContext?.identifier === this.assessmentItem.identifier
        ? { ...this.computedContext, title: this.assessmentItem.title }
        : ({
            identifier: this.assessmentItem.identifier,
            title: this.assessmentItem.title,
            adaptive: this.assessmentItem.getAttribute('adaptive')?.toLowerCase() === 'true' || false,
            variables: fullVariables
          } as ComputedItemContext);
    this.#updateItemVariablesInTestContext(this.assessmentItem.identifier, fullVariables || []);
  }

  #updateItemVariablesInTestContext(
    identifier: string,
    variables: readonly VariableDeclaration<string | string[] | null>[]
  ): void {
    const rawscore = variables?.find(vr => vr.identifier == 'SCORE')?.value;
    const score = parseFloat(rawscore?.toString());
    const completionStatus = variables?.find(v => v.identifier === 'completionStatus')?.value;

    const correct = score !== undefined && !isNaN(score) && score > 0;
    const incorrect = score !== undefined && !isNaN(score) && score <= 0;
    const completed = completionStatus === 'completed';
    this.computedContext = {
      ...this.computedContext,
      identifier,
      correct,
      incorrect,
      completed,
      variables
    };
  }

  override render() {
    return html`<slot></slot>`;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('qti-item-context-changed', this.#onItemContextChanged);
    this.removeEventListener('qti-assessment-item-connected', this.#onAssessmentItemConnected);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-item': QtiItem;
  }
}
