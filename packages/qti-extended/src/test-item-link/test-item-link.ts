import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';

import { controlStyles as styles } from '@qti-components/test/plugin-api';
import { dispatchPublic } from '@qti-components/test/plugin-api';

/**
 * A button that takes the candidate to an item: a click sends `qc-test-navigate`
 * `{ type: 'item', id }`, which the test handles (a linear part may refuse). For numbered navigation
 * in a stamp template: `<test-item-link item-id="{{ item.instance }}">` inside a `repeat`
 * over `activeTestpart.items`. It looks like the other test controls; its content is the label.
 *
 * A host that limits which items the candidate may open from its own list sets `disabled` per link,
 * `?disabled="{{ … }}"` in the template: a click then goes nowhere, and the link looks and
 * announces itself disabled like the other test controls.
 * @customElement test-item-link
 * @attr item-id - The item instance to go to (`ComputedItem.instance`: the item-ref identifier, `item-3#2` for a `with-replacement` clone).
 * @attr disabled - Reflected: a click does not go to the item.
 * @slot - The label.
 * @csspart button - The control's box, painted from the `--button-*` slots (the neutral look).
 *
 * @public
 */
export class TestItemLink extends LitElement {
  static override styles = styles.button;

  @property({ type: String, attribute: 'item-id' })
  private itemId: string = null;

  @property({ type: Boolean, reflect: true }) disabled = false;

  constructor() {
    super();
    this.addEventListener('click', event => {
      if (this.disabled) {
        event.preventDefault();
        return;
      }
      this._requestItem(this.itemId);
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'button');
  }

  protected override updated(): void {
    this.setAttribute('aria-disabled', String(this.disabled));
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
    'test-item-link': TestItemLink;
  }
}
