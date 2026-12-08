import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { watch } from '@qti-components/utilities';
import { computedContext } from '@qti-components/base';
import { navigationRules } from '@qti-components/delivery';

import * as styles from '../styles';
import { dispatchPublic } from '../../public-events';
import { activeTestPart, itemsInOrder } from '../../computed-tree';

import type { ComputedContext, ComputedItem } from '@qti-components/base';

/**
 * Represents a custom element for navigating to the previous test item.
 *
 * @remarks
 * This element provides functionality for navigating to the previous test item.
 *
 * @example
 * ```html
 * <test-prev></test-prev>
 * ```
 */

/** @public */
export class TestPrev extends LitElement {
  /** @internal */
  @property({ type: Boolean, reflect: true, attribute: 'disabled' })
  public _internalDisabled = true;

  @consume({ context: computedContext, subscribe: true })
  private computedContext: ComputedContext;

  #sectionItems: ComputedItem[];
  #itemIndex: number;

  /** @internal */
  @watch('computedContext')
  _handleTestElementChange(_oldValue: ComputedContext, newValue: ComputedContext) {
    if (newValue) {
      this.requestUpdate();
    }
  }

  static override styles = styles.button;

  constructor() {
    super();

    this.addEventListener('click', e => {
      e.preventDefault();
      if (!this._internalDisabled) this._requestItem(this.#sectionItems[this.#itemIndex - 1].instance);
    });
  }

  override willUpdate(_changedProperties: Map<string | number | symbol, unknown>) {
    if (!this.computedContext) return;
    const testPart = activeTestPart(this.computedContext);
    if (!testPart) return;
    this.#sectionItems = itemsInOrder(testPart);
    this.#itemIndex = this.#sectionItems.findIndex(item => item.active);
    this.#checkDisabled();
  }

  #checkDisabled() {
    const testPart = activeTestPart(this.computedContext);
    // A linear part never goes back (implementation guide §4.1).
    const { mayGoPrevious } = navigationRules({
      navigationMode: testPart?.navigationMode ?? 'nonlinear',
      submissionMode: testPart?.submissionMode ?? 'individual',
      index: this.#itemIndex ?? -1,
      count: this.#sectionItems?.length ?? 0,
      current: { maySubmit: true, interactive: false }
    });
    this._internalDisabled = !this.computedContext || !mayGoPrevious;
  }

  protected _requestItem(identifier: string): void {
    dispatchPublic(this, 'qc-test-navigate', { type: 'item', id: identifier });
  }

  override render() {
    return styles.control;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-prev': TestPrev;
  }
}
