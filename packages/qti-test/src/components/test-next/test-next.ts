import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { watch } from '@qti-components/utilities';
import { computedContext } from '@qti-components/base';
import { navigationRules } from '@qti-components/delivery';

import * as styles from '../styles';
import { dispatchPublic } from '../../public-events';
import { activeTestPart, itemsInOrder } from '../../computed-tree';
import { testHostContext } from '../../internal/test-host.context';

import type { ComputedContext, ComputedItem } from '@qti-components/base';
import type { TestHost } from '../../internal/test-host.context';

/**
 * Represents a custom element for navigating to the next test item.
 *
 * @remarks
 * Disabled on the last item of the part, and, in a linear part with individual submission, while
 * the current item's answer may not be submitted (`allow-skipping="false"` with no answer,
 * `validate-responses` with an invalid one). In that part Next ends the attempt the candidate did not
 * end and leaves the item for good (implementation guide §4.1); the score never holds it back.
 *
 * @example
 * ```html
 * <test-next></test-next>
 * ```
 *
 * @csspart button - The control's box, painted from the `--button-*` slots (the filled look).
 * @cssprop --button-size - Height of the control.
 * @cssprop --button-border-radius - Corners of the control.
 * @cssprop --button-primary-background-color - Fill of the filled control.
 * @cssprop --button-primary-color - Text of the filled control.
 * @cssprop --button-primary-hover-background-color - Fill of the filled control on hover.
 * @cssprop --button-primary-active-background-color - Fill of the filled control while pressed.
 * @cssprop --button-background-color - Fill of the control, under the filled look.
 * @cssprop --button-color - Text of the control, under the filled look.
 * @cssprop --button-border-color - Border of the control, under the filled look.
 * @cssprop --button-hover-background-color - Fill on hover, under the filled look.
 * @cssprop --button-active-background-color - Fill while pressed, under the filled look.
 */

/** @public */
export class TestNext extends LitElement {
  /** @internal */
  @property({ type: Boolean, reflect: true, attribute: 'disabled' })
  public _internalDisabled = true;

  @consume({ context: computedContext, subscribe: true })
  protected computedContext: ComputedContext;

  #sectionItems: ComputedItem[];
  #itemIndex: number;
  /** The adaptive section whose CAT session goes on after the current item, or null. */
  #adaptiveSection: string | null = null;

  /** @internal The test, asked whether a CAT engine may still select an item after this one. */
  @consume({ context: testHostContext })
  protected testHost?: TestHost;

  /** @internal */
  @watch('computedContext')
  _handleTestElementChange(_oldValue: ComputedContext, newValue: ComputedContext) {
    if (newValue) {
      this.requestUpdate();
    }
  }

  static override styles = [styles.button, styles.buttonPrimary];
  #internals: ElementInternals;

  constructor() {
    super();

    this.#internals = this.attachInternals();
    /** @internal The analyzer reads this as a public `role` field; it is not one. */
    this.#internals.role = 'button';
    /** @internal The analyzer reads this as a public `ariaLabel` field; it is not one. */
    this.#internals.ariaLabel = 'Next item';

    this.addEventListener('click', e => {
      e.preventDefault();
      if (this._internalDisabled) return;
      const next = this.#sectionItems[this.#itemIndex + 1];
      if (next) this._requestItem(next.instance);
      // The last item a CAT engine gave: the engine selects the next one in its adaptive section.
      else if (this.#adaptiveSection)
        dispatchPublic(this, 'qc-test-navigate', { type: 'section', id: this.#adaptiveSection });
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#checkDisabled();
  }

  override willUpdate(_changedProperties: Map<string | number | symbol, unknown>) {
    this.#checkDisabled();
  }

  #checkDisabled() {
    const testPart = activeTestPart(this.computedContext);
    if (!testPart) return;
    // Derived here, not only in willUpdate: connectedCallback runs this before the first update,
    // and the context can already have arrived then (a test-next added to a running test).
    this.#sectionItems = itemsInOrder(testPart);
    this.#itemIndex = this.#sectionItems.findIndex(item => item.active);
    const currentItem = this.#sectionItems?.[this.#itemIndex];
    const current = currentItem?.rules;
    // After the last item a CAT engine gave, the engine may still select more.
    this.#adaptiveSection = currentItem ? (this.testHost?.continuesAdaptively(currentItem.instance) ?? null) : null;
    // In a linear individual part Next ends the attempt and leaves the item for good, so it waits
    // while the item's responses may not be submitted (`allow-skipping`, `validate-responses`).
    const { mayGoNext } = navigationRules({
      navigationMode: testPart.navigationMode,
      submissionMode: testPart.submissionMode,
      index: this.#itemIndex,
      count: (this.#sectionItems?.length ?? 0) + (this.#adaptiveSection ? 1 : 0),
      current: { maySubmit: current?.maySubmit ?? true, interactive: current?.interactive ?? false }
    });
    this._internalDisabled = !this.computedContext || !mayGoNext;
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
    'test-next': TestNext;
  }
}
