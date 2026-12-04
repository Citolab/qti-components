import { createContext } from '@lit/context';

export type ValidationDisplayMode = 'inline' | 'native' | 'both' | 'none';

/**
 * Configuration context for QTI components. Provides runtime options for assessment item and
 * interaction behavior.
 *
 * ── Three ways to set it, in the order you should reach for them ─────────────────────────────
 *
 * 1. **On a provider**, for real delivery. `qti-test` and `qti-item` both provide it, so setting
 *    `item.configContext = {…}` configures every interaction inside.
 *
 * 2. **On one interaction, directly** — the development-time route, and the reason
 *    `Interaction.configContext` is public:
 *
 *        orderInteraction.configContext = { allowReorder: false };
 *
 *    or, in a lit-html template, as a property binding — which lands before `connectedCallback`:
 *
 *        html`<qti-order-interaction .configContext=${{ allowReorder: false }}>…`
 *
 *    An interaction has to work standalone, so in a story or a spec there is usually no provider
 *    above it, and then nothing ever overwrites what you set. Where a provider DOES exist it wins on
 *    its next emit, because `@consume` writes that same field.
 *
 *    A `qti-config-test-provider` element used to exist for scoping config to a subtree. It is gone:
 *    it was test-only yet registered itself into every consumer's element registry via an unguarded
 *    `@customElement`, which threw whenever two copies of this package ended up in one module graph.
 *    Bind the property on each interaction instead, or provide from `qti-item`.
 *
 * There is no merging at any level: @lit/context resolves to the nearest provider and that object
 * replaces the ancestor's wholesale. A deeper provider therefore has to restate anything from above
 * that it still wants.
 *
 * Note what is NOT here. Options an item author chooses per question are attributes on the
 * interaction (`auto-size-dropzones`, `max-associations`, `disable-animations`); options only a
 * developer chooses are mixin factory arguments or method overrides. This context is for what a
 * delivery environment decides across items. `interactionContext` and `dragDropContext` are neither
 * — they publish derived state (what a choice IS, what a drop HOLDS), never configuration.
 */
export interface ConfigContext {
  /**
   * Optional category label for info items, used for reporting or display purposes.
   * Example: "General Information", "Instructions".
   */
  infoItemCategory?: string;

  /**
   * If true, calls reportValidity() on interactions after scoring to show validation feedback.
   * Used to trigger UI validation after a scoring event.
   */
  reportValidityAfterScoring?: boolean;

  /**
   * Controls how validation feedback is displayed by interactions:
   * - 'inline': render message in #validation-message (default behavior)
   * - 'native': use browser-native reportValidity popup behavior
   * - 'both': show both inline and native feedback
   * - 'none': keep validity state only, without visual feedback
   */
  validationDisplayMode?: ValidationDisplayMode;

  /**
   * If true, disables further user actions when an interaction reaches its configured maximum.
   * Applies to both choice-based and drag/drop interactions. Defaults to false: QTI lets the candidate
   * go over the maximum and reports it with the max-selections message.
   */
  disableAfterMaxReached?: boolean;

  /**
   * If false, chips already placed in a drop target cannot be reordered or moved between targets in
   * drag/drop sortable interactions (order, match, gap-match). Defaults to true. A per-interaction
   * `allowReorder` property overrides this.
   */
  allowReorder?: boolean;

  /**
   * If true, disables further selection in choice interactions after the maximum number of choices is reached.
   * @deprecated Legacy alias for choice interactions. Prefer disableAfterMaxReached.
   */
  disableAfterIfMaxChoicesReached?: boolean;

  /**
   * Optional prompt text to display in inline choice interactions when no option is selected.
   * Example: "Select an answer..."
   */
  inlineChoicePrompt?: string;

  /**
   * The inline choice interaction measures the widest option and sizes the trigger to match, so
   * choosing an option never changes the field's width. Defaults to true; set false to size the
   * field to the option shown.
   * When a `qti-input-width-*` class is present on the interaction, that class width always takes
   * precedence and autosizing is skipped regardless of this setting.
   */
  inlineChoiceAutosize?: boolean;

  /**
   * Attributes for the iframe every portable custom interaction runs in, read when the frame is created (a running PCI is
   * not reloaded when this changes). Set it on `qti-test` for every item of the test, or on `qti-item` for one item.
   * Absent, the frame has neither: it is same-origin with the page, as before.
   * - `sandbox`: the frame's `sandbox` attribute. `'allow-scripts'` gives the PCI an opaque origin, so its code cannot
   *   reach the host page's DOM, storage or cookies; the PCI still works, all its communication is postMessage. Without
   *   `allow-scripts` the PCI does not run at all. Note that an opaque origin never gets the camera or microphone, whatever
   *   `allow` says: a host that sandboxes cannot run a PCI that records.
   * - `allow`: the frame's permissions policy, e.g. `'microphone; autoplay'` (a PCI that records an answer). Without a
   *   sandbox the frame shares the page's origin and already gets what the page is allowed.
   * Example: `{ sandbox: 'allow-scripts' }` for PCIs from a source the host does not trust.
   */
  pciIframe?: { sandbox?: string; allow?: string };

  /**
   * `qti-test` only, in a test with `qti-time-limits`: every how many seconds the time spent is saved
   * (`qc-test-state-changed`), besides when the page is hidden. Defaults to 10; 0 saves only when
   * the page is hidden. A crash loses at most this much time.
   */
  timingSaveInterval?: number;

  /**
   * `qti-test` only, in a test with `qti-time-limits`: if true, the time stops while the page is
   * hidden (another tab, a minimised window), as it does while the page is closed. Defaults to
   * false: switching tabs does not stop the clock.
   */
  pauseWhenHidden?: boolean;
}

export const configContext = createContext<Readonly<ConfigContext>>(Symbol('configContext'));
