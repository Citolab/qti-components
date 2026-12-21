import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { property, state } from 'lit/decorators.js';
import { ContextConsumer } from '@lit/context';

import { Interaction } from '@qti-components/base';
import { itemContext } from '@qti-components/base/internal';
import {
  DragDropSlottedMixin,
  DragDropSlottedSortableMixin
} from '@qti-components/interactions-core/mixins/drag-drop-observables';

import styles from './qti-order-interaction-slots.styles';

import type { PropertyValueMap } from 'lit';
import type { ItemContext } from '@qti-components/base';

/**
 * The order interaction with a fixed slot per choice: the layout `qti-order-interaction` had before
 * 10.0. The candidate places the choices in numbered slots and may leave a slot open. An author or a
 * host picks it per item through the transform's element extension: the class `extend:slots` (which the host's item transform reads with `transformer.extendElementsWithClass()`) on
 * one `qti-order-interaction`, or `transformer.extendElementName('qti-order-interaction', 'slots')`
 * for every order in an item. Same response, bounds and vocabulary as `qti-order-interaction`.
 *
 * QTI: [3.2.10 Order](https://www.imsglobal.org/spec/qti/v3p0/impl#h.4n8gips6tlv4)
 *
 * @customElement qti-order-interaction-slots
 *
 * @attr {string} response-identifier - Required. Identifier of the bound response variable.
 * @attr {'horizontal'|'vertical'} [orientation=vertical] - Layout direction of the drop
 *   sequence. Unlike on `qti-choice-interaction`, QTI does not deprecate this for order.
 * @attr {boolean} [shuffle=false] - Requests choice shuffling. Applied by the transform
 *   pipeline (`qti-transformers`), not by this element.
 * @attr {number} min-choices - Fewest choices the candidate must order for a valid response
 *   (QTI 3 info model §5.97). Unset: every choice must be ordered, and `max-choices` is ignored.
 * @attr {number} max-choices - Most choices the candidate may order, with `min-choices`. Unset:
 *   all of them. `min-associations` and `max-associations` are not read on order.
 * @attr {string} data-min-selections-message - Message shown when fewer than `min-choices` are
 *   ordered.
 * @attr {string} data-max-selections-message - Message shown when more than `max-choices` are
 *   ordered.
 * @attr {boolean} [auto-size-dropzones=true] - Extension, not QTI. Sizes every drop target to
 *   the widest chip so placement does not reflow the layout. On by default: an order slot is a
 *   socket cut to one chip, and both axes are measured (see DROP-SIZING.md).
 * @attr {boolean} [disable-animations=false] - Extension, not QTI. Disables the FLIP move
 *   animation.
 *
 * @slot prompt - The prompt shown above the interaction.
 * @slot drags - The draggable choice sources.
 *
 * @csspart container - The outer container wrapping the bank and the drops.
 * @csspart bank - The slot holding the unplaced chips (was `drags`).
 * @csspart drops - The drop-target region.
 * @csspart drop - Each individual drop target. Tokens: `filled`, `full`, `drag-active`, `drag-over`
 *   (a plain div cannot carry `:state()`, so the state names are part tokens here).
 * @csspart chip - A choice placed into a drop target (was `drag`).
 * @csspart message - Live validation message region (role="alert").
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 * @cssstate drag-active - A drag is in progress (was `dragzone-active`, `dragzone-enabled`).
 *
 * @public
 */
export class QtiOrderInteractionSlots extends DragDropSlottedSortableMixin(
  // In the `extends` clause, not a `const`: the manifest analyzer follows only this form, and an
  // element behind a `const` inherits no attribute there (tools/cem/attribute-reads.spec.ts).
  DragDropSlottedMixin(Interaction, `qti-simple-choice`, `[part~='drop']`, `slot[part~='bank']`),
  '[data-draggable="true"]'
) {
  static override styles = styles;
  protected childrenMap: Element[];

  @state() protected nrChoices: number = 0;

  /** Fewest choices to order (QTI `min-choices`); null: every choice. */
  @property({ type: Number, attribute: 'min-choices' })
  public minChoices: number | null = null;

  /** Most choices to order (QTI `max-choices`), read only with `min-choices`; null: all of them. */
  @property({ type: Number, attribute: 'max-choices' })
  public maxChoices: number | null = null;

  /*
   * The drag-drop mixin's bounds are derived from `min-choices` and `max-choices` (QTI 3 info model
   * §5.97) and never read from `min-associations` / `max-associations`, which QTI does not define on
   * order (host-api-decisions.md → Decided, F-10). Redeclared without an attribute, so the association
   * attributes are neither observed nor reflected here.
   */

  /** The lower bound the drag-drop validation uses, from `min-choices` (unset: every choice). Not an attribute. */
  @property({ attribute: false })
  public override minAssociations = 0;

  /** The upper bound the drag-drop validation uses, from `max-choices` (0: no limit). Not an attribute. */
  @property({ attribute: false })
  public override maxAssociations = 0;

  /** orientation of choices */
  @property({ type: String })
  public orientation: 'horizontal' | 'vertical';

  override render() {
    const choices = Array.from(this.querySelectorAll('qti-simple-choice'));
    if (this.nrChoices < choices.length) {
      this.nrChoices = choices.length;
    }

    return html` <slot name="prompt"> </slot>
      <div part="container">
        <slot part="bank"> </slot>
        <div part="drops">
          ${[...Array(this.nrChoices)].map((_, i) => {
            const identifier = `droplist${i}`;
            // The chips are rendered here, from the interaction's placement map, rather than being
            // appended into this div by handleDrop. `data-declarative-drops` is what tells the
            // mixin to keep them in the map and leave this element's children alone.
            const drags = this._dragDrop?.nodesByTarget?.[identifier] ?? [];
            return html`<div role="region" part="drop" data-declarative-drops identifier=${identifier}>
              ${repeat(
                drags,
                node => node.getAttribute('identifier'),
                node => node
              )}
            </div>`;
          })}
        </div>
        <div id="validation-message" part="message" role="alert" style="display:none;"></div>
      </div>`;
  }

  /*
   * Gaps (plans/qti-decisions.md Q-1). The response is QTI's: the placed identifiers in slot order,
   * without gaps. Where the candidate left a slot open, the positions are this interaction's state,
   * a JSON array with `''` for an open slot (`["","","A"]`), which the item keeps under the response
   * identifier and a test stores as `interactionState`. With no gap before a placed choice the
   * positions are the response, and the state is `null`.
   */

  /** The item's context, for the positions it keeps as this interaction's state. */
  #itemContext = new ContextConsumer(this, {
    context: itemContext,
    subscribe: true,
    callback: context => this.#followPositions(context)
  });
  /** The positions the item held when last looked at, to tell a change from an unrelated update. */
  #seenPositions?: string | null;
  /** The positions this interaction last published, so the item's echo of them is not a restore. */
  #publishedPositions?: string | null;

  /** One entry per slot: the identifier placed there, or `''` for an open slot. */
  #slots(): string[] {
    const droppables = Array.from<HTMLElement>(this.shadowRoot?.querySelectorAll(`[part~='drop']`) ?? []);
    // Read placement, not the DOM. The DOM is rendered *from* placement now, so querying it back
    // out would be asking the same question twice and hoping for the same answer.
    return droppables.map(droppable =>
      this.chipsIn(droppable)
        .map(chip => chip.getAttribute('identifier'))
        .join(' ')
    );
  }

  /** The state for these slots: the positions when a slot is open before a placed choice, else null. */
  static #positionsState(slots: string[]): string | null {
    const lastPlaced = slots.findLastIndex(Boolean);
    return slots.slice(0, lastPlaced + 1).every(Boolean) ? null : JSON.stringify(slots);
  }

  /** The positions in a state, or null when it is not a list of identifiers. */
  static #parsePositions(state: string | null | undefined): string[] | null {
    if (typeof state !== 'string') return null;
    try {
      const parsed: unknown = JSON.parse(state);
      return Array.isArray(parsed) && parsed.every(v => typeof v === 'string') ? parsed : null;
    } catch {
      return null;
    }
  }

  static #sameList(a: readonly string[], b: readonly string[]): boolean {
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }

  /** The positions the item keeps for this response, when they hold exactly these choices. */
  #positionsFor(response: readonly string[]): string[] | null {
    const positions = QtiOrderInteractionSlots.#parsePositions(
      this.#itemContext.value?.state?.[this.responseIdentifier]
    );
    return positions && QtiOrderInteractionSlots.#sameList(positions.filter(Boolean), response) ? positions : null;
  }

  /**
   * Places restored positions that arrive after the response (a test gives the item its variables,
   * then its state). Only a change the item makes: positions this interaction published itself, or
   * stale ones the item still holds while it takes a new response, are not a restore.
   */
  #followPositions(context: ItemContext | undefined): void {
    const state = context?.state?.[this.responseIdentifier];
    if (state === this.#seenPositions) return;
    this.#seenPositions = state;
    if (state === this.#publishedPositions) return;
    const positions = QtiOrderInteractionSlots.#parsePositions(state);
    if (!positions) return;
    const slots = this.#slots();
    if (!QtiOrderInteractionSlots.#sameList(positions.filter(Boolean), slots.filter(Boolean))) return;
    if (QtiOrderInteractionSlots.#sameList(positions, slots)) return;
    this.response = positions;
  }

  /**
   * Maps a response to placements (`A droplist2`), called by the drag-drop mixin. An entry `''` is
   * an open slot: a response with one is positions, as a 9.x state stored them. Otherwise the
   * positions come from the item's state when they hold the same choices, and else the choices
   * fill the slots in order.
   */
  getValue(val: string[]) {
    const response = val ?? [];
    const positions = response.includes('') ? response : (this.#positionsFor(response) ?? response);
    return positions.flatMap((v, i) => (v ? [`${v} droplist${i}`] : []));
  }

  /** The response: the placed identifiers in slot order, without the open slots. */
  protected getResponse(): string[] {
    return this.#slots().filter(Boolean);
  }

  /** Publishes the response and, unless a state is given, the positions as this interaction's state. */
  public override saveResponse(): void;
  public override saveResponse(value: string | string[], state?: string | null): void;
  public override saveResponse(value?: string | string[], state?: string | null): void {
    const positions = state !== undefined ? state : QtiOrderInteractionSlots.#positionsState(this.#slots());
    this.#publishedPositions = positions;
    super.saveResponse(value ?? this.getResponse(), positions);
  }

  public override shouldTreatBlockedMaxAsInvalid(): boolean {
    return false;
  }

  /** The bounds as QTI states them, from the choices there are when the response is checked. */
  #syncBounds(): void {
    const choiceCount = this.querySelectorAll('qti-simple-choice').length;
    const minChoices = Number.isFinite(this.minChoices) ? this.minChoices : null;
    if (minChoices === null) {
      this.minAssociations = choiceCount;
      this.maxAssociations = 0;
      return;
    }
    const maxChoices = Number.isFinite(this.maxChoices) ? this.maxChoices : null;
    this.minAssociations = minChoices;
    this.maxAssociations = maxChoices ?? 0;
  }

  /** Keeps the drag-drop bounds in step with `min-choices`, `max-choices` and the choices. */
  protected override willUpdate(changed: PropertyValueMap<this>): void {
    super.willUpdate?.(changed);
    this.#syncBounds();
  }

  /** Checks the response against the bounds QTI states for the choices there are now. */
  public override validate(): boolean {
    this.#syncBounds();
    return super.validate();
  }

  override async firstUpdated() {
    super.firstUpdated();
    this.childrenMap = Array.from(this.querySelectorAll('qti-simple-choice'));
    // `part="drag"` used to be stamped on the light-DOM originals here, purely so the clone would
    // inherit it — a slotted chip's own `part` is unreachable. The mixin stamps the clone directly
    // now, at the moment it makes it.
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-order-interaction-slots': QtiOrderInteractionSlots;
  }
}
