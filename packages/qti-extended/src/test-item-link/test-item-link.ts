import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { controlStyles as styles } from '@citolab/qti-components/qti-test/plugin-api';
import { dispatchPublic } from '@citolab/qti-components/qti-test/plugin-api';

/**
 * A button that takes the candidate to an item: a click sends `qc-test-navigate`
 * `{ type: 'item', id }`, which the test handles (a linear part may refuse). For numbered navigation
 * in a stamp template: `<test-item-link item-id="{{ item.instance }}">` inside a `repeat`
 * over `activeTestpart.items`. It looks like the other test controls; its content is the label.
 * @customElement test-item-link
 * @attr item-id - The item instance to go to (`ComputedItem.instance`: the item-ref identifier, `item-3#2` for a `with-replacement` clone).
 * @slot - The label.
 *
 * @public
 */
export class TestItemLink extends LitElement {
  static override styles = styles.button;

  @property({ type: String, attribute: 'item-id' })
  private itemId: string = null;

  constructor() {
    super();
    this.addEventListener('click', () => this._requestItem(this.itemId));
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
