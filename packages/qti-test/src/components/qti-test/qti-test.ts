import { ContextProvider, provide } from '@lit/context';
import { html, LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';

import { qtiContext } from '@qti-components/base';
import { DeliveryOptionsMixin, SHARED_DELIVERY_OPTIONS } from '@qti-components/base/internal';

import { testHostContext } from '../../internal/test-host.context';
import { TestNavigationMixin, TestViewMixin } from '../../mixins';
import { TestBaseMixin } from '../../mixins/test-base';
import { TestProcessingMixin } from '../../mixins/test-processing.mixin';
import { TestStateMixin } from '../../mixins/test-state.mixin';

import type { PropertyValues } from 'lit';
import type { QtiContext } from '@qti-components/base';
import type { IQtiTest } from '../../types/iqti-test';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiAssessmentItemRef } from '../qti-assessment-item-ref/qti-assessment-item-ref';

/**
 * `<qti-test>` is a custom element designed for rendering and interacting with QTI (Question and Test Interoperability) tests.
 *
 * This component leverages several mixins to provide functionality for loading, navigating, processing, and displaying QTI test assessments.
 *
 * ### Example Usage
 *
 * Minimal example including navigation:
 *
 * ```html
 * <qti-test src="./path/to/assessment.xml">
 *  <test-navigation>
 *    <test-container></test-container>
 *    <nav class="flex">
 *      <test-prev></test-prev>
 *      <test-next></test-next>
 *    </nav>
 *  </test-navigation>
 * </qti-test>
 * ```
 *
 * Use the following file structure
 * A qti-test loads a QTI3.0 assessmenttest.xml file from a package folder.
 *
 * ```plaintext
 * Root/
 * ├── index.html
 * └── /assets/api/examples/
 *     ├── assessmenttest.xml
 *     └── imsmanifest.xml
 *
 * ```
 *
 * ### Test components
 *
 * Use test components inside the qti-test component for added functionality.
 * ### Test next
 * `<test-next> | TestNext`
 *
 * ### Test prev
 *
 * `<test-prev> | TestPrev`
 * ### Test components
 *
 * You can use normal class names to style the elements.
 * And you can use the `test-prev` and `test-next` elements to navigate through the test.
 *
 * The test starts by itself once it has loaded and its `state` has settled: on `start-at`, else on
 * the saved position, else on the first item the candidate can reach. Do not navigate on load.
 *
 * @attr navigate - The unit the test pages by: `item` (default) or `section`. `null` (do not start) is deprecated.
 * @attr start-at - The item-ref to start on, a deep link; wins over the saved position, except in a linear test part.
 * @attr validation-display-mode - Delivery option: where a validity message shows, `inline` (default), `native`, `both` or `none`.
 * @attr disable-at-max-choices - Delivery option: disable the remaining choices once `max-choices` is reached.
 * @attr allow-reorder - Delivery option: `true` or `false`, let a placed chip be moved to another position (unset: per interaction).
 * @attr inline-choice-prompt - Delivery option: the empty option's label in an inline choice (default `select`).
 * @attr inline-choice-autosize - Delivery option: `true` (default) or `false`, size an inline choice to its widest option.
 * @attr info-item-category - Delivery option: items with this category are not numbered as questions.
 * @attr pci-sandbox - Delivery option: the `sandbox` attribute of every portable custom interaction's iframe.
 * @attr pci-allow - Delivery option: the `allow` attribute (permissions policy) of every portable custom interaction's iframe.
 * @attr timing-save-interval - Delivery option: with time limits, save the time spent every this many seconds (default 10).
 * @attr pause-when-hidden - Delivery option: with time limits, stop the time while the page is hidden.
 * @event qc-test-transform - The test XML is loaded and not rendered yet. Change it through `detail.transformer`; `detail.waitUntil(promise)` holds the rendering for work that takes time. Every listener's changes count. Add the listener before the test loads, where you set `src`.
 * @event qc-item-transform - The same for each item, every time it loads, with its item-ref in `detail.itemRef`.
 * @event qc-test-loaded - The test XML is parsed: its structure and declarations are known. `detail` is the `qti-assessment-test`.
 * @event qc-test-navigation-started - A navigation began; show a spinner. `detail` is `{ type, id }`.
 * @event qc-test-navigated - A navigation succeeded and its items are rendered.
 * @event qc-test-navigation-failed - A navigation was refused (in a linear part; `details.itemId` is the item kept) or an item did not load.
 * @event qc-test-time-up - A `max-time` ran out without `allow-late-submission`: the item on screen is scored as it stood (in a simultaneous part, the items under the limit are submitted) and every item session under it is closed. Sent once per limit, and again after restoring a state whose time was up. Submitting is the host's.
 * @event qc-test-items-skipped - A pre-condition or branch rule passed over items.
 * @event qc-test-end-reached - A linear test has no next item.
 * @event qc-test-submitted - `submit()` finished; the test outcomes are final.
 * @event qc-item-rendered - An item is in the page; decorate it here. In a test the item-ref id and the stored values follow in the same task: read `assessmentItemRefId` in a microtask, and write values through the test.
 * @event qc-item-response-changed - The candidate changed an answer.
 * @event qc-item-outcomes-changed - Response processing applied outcomes, with their final values.
 * @event qc-item-attempt-ended - A counted attempt ended; its outcomes are final. Not sent for a run that does not count, nor for `setOutcomes()`. An item of a simultaneous part that was never rendered gets none: `qc-test-part-submitted` covers it.
 * @event qc-item-feedback-show - Feedback is about to show. Cancelable: `preventDefault()` keeps it hidden so you can show `detail.element`'s content yourself. `detail` is `{ kind, identifier, outcomeIdentifier, element, item }`.
 * @event qc-item-feedback-hidden - Feedback that was shown is hidden again: its condition turned false, or the candidate closed the modal. Not sent for feedback you took over. `detail` as for `qc-item-feedback-show`.
 * @event qc-item-rubric-place - Instructions (a rubric block with the class `qti-rubric-discretionary-placement`) are about to be placed above the question. Cancelable: `preventDefault()` keeps the block where it is. `detail` is `{ className, element }`.
 * @event qc-item-stimulus-place - A stimulus (`qti-assessment-stimulus-ref`) is about to be loaded into its item, once per reference. Cancelable: `preventDefault()` and place the text yourself; the test does not wait for it.
 * @event qc-test-state-changed - The candidate's persistable state changed. `detail` is a `QtiTestState`; assign it back to `state` to resume.
 * @event qc-test-part-submitted - A test part with simultaneous submission was submitted by `submit()`: each item the candidate opened has its one attempt and a closed session. `detail` is `{ testPart, items }` (the item-refs whose attempt ended; `[]` when none was opened). Sent once per part, also when no item was opened, and the state then lists the part in `submittedParts`. Sent before the test's outcome processing.
 * @event qc-test-state-refused - A value assigned to `state` is not a version 1 `QtiTestState`, or a promised state rejected, and was ignored; the test goes on without it. `detail` is `{ message, state }`. Sent once the test has loaded.
 * @event qti-test-context-updated - Deprecated: listen to `qc-test-state-changed` to persist a session. `detail` is the full test context, including declaration metadata and the answer key. Removed in the next major.
 */

/** @public */
export class QtiTest extends TestNavigationMixin(
  TestViewMixin(TestProcessingMixin(TestStateMixin(TestBaseMixin(DeliveryOptionsMixin(LitElement)))))
) {
  // TODO: Properly implement IQtiTest interface
  // export class QtiTest extends TestLoaderMixin(TestNavigationMixin(TestViewMixin(TestBase))) {

  /** Tells the components inside that something they read from the test changed (see `src`). */
  #hostProvider: ContextProvider<typeof testHostContext>;

  constructor() {
    super();
    // The components inside find their test through this, across shadow roots (see TestHost).
    this.#hostProvider = new ContextProvider(this, { context: testHostContext, initialValue: this });
  }

  /**
   * URL of the `assessmentTest` XML. Changing it loads another test into the `test-container`
   * inside. Relative URLs resolve against the page, and the items' `href`s against the test.
   *
   * `test-url` on `test-container` is the deprecated name for this, kept until 11; when both are
   * set, `src` wins.
   */
  @property({ type: String })
  public src: string | null = null;

  /**
   * Your own per-item fields, by item-ref `identifier` (or a clone's instance, `item-3#2`): each
   * `computedContext` item carries them as given under `data`, without the identifier, and so does
   * every view of it a plugin derives. They never replace a field the test, the item or the
   * candidate's state gives, whatever its name; a stamped template reads
   * `activeItem.data.<field>`. Replace the array to change it: an in-place change is not seen.
   *
   * `test-navigation.initContext` is the deprecated name for this, kept until 11.
   */
  @property({ attribute: false })
  public itemData: { identifier: string; [field: string]: unknown }[] = [];

  /**
   * Set by `test-navigation` (`TestHost.setSolutionState`): enters or leaves an item's solution
   * state. Internal; not host API.
   * @internal
   */
  declare setSolutionState?: ((show: boolean, itemRefId: string) => string | null) | null;

  /**
   * Enters (`show` true) or leaves the solution state of the current item, or of the item-ref
   * `itemId`, as QTI defines it (info model §2.2.1, §2.3, §7.19): only a closed item whose
   * `show-solution` is true enters it, and it holds while the candidate goes to other items and
   * back. `show-solution` only allows this; nothing enters the state by itself. Anything else, or a
   * test without `<test-navigation>`, is refused with a warning and changes nothing.
   */
  public showSolution(show: boolean, itemId?: string): void {
    const itemRefId = itemId ?? this.sessionContext?.navItemRefId;
    const refusal = !itemRefId
      ? 'no item is on screen and no itemId was given.'
      : this.setSolutionState
        ? this.setSolutionState(show, itemRefId)
        : 'the item sessions are kept by <test-navigation>, which this test does not have.';
    if (refusal) console.warn(`qti-test.showSolution(${show}) refused: ${refusal}`);
  }

  /**
   * The rendered item of the item-ref `identifier` (or a clone's instance, `item-3#2`), or
   * `undefined` when that item is not on screen or the test has no such item-ref. Read its
   * `variables`, or lock it with `disabled`; write outcomes through `setOutcomes(outcomes,
   * identifier)`, which also reaches an item that is not on screen.
   */
  public item(identifier: string): QtiAssessmentItem | undefined {
    return (
      this._testElement?.querySelector<QtiAssessmentItemRef>(
        `qti-assessment-item-ref[identifier="${CSS.escape(identifier)}"]`
      )?.assessmentItem ?? undefined
    );
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    // The provided value is this element, whose identity never changes: force the notification.
    if (changed.has('src') || changed.has('itemData')) this.#hostProvider.setValue(this, true);
  }

  /** Items with this category are not numbered as questions. */
  @property({ attribute: 'info-item-category', reflect: true })
  public infoItemCategory: string | undefined;

  /** With time limits: every how many seconds the time spent is saved (default 10; 0 only when hidden). */
  @property({ type: Number, attribute: 'timing-save-interval', reflect: true })
  public timingSaveInterval: number | undefined;

  /** With time limits: stop the time while the page is hidden. */
  @property({ type: Boolean, attribute: 'pause-when-hidden', reflect: true })
  public pauseWhenHidden: boolean | undefined;

  protected get deliveryOptionNames(): readonly string[] {
    return [...SHARED_DELIVERY_OPTIONS, 'infoItemCategory', 'timingSaveInterval', 'pauseWhenHidden'];
  }

  /**
   * Who is taking which test, and the optional shuffle `seed`. Provided here, at the test, so
   * everything inside reads one value: the test-container shuffling the item order, the test
   * shuffling interactions as it navigates, and the expressions that read `QTI_CONTEXT`.
   *
   * Pass the same `seed` when resuming a session, or the order comes back different. Replace the
   * object, do not mutate it: an in-place change does not notify the components inside.
   *
   * `test-navigation.qtiContext` is an alias of this.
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
   * Renders the component's template.
   * Provides a default `<slot>` for content projection.
   */
  override async connectedCallback(): Promise<void> {
    super.connectedCallback();
    await this.updateComplete;
    this.dispatchEvent(new CustomEvent('qti-test-connected', { detail: this }));
  }

  override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-test': QtiTest;
  }
}
