import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { computedContext } from '@qti-components/base';
import { watch } from '@qti-components/utilities';

import * as styles from '../styles';
import { dispatchPublic } from '../../public-events';
import { activeTestPart, itemsInOrder } from '../../computed-tree';

import type { ComputedContext, ComputedItem } from '@qti-components/base';

/** The identifier of the item-ref an element is stamped into (`<template item-ref>`), looking out through shadow roots. */
const itemRefOf = (element: Element): string | undefined => {
  const itemRef = element.closest('qti-assessment-item-ref');
  if (itemRef) return itemRef.getAttribute('identifier') ?? undefined;
  const root = element.getRootNode();
  return root instanceof ShadowRoot ? itemRefOf(root.host) : undefined;
};

/**
 * A button that ends the attempt of an item: its response is processed, `numAttempts` goes up and
 * feedback is shown as the item's session control allows. It dispatches `qc-test-end-attempt`,
 * which `<test-navigation>` handles.
 *
 * Put it inside `<test-navigation>`, either in the toolbar, where it ends the attempt of the item on
 * screen, or in the `<template item-ref>`, where each item gets its own and it ends the attempt of
 * that item: with `<qti-test navigate="section">` every item of the section is on screen, each with
 * its own button. Give it an `item` (an item-ref identifier) to end the attempt of that item instead,
 * wherever the button sits.
 *
 * It is `disabled` by its item's session (`computedContext` item `rules`): when the item is not
 * interacting (its attempts used, a completed adaptive item, or passed in a linear part), when no
 * attempt is left, or while its responses may not be submitted (`allow-skipping="false"` with no
 * answer, `validate-responses` with an invalid one). The score never disables it: a right answer
 * leaves the attempts `max-attempts` gives (decided 2026-11-27). In a part with simultaneous
 * submission it is always disabled: `submit()` ends every attempt of the part at once (roadmap 1, T6).
 *
 * @slot - The label.
 * @attr require-answer - Deprecated, honoured until 11: use `allow-skipping="false"` / `validate-responses="true"` on the item's `qti-item-session-control`. Also disabled while the response is invalid or still the default, whatever the item's session control says.
 * @attr item - The item-ref identifier whose attempt this button ends; without it, the item it is stamped into, or else the one on screen.
 * @attr disabled - Reflected: the item's attempt cannot be ended.
 *
 * @public
 */
export class TestEndAttempt extends LitElement {
  @consume({ context: computedContext, subscribe: true })
  @property({ attribute: false })
  protected computedContext: ComputedContext;

  /** @internal */
  @property({ type: Boolean, reflect: true, attribute: 'disabled' })
  public _internalDisabled = false;

  @property({ reflect: true }) item?: string;

  /**
   * Ends no attempt until the response is valid and not the default, whatever the item's `allow-skipping` says.
   * @deprecated Use `allow-skipping="false"` or `validate-responses="true"` on the item's
   * `qti-item-session-control`. Honoured until 11; warns once when switched on.
   */
  @property({ type: Boolean, reflect: true, attribute: 'require-answer' }) requireAnswer = false;

  #warnedRequireAnswer = false;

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
      if (!this._internalDisabled) {
        // An item of its own goes along, so the navigation ends that item's attempt and not the
        // one on screen; without one, the navigation takes the item on screen, as before.
        const itemId = this.#ownItem;
        dispatchPublic(this, 'qc-test-end-attempt', itemId ? { itemId } : {});
      }
    });
  }

  /** The item named by `item`, or else the item-ref it is stamped into. */
  get #ownItem(): string | undefined {
    return this.item || itemRefOf(this);
  }

  override willUpdate(_changedProperties: Map<string | number | symbol, unknown>) {
    if (_changedProperties.has('requireAnswer') && this.requireAnswer && !this.#warnedRequireAnswer) {
      this.#warnedRequireAnswer = true;
      console.warn(
        '[qti-components] `require-answer` on `<test-end-attempt>` is deprecated and will be removed in 11. ' +
          'Set `allow-skipping="false"` or `validate-responses="true"` on the item\'s `qti-item-session-control` instead.'
      );
    }
    this.#checkDisabled();
  }

  #checkDisabled() {
    const testParts = this.computedContext?.testParts;
    const ownItem = this.#ownItem;
    const testPart = activeTestPart(this.computedContext);
    if (!testParts || (!ownItem && !testPart)) return;
    // Its own item (an instance: a clone is `item-3#2`) wherever it is in the test, or else the item
    // on screen in the active part.
    const activeItem = ownItem
      ? testParts.flatMap(itemsInOrder).find(i => i.instance === ownItem)
      : itemsInOrder(testPart).find(item => item.active);

    if (!activeItem) {
      this._internalDisabled = false;
      return;
    }

    // A part with simultaneous submission ends every attempt when the part is submitted (QTI 3 info
    // model §2.8.2; decided 2026-12-01): nothing ends one before.
    const part = testParts.find(tp => itemsInOrder(tp).includes(activeItem));
    if (part?.submissionMode === 'simultaneous') {
      this._internalDisabled = true;
      return;
    }
    const rules = activeItem.rules;
    // `interactive && attemptsLeft` is `mayEndAttempt` in a part with individual submission; it also
    // covers `auto-score-items`, whose sessions stay open.
    const mayEnd = rules ? rules.interactive && rules.attemptsLeft && rules.maySubmit : fromSessionControl(activeItem);
    const answered = activeItem.valid !== false && !activeItem.isDefaultResponse;
    this._internalDisabled = !mayEnd || (this.requireAnswer && !answered);
  }

  override render() {
    return styles.control;
  }
}

/**
 * For a computed item without `rules` (a context a host built): the same QTI rules from its session
 * control, attempts and responses (`qti-item-session-control`, info model §7.19).
 */
function fromSessionControl(item: ComputedItem): boolean {
  const { maxAttempts = 1, allowSkipping = true, validateResponses = false } = item.sessionControl ?? {};
  const numAttempts = item.numAttempts || 0;
  const attemptsLeft = item.adaptive
    ? item.completionStatus !== 'completed'
    : maxAttempts === 0 || numAttempts < maxAttempts;
  const maySkip = allowSkipping || !item.isDefaultResponse;
  return attemptsLeft && maySkip && (!validateResponses || item.valid !== false);
}

declare global {
  interface HTMLElementTagNameMap {
    'test-end-attempt': TestEndAttempt;
  }
}
