import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';

import { qtiTransformItem } from '@qti-components/transformers';

import { dispatchPublic } from '../../public-events';

import type { QtiAssessmentItem } from '../qti-assessment-item/qti-assessment-item';

/**
 * The detail of `qc-item-stimulus-place`: a stimulus an item refers to is about to be loaded.
 *
 * @public
 */
export interface StimulusPlaceDetail {
  /** The `identifier` of the `qti-assessment-stimulus-ref`: what `data-stimulus-idref` refers to. */
  identifier: string;
  /**
   * The stimulus file, resolved against the item's location: the URL we would load. Items that
   * share a text have the same `href`.
   */
  href: string;
  /**
   * The reference itself. `element.updateStimulusRef(target)` loads the text and places it in
   * `target`; `element.closest('qti-assessment-item')` is its item.
   */
  element: QtiAssessmentStimulusRef;
  /**
   * The identifier of the item that refers to the stimulus (empty outside an item). In a test this
   * is the item's own `identifier`, not its item-ref's (`assessmentItemRefId`).
   */
  item: string;
}

/**
 * Sent after `qc-item-stimulus-place`, for the test that loads the stimuli. `placedByHost` says a
 * host cancelled `qc-item-stimulus-place`: the test then only counts the reference as done.
 * Hosts that listened to this name move to `qc-item-stimulus-place`; it stays until 11.
 *
 * @internal
 */
export class QtiAssessmentStimulusRefConnectedEvent extends Event {
  public static eventName = 'qti-assessment-stimulus-ref-connected';
  constructor(
    public element: QtiAssessmentStimulusRef,
    public item: QtiAssessmentItem,
    public placedByHost = false
  ) {
    super(QtiAssessmentStimulusRefConnectedEvent.eventName, { bubbles: true, composed: true, cancelable: true });
  }
}

/**
 * A reference from an item to a stimulus (a shared text) in its own file. Where the text goes:
 * the element in the item with `data-stimulus-idref` equal to `identifier`; inside a test, the test
 * loads it once per `href` and, when the item has no such element, fills one the host put in the
 * test; or wherever a host that cancels `qc-item-stimulus-place` puts it.
 *
 * @customElement qti-assessment-stimulus-ref
 * @fires qc-item-stimulus-place - Cancelable: the stimulus is about to be loaded. `preventDefault()`
 *   and place it yourself. `detail`: `{ identifier, href, element, item }`.
 * @attr {string} title - Not read: QTI meant it for finding the stimulus in a repository.
 *
 * @public
 */
export class QtiAssessmentStimulusRef extends LitElement {
  /** The reference's identifier: an item element with `data-stimulus-idref` equal to it receives the text. */
  @property({ type: String }) identifier = '';
  /** The stimulus file; resolved against the item's location when the item was loaded from a URL. */
  @property({ type: String }) href = '';

  /**
   * Asks the host first (`qc-item-stimulus-place`), then the test (the internal event); when
   * neither takes it, loads the stimulus into the item's `data-stimulus-idref` element.
   */
  public override async connectedCallback(): Promise<void> {
    super.connectedCallback();
    // VERY important to wait for updateComplete to ensure that the stimulusRef is connected after item
    // for the test-navigation to correctly process everything in order
    await this.updateComplete;

    const item = this.closest<QtiAssessmentItem>('qti-assessment-item');

    const placedByHost = !dispatchPublic(
      this,
      'qc-item-stimulus-place',
      { identifier: this.identifier, href: this.href, element: this, item: item?.identifier ?? '' },
      true
    );

    const event = new QtiAssessmentStimulusRefConnectedEvent(this, item, placedByHost);
    this.dispatchEvent(event);
    if (placedByHost) return;

    const stimulusRef = item?.querySelector(`[data-stimulus-idref="${this.identifier}"]`);
    if (!event.defaultPrevented && stimulusRef) {
      await this.updateStimulusRef(stimulusRef);
    }
  }

  /**
   * Loads the stimulus and puts it in `stimulusRef`, replacing what was there: the whole
   * `qti-assessment-stimulus`, so the text keeps its language, with its paths resolved against the
   * stimulus file. A host that cancels `qc-item-stimulus-place` calls it with a place of its own.
   * @param stimulusRef - The element the stimulus goes into.
   */
  public async updateStimulusRef(stimulusRef: Element) {
    const stimulus = await qtiTransformItem()
      .load(this.href)
      .then(api => api.htmlDoc());
    // Place the whole qti-assessment-stimulus, not just its body: its `lang` is what the stimulus
    // content inherits its language from.
    const root = stimulus?.querySelector('qti-assessment-stimulus');
    if (root) {
      stimulusRef.innerHTML = '';
      stimulusRef.append(root);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-assessment-stimulus-ref': QtiAssessmentStimulusRef;
  }
}

declare module '../../public-events' {
  interface PublicItemEventMap {
    /**
     * Cancelable: a stimulus (`qti-assessment-stimulus-ref`) is about to be loaded into its item,
     * once per reference. `preventDefault()` and place the text yourself
     * (`detail.element.updateStimulusRef(target)`): a column of your own, once per `href`. Not
     * cancelled, the text goes where it does without a listener: the item's `data-stimulus-idref`
     * slot, or one the host put in the test.
     */
    'qc-item-stimulus-place': CustomEvent<StimulusPlaceDetail>;
  }
}
