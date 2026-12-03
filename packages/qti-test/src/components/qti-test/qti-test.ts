import { ContextProvider, provide } from '@lit/context';
import { html, LitElement } from 'lit';
import { property, state } from 'lit/decorators.js';

import { configContext, qtiContext } from '@qti-components/base';

import { testHostContext } from '../../internal/test-host.context';
import { TestNavigationMixin, TestViewMixin } from '../../mixins';
import { TestBaseMixin } from '../../mixins/test-base';
import { TestProcessingMixin } from '../../mixins/test-processing.mixin';
import { TestStateMixin } from '../../mixins/test-state.mixin';

import type { PropertyValues } from 'lit';
import type { ConfigContext, QtiContext } from '@qti-components/base';
import type { IQtiTest } from '../../types/iqti-test';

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
 * @event qc-test-state-changed - The candidate's persistable state changed. `detail` is a `QtiTestState`; assign it back to `state` to resume.
 * @event qc-test-part-submitted - A test part with simultaneous submission was submitted by `submit()`: each item the candidate opened has its one attempt and a closed session. `detail` is `{ testPart, items }` (the item-refs whose attempt ended). Sent before the test's outcome processing.
 * @event qc-test-state-refused - A value assigned to `state` is not a version 1 `QtiTestState`, or a promised state rejected, and was ignored; the test goes on without it. `detail` is `{ message, state }`. Sent once the test has loaded.
 * @event qti-test-context-updated - Deprecated: listen to `qc-test-state-changed` to persist a session. `detail` is the full test context, including declaration metadata and the answer key. Removed in the next major.
 */

export class QtiTest extends TestNavigationMixin(
  TestViewMixin(TestProcessingMixin(TestStateMixin(TestBaseMixin(LitElement))))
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

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    // The provided value is this element, whose identity never changes: force the notification.
    if (changed.has('src')) this.#hostProvider.setValue(this, true);
  }

  @state()
  @provide({ context: configContext })
  public configContext: ConfigContext = {};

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
