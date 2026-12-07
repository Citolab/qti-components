import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { controlStyles as styles } from '@citolab/qti-components/qti-test/plugin-api';
import { dispatchPublic } from '@citolab/qti-components/qti-test/plugin-api';

/**
 * A button that takes the candidate to a section: a click sends `qc-test-navigate`
 * `{ type: 'section', id }`, which the test handles (a linear part may refuse). For a section bar in
 * a stamp template: `<test-section-link section-id="{{ item.identifier }}">` inside a
 * `repeat` over `activeTestpart.sections`. It looks like the other test controls; its content is the
 * label.
 * @customElement test-section-link
 * @attr section-id - The identifier of the section to go to.
 * @slot - The label.
 *
 * @public
 */
export class TestSectionLink extends LitElement {
  static override styles = styles.button;

  @property({ type: String, attribute: 'section-id' })
  private sectionId: string = null;

  #requestItem(identifier: string) {
    dispatchPublic(this, 'qc-test-navigate', { type: 'section', id: identifier });
  }

  constructor() {
    super();
    this.addEventListener('click', () => this.#requestItem(this.sectionId));
  }

  override render() {
    return styles.control;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-section-link': TestSectionLink;
  }
}
