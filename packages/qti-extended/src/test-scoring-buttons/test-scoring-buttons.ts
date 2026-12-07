import { html, LitElement, nothing } from 'lit';
import { consume } from '@lit/context';
import { property } from 'lit/decorators.js';
import { prepareTemplate } from '@heximal/templates';
import { computedContext } from '@citolab/qti-components/qti-base';
import { activeItem as activeItemOf, dispatchPublic } from '@citolab/qti-components/qti-test/plugin-api';

import type { TemplateFunction } from '@heximal/templates';
import type { OutcomeVariable } from '@citolab/qti-components/qti-base';
import type { ComputedContext } from '@citolab/qti-components/qti-base';

/**
 * @customElement test-scoring-buttons
 * @public
 */
export class TestScoringButtons extends LitElement {
  @property({ type: String, attribute: 'view' }) view = ''; // is only an attribute, but this is here because.. react
  @property({ type: Boolean }) disabled: boolean = false;
  myTemplate: TemplateFunction | null = null;

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const templateElement = this.querySelector<HTMLTemplateElement>('template');
    if (!templateElement) {
      this.myTemplate = null;
      return;
    }
    this.myTemplate = prepareTemplate(templateElement);
  }

  @consume({ context: computedContext, subscribe: true })
  protected computedContext?: ComputedContext;

  #changeOutcomeScore(value: number) {
    dispatchPublic(this, 'qc-test-set-outcomes', {
      outcomes: [{ identifier: 'SCORE', value: String(value) }],
      // The item instance: a clone is `item-3#2`.
      itemId: activeItemOf(this.computedContext)?.instance
    });
  }

  override render() {
    const activeItem = activeItemOf(this.computedContext);

    if (!activeItem || !activeItem.variables) return html``;

    const maxScore = activeItem.variables.find(vr => vr.identifier == 'MAXSCORE')?.value;
    const scoreOutcome = activeItem.variables.find(vr => vr.identifier == 'SCORE') as OutcomeVariable;

    const score = scoreOutcome?.value;

    // From `external-scored` on the item's SCORE declaration (QTI), never from host data.
    const disabled = activeItem.externalScored !== 'human';

    if (!maxScore || !scoreOutcome) return nothing;
    const scores = [...Array(Number(maxScore) + 1).keys()];

    return html`${this.myTemplate ? this.myTemplate({ scores, score, disabled }) : nothing}`;
  }

  constructor() {
    super();
    this.addEventListener('click', e => {
      const target = e.target as HTMLInputElement;
      const value = parseFloat(target.value);
      if (target.tagName === 'INPUT') {
        this.#changeOutcomeScore(value);
      }
    });

    // return maxScore
    //   ? html`
    //       <form part="form">
    //         ${[...Array(Number(maxScore) + 1).keys()].map(itemIndex => {
    //           const identifier = `scoring-buttons${itemIndex}${activeItem.identifier}`;
    //           return html` <input
    //               part="input"
    //               type="radio"
    //               ?disabled=${this.disabled}
    //               .checked=${itemIndex === Number(score)}
    //               @change=${() => this._changeOutcomeScore(itemIndex)}
    //               id=${identifier}
    //               name=${`scoring-buttons-${activeItem.identifier}`}
    //               value=${itemIndex}
    //             />

    //             <label part="label" for=${identifier}>${itemIndex}</label>`;
    //         })}
    //       </form>
    //       <slot></slot>
    //     `
    //   : nothing;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-scoring-buttons': TestScoringButtons;
  }
}
