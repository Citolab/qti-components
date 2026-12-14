import { createContext } from '@lit/context';

/** @public */
export type ValidationDisplayMode = 'inline' | 'native' | 'both' | 'none';

/**
 * The delivery options, as everything inside `qti-test` or `qti-item` reads them: what a delivery
 * environment decides across items (`plans/host-api.md` → Delivery options).
 *
 * ── Where they come from ──────────────────────────────────────────────────────────────────────
 *
 * 1. **Attributes on `qti-test` or `qti-item`**, for real delivery. Each option is an attribute
 *    with a reflecting property (`DeliveryOptionsMixin`), and the element provides this context
 *    built from them. `configContext` on the element is a view: reading it builds the object,
 *    assigning it sets the attributes for the keys passed (`undefined` removes one) and keeps the
 *    rest.
 *
 *        <qti-test src="…" disable-at-max-choices validation-display-mode="none"></qti-test>
 *
 * 2. **On one interaction, directly**: the development-time route, and the reason
 *    `Interaction.configContext` is public. An interaction has to work standalone, so in a story
 *    or a spec there is usually no provider above it:
 *
 *        html`<qti-order-interaction .configContext=${{ allowReorder: false }}>…`
 *
 *    Where a provider does exist it wins on its next emit, because `@consume` writes that field.
 *
 * @lit/context resolves to the nearest provider, so a `qti-item` inside a `qti-test` replaces the
 * test's options for its item; it does not merge with them.
 *
 * Keys that are no attribute (`reportValidityAfterScoring`, the corrections package's options)
 * pass through the view as given.
 *
 * Note what is NOT here. Options an item author chooses per question are attributes on the
 * interaction (`auto-size-dropzones`, `max-associations`, `disable-animations`); options only a
 * developer chooses are mixin factory arguments or method overrides. `interactionContext` and
 * `dragDropContext` publish derived state (what a choice IS, what a drop HOLDS), never
 * configuration.
 *
 * @public
 */
export interface ConfigContext {
  /**
   * Optional category label for info items, used for reporting or display purposes.
   * Example: "General Information", "Instructions".
   */
  infoItemCategory?: string;

  /**
   * When interactions report their validity after scoring. Absent: when the candidate ends an
   * attempt (End Attempt, Next in a linear individual part). `false`: never. `true`: also after a
   * response change scored in the background and at a time-up.
   * @deprecated Honoured until 11. Validity reports when an attempt ends;
   * `validationDisplayMode: 'none'` hides it.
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
   * `disable-at-max-choices`: if true, disables the remaining choices once an interaction reaches
   * its maximum. Applies to both choice-based and drag/drop interactions. Defaults to false: QTI
   * lets the candidate go over the maximum and reports it with the max-selections message.
   */
  disableAtMaxChoices?: boolean;

  /** @deprecated Use `disableAtMaxChoices` (`disable-at-max-choices`); accepted until 11. */
  disableAfterMaxReached?: boolean;

  /**
   * If false, chips already placed in a drop target cannot be reordered or moved between targets in
   * drag/drop sortable interactions (order, match, gap-match). Defaults to true. A per-interaction
   * `allowReorder` property overrides this.
   */
  allowReorder?: boolean;

  /** @deprecated Use `disableAtMaxChoices` (`disable-at-max-choices`); accepted until 11. */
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

  /** `pci-sandbox`: `pciIframe.sandbox` as an attribute; the view gives both. */
  pciSandbox?: string;

  /** `pci-allow`: `pciIframe.allow` as an attribute; the view gives both. */
  pciAllow?: string;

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

/** @internal */
export const configContext = createContext<Readonly<ConfigContext>>(Symbol('configContext'));
