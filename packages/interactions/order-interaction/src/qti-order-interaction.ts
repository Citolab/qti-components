import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { property, state } from 'lit/decorators.js';

import { Interaction } from '@qti-components/base';
import {
  DragDropSlottedMixin,
  captureMultipleFlipStates,
  animateMultipleFlips,
  insertionIndex,
  insertionIndexWrapped,
  withinReach,
  startAutoScroll,
  setDragChipState,
  hasDragChipState,
  setDropFlag,
  findDraggableTarget
} from '@qti-components/interactions-core/mixins/drag-drop-observables';

import styles from './qti-order-interaction.styles';

import type { PropertyValueMap } from 'lit';
import type { AutoScroller } from '@qti-components/interactions-core/mixins/drag-drop-observables';

/** The list's identifier in the drag-drop placement, and the target half of every response pair. */
const LIST_ID = 'list';
/** The glide of a card into its new place: the settle and the live reflow (150–250 ms). */
const MOVE_EASING = 'cubic-bezier(.2,.8,.2,1)';
const REFLOW_MS = 200;
const SETTLE_MS = 240;

/** A pointer drag in progress, as order sees it. */
interface Sorting {
  /** The card that moves through the list: the dragged chip itself, or a new one for a bank chip. */
  card: HTMLElement;
  /** Where the drag began. */
  origin: 'list' | 'bank';
  /** The list as it was at the lift, to go back to when the drag ends anywhere but the list. */
  before: HTMLElement[];
  /** The pointer reached a full list: the release is refused, and says so. */
  refusedFull: boolean;
  /** Escape was pressed: the drag ends as a cancel, wherever the pointer is. */
  cancelled: boolean;
  /** The drop (or the return) has been made: the list is the answer again. */
  settled: boolean;
}

/** A keyboard lift in progress (Space on a card in the list). */
interface KeyboardLift {
  card: HTMLElement;
  before: HTMLElement[];
}

/**
 * The candidate's task is to reorder the choices; the order in which the choices are displayed
 * initially is significant.
 *
 * Rendered as a bank and one sortable list (from 10.0). The fixed slot per choice of earlier
 * versions is `qti-order-interaction-slots`, which an author or host picks per item with the class
 * `extend:slots` (which the host's item transform reads with `transformer.extendElementsWithClass()`) or `transformer.extendElementName('qti-order-interaction', 'slots')`.
 *
 * The choices start in the bank. The candidate drags them into the list, where the cards make room
 * live while a card is dragged over them, and can drag them back to the bank. A tap selects a card
 * and a second tap places it; on the keyboard Space lifts a card in the list, the arrow keys move it
 * one place, Space or Enter drops it and Escape puts the list back. Every step is announced.
 * The list has no open slots, so the response is the list and the interaction keeps no state.
 *
 * QTI: [3.2.10 Order](https://www.imsglobal.org/spec/qti/v3p0/impl#h.4n8gips6tlv4)
 *
 * @customElement qti-order-interaction
 *
 * @attr {string} response-identifier - Required. Identifier of the bound response variable.
 * @attr {'horizontal'|'vertical'} [orientation=vertical] - Layout direction of the list. Unlike on
 *   `qti-choice-interaction`, QTI does not deprecate this for order.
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
 * @attr {boolean} [auto-size-dropzones=true] - Extension, not QTI. Sizes every card to the widest
 *   choice, so a card is the same size in the bank and in the list.
 * @attr {boolean} [disable-animations=false] - Extension, not QTI. Disables the move animations.
 *
 * @slot prompt - The prompt shown above the interaction.
 * @slot drags - The draggable choice sources.
 *
 * @csspart container - The outer container wrapping the bank and the list.
 * @csspart bank - The slot holding the unplaced chips (was `drags`).
 * @csspart drops - The region holding the list.
 * @csspart drop - The list, the one drop target. Tokens: `filled`, `full`, `drag-active`,
 *   `drag-over` (a plain div cannot carry `:state()`, so the state names are part tokens here).
 * @csspart chip - A choice placed in the list (was `drag`). Tokens: `lifted` (being dragged: its own
 *   placeholder), `selected` (picked by a tap, or lifted with the keyboard).
 * @csspart message - Live validation message region (role="alert").
 * @csspart announcer - The visually hidden live region (role="status") that announces each step.
 * @cssprop --qc-order-list-max-height - The list's maximum height; past it the list scrolls, and
 *   scrolls itself while a card is held near its edge. Unset: no maximum.
 * @cssstate disabled - The interaction is switched off.
 * @cssstate readonly - The interaction is frozen: it shows its value and takes no input.
 * @cssstate drag-active - A drag is in progress (was `dragzone-active`, `dragzone-enabled`).
 *
 * @public
 */
export class QtiOrderInteraction extends DragDropSlottedMixin(
  // In the `extends` clause, not a `const`: the manifest analyzer follows only this form, and an
  // element behind a `const` inherits no attribute there (tools/cem/attribute-reads.spec.ts).
  Interaction,
  `qti-simple-choice`,
  `[part~='drop']`,
  `slot[part~='bank']`
) {
  static override styles = styles;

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

  /** A press must travel this far before it is a drag; a shorter press is a tap (selects). */
  public override dragStartDistance = 4;

  #allowReorderExplicit?: boolean;
  /**
   * Whether a card in the list can be moved to another place in it. Resolved from the
   * `allowReorder` config-context value, on by default; an assignment takes precedence. Off, cards
   * are still added to the end of the list and taken out of it.
   */
  set allowReorder(value: boolean) {
    this.#allowReorderExplicit = value;
  }
  get allowReorder(): boolean {
    return this.#allowReorderExplicit ?? this.resolveAllowReorder({ defaultWhenUnset: true });
  }

  #sorting: Sorting | null = null;
  #keyboardLift: KeyboardLift | null = null;
  /** The card a tap selected, waiting for the tap that places it. */
  #selected: HTMLElement | null = null;
  #scroller: AutoScroller | null = null;
  /** When the last pointer drag ended: the click that follows its release is not a tap. */
  #lastDragEndAt = 0;

  override render() {
    const choices = Array.from(this.querySelectorAll('qti-simple-choice'));
    if (this.nrChoices < choices.length) {
      this.nrChoices = choices.length;
    }
    const cards = this._dragDrop?.nodesByTarget?.[LIST_ID] ?? [];

    // The list renders its cards from the interaction's placement map (`data-declarative-drops`
    // tells the mixin so); nothing is ever appended into it.
    return html` <slot name="prompt"> </slot>
      <div part="container" @click=${this.#onClick}>
        <slot part="bank"> </slot>
        <div part="drops">
          <div part="drop" role="region" data-declarative-drops identifier=${LIST_ID} match-max="0">
            ${repeat(
              cards,
              node => node.getAttribute('identifier'),
              node => node
            )}
          </div>
        </div>
        <div id="validation-message" part="message" role="alert" style="display:none;"></div>
        <div part="announcer" role="status" aria-live="polite"></div>
      </div>`;
  }

  /**
   * How many cards the list takes before it refuses more: `max-choices` (with a subset), and only
   * when the delivery asks to stop at the maximum (`disableAfterMaxReached`). Otherwise there is no
   * limit (0): QTI shows its message upon a violation of the maximum, so the candidate must be able
   * to go over it (vocabulary §1.2.8.3).
   */
  #capacity(): number {
    if (!Number.isFinite(this.minChoices) || this.minChoices === null) return 0;
    if (!this.resolveDisableAfterMaxReached({ defaultWhenUnset: false })) return 0;
    return Number.isFinite(this.maxChoices) && this.maxChoices ? this.maxChoices : 0;
  }

  #list(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>(`[part~='drop']`) ?? null;
  }

  #bank(): HTMLElement | null {
    return this.trackedDragContainers[0] ?? null;
  }

  #cards(): HTMLElement[] {
    const list = this.#list();
    return list ? this.placementOf(list) : [];
  }

  #isFull(): boolean {
    const capacity = this.#capacity();
    return capacity > 0 && this.#cards().length >= capacity;
  }

  #horizontal(): boolean {
    return this.orientation === 'horizontal' || this.classList.contains('qti-orientation-horizontal');
  }

  /** The bank chip for an identifier. */
  #bankChip(identifier: string | null): HTMLElement | null {
    if (!identifier) return null;
    return (
      Array.from(this.querySelectorAll<HTMLElement>('qti-simple-choice')).find(
        chip => chip.getAttribute('identifier') === identifier
      ) ?? null
    );
  }

  /** Is this element one of the list's cards? */
  #inList(el: HTMLElement | null): boolean {
    return !!el && this.#cards().includes(el);
  }

  /**
   * A card's `lifted` or `selected` state. A choice in the bank carries it as `:state()`; a card in
   * the list also as a part token (`::part(chip lifted)`), since a theme cannot follow `::part()`
   * with `:state()` everywhere (lightningcss refuses it).
   */
  #setCardState(card: HTMLElement, state: 'lifted' | 'selected', on: boolean): void {
    setDragChipState(card, state, on);
    if (card.part.contains('chip')) card.part.toggle(state, on);
  }

  static #name(card: HTMLElement): string {
    return (card.textContent ?? '').replace(/\s+/g, ' ').trim() || card.getAttribute('identifier') || '';
  }

  // ── The list's order, and how it moves ─────────────────────────────────────────────────────────

  /**
   * Puts the list in this order. Every card that changes place glides there from where it was
   * (FLIP): the rects are taken first, the order is rendered, then each card is played back from
   * its old place to its new one.
   */
  async #applyOrder(next: HTMLElement[], focus?: HTMLElement): Promise<void> {
    const list = this.#list();
    if (!list) return;
    const current = this.#cards();
    if (current.length === next.length && current.every((card, i) => card === next[i])) return;

    const first = this.enableFlipAnimations ? captureMultipleFlipStates(current) : null;
    this.setPlacement(list, next);
    await this.updateComplete;
    if (first) animateMultipleFlips(first, { duration: REFLOW_MS, easing: MOVE_EASING });
    // Lit moves a keyed node by re-inserting it, which takes focus off it.
    if (focus && focus.isConnected && this.shadowRoot?.activeElement !== focus) focus.focus();
  }

  /** Where the pointer would put a card in the list, counted among the other cards. */
  #indexAt(clientX: number, clientY: number, moving: HTMLElement): number {
    const list = this.#list()!;
    const others = this.#cards().filter(card => card !== moving);
    const rect = list.getBoundingClientRect();
    const x = clientX - rect.left - list.clientLeft + list.scrollLeft;
    const y = clientY - rect.top - list.clientTop + list.scrollTop;
    return this.#horizontal() ? insertionIndexWrapped(others, x, y) : insertionIndex(others, y, 'vertical');
  }

  /** The list with `card` at `index` among the others. */
  #withCardAt(card: HTMLElement, index: number): HTMLElement[] {
    const others = this.#cards().filter(c => c !== card);
    others.splice(Math.max(0, Math.min(index, others.length)), 0, card);
    return others;
  }

  /** The bank chip goes back to being available, and its card leaves the list. */
  #unplace(card: HTMLElement, from?: DOMRect): void {
    const list = this.#list();
    if (!list) return;
    this.setPlacement(
      list,
      this.#cards().filter(c => c !== card)
    );
    const identifier = card.getAttribute('identifier');
    if (identifier) this.restoreOriginalInInventory(identifier, from);
    this.cacheInteractiveElements();
    this.checkAllMaxAssociations();
  }

  /** A response change the candidate made, published and checked as a drop would be. */
  #commit(): void {
    this.cacheInteractiveElements();
    this.checkAllMaxAssociations();
    this.saveResponse();
    this.validate();
    this.reportValidity({ trigger: 'change' });
  }

  #shake(el: HTMLElement | null): void {
    if (!el || !this.enableFlipAnimations) return;
    el.animate(
      [
        { translate: '0 0' },
        { translate: '-6px 0' },
        { translate: '6px 0' },
        { translate: '-3px 0' },
        { translate: '0 0' }
      ],
      { duration: SETTLE_MS, easing: 'ease-out' }
    );
  }

  #announce(text: string): void {
    const region = this.shadowRoot?.querySelector<HTMLElement>(`[part~='announcer']`);
    if (!region) return;
    // Emptied first, so the same words said twice are still announced twice.
    region.textContent = '';
    requestAnimationFrame(() => {
      region.textContent = text;
    });
  }

  #position(card: HTMLElement): string {
    const cards = this.#cards();
    return `${cards.indexOf(card) + 1} of ${cards.length}`;
  }

  // ── Pointer drag ───────────────────────────────────────────────────────────────────────────────

  public override initiateDrag(
    dragElement: HTMLElement,
    startX: number,
    startY: number,
    inputType: 'mouse' | 'touch',
    eventSource?: 'pointer' | 'mouse' | 'touch',
    pointerId?: number,
    startedFromTrustedEvent?: boolean
  ): void {
    if (this.dragState.dragging) return;
    this.#clearSelection();
    this.#endKeyboardLift(false);
    const list = this.#list();
    const fromList = this.#inList(dragElement);
    this.#sorting = {
      card: fromList ? dragElement : this.makePlacedChip(dragElement),
      origin: fromList ? 'list' : 'bank',
      before: this.#cards(),
      refusedFull: false,
      cancelled: false,
      settled: false
    };

    super.initiateDrag(dragElement, startX, startY, inputType, eventSource, pointerId, startedFromTrustedEvent);
    if (!this.dragState.dragging) {
      this.#sorting = null;
      return;
    }

    // The card that travels through the list is drawn as its own placeholder: same box, a dashed
    // edge, no content. From the list that is the card itself, which never leaves it.
    this.#setCardState(this.#sorting.card, 'lifted', true);
    if (list) {
      this.#scroller = startAutoScroll(list, () => {
        const at = this.dragState.lastCoordinates;
        if (at) this.handleDragMove(at.x, at.y);
      });
    }
    this.ownerDocument.addEventListener('keydown', this.#onDragKey, true);
  }

  /** Escape ends a pointer drag as a cancel, not as a drop where the pointer happens to be. */
  #onDragKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.#sorting) this.#sorting.cancelled = true;
  };

  /** The card dragged out of the list stays in it, as its placeholder, until the drag ends. */
  public override removeChipFromDroppable(droppable: HTMLElement | null, chip: HTMLElement): void {
    if (this.#sorting?.origin === 'list' && chip === this.#sorting.card) return;
    super.removeChipFromDroppable(droppable, chip);
  }

  /**
   * The target under the pointer: the bank when the pointer is over it, else the list when the
   * pointer is within its reach (inside it, or within the slack and magnet of its edge). A full list
   * is no target for a card from the bank.
   */
  public override detectDropTarget(clientX: number, clientY: number): HTMLElement | null {
    if (!this.#sorting) return super.detectDropTarget(clientX, clientY);
    const bank = this.#bank();
    const list = this.#list();
    if (bank && withinReach(bank.getBoundingClientRect(), clientX, clientY, 0, 0)) return bank;
    if (list && withinReach(list.getBoundingClientRect(), clientX, clientY)) {
      if (this.#sorting.origin === 'bank' && this.#isFullWithout(this.#sorting.card)) {
        this.#sorting.refusedFull = true;
        return null;
      }
      return list;
    }
    return null;
  }

  /** Full, not counting the card being dragged (which may already be standing in the list). */
  #isFullWithout(card: HTMLElement): boolean {
    const capacity = this.#capacity();
    return capacity > 0 && this.#cards().filter(c => c !== card).length >= capacity;
  }

  /** The drop is where the pointer is, read the same way as while dragging; Escape cancels. */
  public override resolveDropTarget(): HTMLElement | null {
    if (!this.#sorting) return super.resolveDropTarget();
    if (this.#sorting.cancelled) return null;
    const at = this.dragState.lastCoordinates;
    return at ? this.detectDropTarget(at.x, at.y) : null;
  }

  public override handleDragMove(clientX: number, clientY: number): void {
    super.handleDragMove(clientX, clientY);
    const sorting = this.#sorting;
    if (!sorting || !this.dragState.dragging) return;
    this.#scroller?.update(clientX, clientY);

    const list = this.#list();
    const target = sorting.cancelled ? null : this.detectDropTarget(clientX, clientY);
    let next: HTMLElement[];
    if (target && target === list) {
      if (sorting.origin === 'list' && !this.allowReorder) {
        next = sorting.before;
      } else if (sorting.origin === 'bank' && !this.allowReorder) {
        next = [...sorting.before, sorting.card];
      } else {
        next = this.#withCardAt(sorting.card, this.#indexAt(clientX, clientY, sorting.card));
      }
    } else if (sorting.origin === 'list') {
      // Out of the list: the placeholder goes back to where the card was lifted.
      next = sorting.before;
    } else {
      next = this.#cards().filter(card => card !== sorting.card);
    }
    void this.#applyOrder(next);
  }

  public override handleDrop(draggable: HTMLElement, droppable: HTMLElement): void {
    const sorting = this.#sorting;
    if (!sorting) {
      super.handleDrop(draggable, droppable);
      return;
    }
    sorting.settled = true;
    const list = this.#list();
    const from = this.dragState.dragClone?.getBoundingClientRect();
    const { card } = sorting;

    if (droppable === list) {
      if (!this.#cards().includes(card)) this.setPlacement(list, [...this.#cards(), card]);
      this.#setCardState(card, 'lifted', false);
      this.animateReturn(card, from);
      if (sorting.origin === 'bank') {
        const identifier = draggable.getAttribute('identifier');
        if (identifier) this.updateInventoryBasedOnMatchMax(identifier);
      }
      this.#announce(`${QtiOrderInteraction.#name(card)}, ${this.#position(card)}`);
    } else if (sorting.origin === 'list') {
      // Released over the bank: the card is taken out of the list.
      this.#setCardState(card, 'lifted', false);
      this.#unplace(card, from);
      this.#announce(`${QtiOrderInteraction.#name(card)} removed from the list`);
    } else {
      // From the bank, back over the bank: nothing changes.
      this.restoreInventoryItem(draggable, from);
    }
    this.#commit();
  }

  public override handleInvalidDrop(dragSource: HTMLElement | null): void {
    const sorting = this.#sorting;
    if (!sorting) {
      super.handleInvalidDrop(dragSource);
      return;
    }
    sorting.settled = true;
    const list = this.#list();
    const from = this.dragState.dragClone?.getBoundingClientRect();
    this.#setCardState(sorting.card, 'lifted', false);
    if (sorting.origin === 'list') {
      // Released outside the list: the card slides home, and the list is as it was.
      if (list) this.setPlacement(list, sorting.before);
      this.animateReturn(sorting.card, from);
    } else {
      if (list) this.setPlacement(list, sorting.before);
      if (dragSource) this.restoreInventoryItem(dragSource, from);
      if (sorting.refusedFull && !sorting.cancelled) {
        // A full list refuses the card: it goes home with a shake, and the reason is said.
        requestAnimationFrame(() => this.#shake(dragSource));
        this.#announce(`The list is full: at most ${this.#capacity()} choices`);
      }
    }
    if (sorting.cancelled) this.#announce('Move cancelled');
    this.validate();
  }

  public override handleDragEnd(): void {
    const wasSorting = !!this.#sorting;
    super.handleDragEnd();
    if (!wasSorting) return;
    this.#scroller?.stop();
    this.#scroller = null;
    this.#sorting = null;
    this.#lastDragEndAt = performance.now();
    this.ownerDocument.removeEventListener('keydown', this.#onDragKey, true);
  }

  override disconnectedCallback(): void {
    this.#scroller?.stop();
    this.#scroller = null;
    this.ownerDocument.removeEventListener('keydown', this.#onDragKey, true);
    super.disconnectedCallback();
  }

  // ── Tap: select, then place ────────────────────────────────────────────────────────────────────

  #select(card: HTMLElement): void {
    this.#clearSelection();
    this.#selected = card;
    this.#setCardState(card, 'selected', true);
    // The list lights up as it does during a drag: it is where a second tap puts the card.
    const list = this.#list();
    if (list) setDropFlag(list, 'drag-active', true);
    this.#announce(
      this.#inList(card)
        ? `${QtiOrderInteraction.#name(card)} selected, ${this.#position(card)}. Tap a card to move it there, or the choices to take it out.`
        : `${QtiOrderInteraction.#name(card)} selected. Tap the list to place it.`
    );
  }

  #clearSelection(): void {
    if (!this.#selected) return;
    this.#setCardState(this.#selected, 'selected', false);
    this.#selected = null;
    const list = this.#list();
    if (list) setDropFlag(list, 'drag-active', false);
  }

  #onClick = (event: MouseEvent) => {
    if (performance.now() - this.#lastDragEndAt < 400) return;
    if ((this as any).disabled || (this as any).readonly || !this.isDragDropEnabled()) return;
    const path = event.composedPath();
    const list = this.#list();
    const bank = this.#bank();
    const card = findDraggableTarget(event, `qti-simple-choice`);
    const onList = !!list && path.includes(list);
    const onBank = !!bank && path.includes(bank);
    const selected = this.#selected;

    if (!selected) {
      if (card && !hasDragChipState(card, 'used')) this.#select(card);
      return;
    }
    if (card === selected) {
      this.#clearSelection();
      return;
    }

    if (onList) {
      // Before or after the tapped card, by which half was tapped; the end of the list on its
      // background.
      let index = this.#cards().filter(c => c !== selected).length;
      if (card && this.#inList(card)) {
        const others = this.#cards().filter(c => c !== selected);
        const r = card.getBoundingClientRect();
        const after = this.#horizontal() ? event.clientX > r.left + r.width / 2 : event.clientY > r.top + r.height / 2;
        index = others.indexOf(card) + (after ? 1 : 0);
      }
      this.#clearSelection();
      void this.#placeAt(selected, index);
      return;
    }

    if (onBank) {
      this.#clearSelection();
      if (this.#inList(selected)) {
        this.#unplace(selected, selected.getBoundingClientRect());
        this.#announce(`${QtiOrderInteraction.#name(selected)} removed from the list`);
        this.#commit();
      } else if (card && !hasDragChipState(card, 'used')) {
        this.#select(card);
      }
      return;
    }
    this.#clearSelection();
  };

  /** Puts a card (from the bank or the list) at `index` in the list, as a drop would. */
  async #placeAt(card: HTMLElement, index: number, focus = false): Promise<void> {
    const list = this.#list();
    if (!list) return;
    let placed = card;
    if (!this.#inList(card)) {
      if (this.#isFull()) {
        this.#shake(card);
        this.#announce(`The list is full: at most ${this.#capacity()} choices`);
        return;
      }
      placed = this.makePlacedChip(card);
      if (!this.allowReorder) index = this.#cards().length;
      const from = card.getBoundingClientRect();
      await this.#applyOrder(this.#withCardAt(placed, index), focus ? placed : undefined);
      this.animateReturn(placed, from);
      const identifier = card.getAttribute('identifier');
      if (identifier) this.updateInventoryBasedOnMatchMax(identifier);
    } else {
      if (!this.allowReorder) return;
      await this.#applyOrder(this.#withCardAt(card, index), focus ? card : undefined);
    }
    this.#announce(`${QtiOrderInteraction.#name(placed)}, ${this.#position(placed)}`);
    this.#commit();
  }

  // ── Keyboard ───────────────────────────────────────────────────────────────────────────────────

  /**
   * Order's own keyboard model (Q-40, amended 2026-12-21). On a card in the list: Space or Enter
   * lifts it, the arrow keys move it one place, Space or Enter drops it, Escape puts the list back
   * as it was and Tab cancels the same way. On a card in the bank: Space or Enter adds it to the
   * end of the list. Delete or Backspace takes a card out of the list.
   */
  public override handleKeyboardDrag(event: KeyboardEvent): boolean {
    if ((this as any).disabled || (this as any).readonly || !this.isDragDropEnabled()) return false;
    const lift = this.#keyboardLift;
    if (lift) return this.#onLiftedKey(event, lift);

    if (this.#selected && event.key === 'Escape') {
      event.preventDefault();
      this.#clearSelection();
      return true;
    }

    const card = findDraggableTarget(event, `qti-simple-choice`);
    if (!card) return false;
    const inList = this.#inList(card);
    const isActivate = event.key === ' ' || event.key === 'Enter';

    if (inList && isActivate) {
      event.preventDefault();
      if (!this.allowReorder) return true;
      this.#keyboardLift = { card, before: this.#cards() };
      this.#setCardState(card, 'selected', true);
      const list = this.#list();
      if (list) setDropFlag(list, 'drag-active', true);
      this.#announce(
        `${QtiOrderInteraction.#name(card)} lifted, ${this.#position(card)}. Use the arrow keys to move it, Space to drop it, Escape to cancel.`
      );
      return true;
    }
    if (!inList && isActivate) {
      event.preventDefault();
      if (hasDragChipState(card, 'used')) return true;
      void this.#placeAt(card, this.#cards().length, true);
      return true;
    }
    if (inList && (event.key === 'Delete' || event.key === 'Backspace')) {
      event.preventDefault();
      const identifier = card.getAttribute('identifier');
      this.#unplace(card, card.getBoundingClientRect());
      this.#announce(`${QtiOrderInteraction.#name(card)} removed from the list`);
      this.#commit();
      void this.updateComplete.then(() => this.#bankChip(identifier)?.focus());
      return true;
    }
    return false;
  }

  #onLiftedKey(event: KeyboardEvent, lift: KeyboardLift): boolean {
    const { card } = lift;
    const back = this.#horizontal() ? ['ArrowLeft', 'ArrowUp'] : ['ArrowUp', 'ArrowLeft'];
    const forward = this.#horizontal() ? ['ArrowRight', 'ArrowDown'] : ['ArrowDown', 'ArrowRight'];

    if (back.includes(event.key) || forward.includes(event.key)) {
      event.preventDefault();
      const cards = this.#cards();
      const from = cards.indexOf(card);
      const to = from + (back.includes(event.key) ? -1 : 1);
      if (to < 0 || to >= cards.length) {
        this.#announce(`${QtiOrderInteraction.#name(card)}, ${this.#position(card)}`);
        return true;
      }
      void this.#applyOrder(this.#withCardAt(card, to), card).then(() =>
        this.#announce(`${QtiOrderInteraction.#name(card)}, ${this.#position(card)}`)
      );
      return true;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.#endKeyboardLift(false);
      this.#announce(`${QtiOrderInteraction.#name(card)} dropped, ${this.#position(card)}`);
      this.#commit();
      return true;
    }
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault();
      this.#endKeyboardLift(true);
      this.#announce(`Move cancelled. ${QtiOrderInteraction.#name(card)}, ${this.#position(card)}`);
      return event.key === 'Escape';
    }
    return true;
  }

  /** Ends a keyboard lift; `restore` puts the list back as it was at the lift. */
  #endKeyboardLift(restore: boolean): void {
    const lift = this.#keyboardLift;
    if (!lift) return;
    this.#keyboardLift = null;
    this.#setCardState(lift.card, 'selected', false);
    const list = this.#list();
    if (list) setDropFlag(list, 'drag-active', false);
    if (restore) void this.#applyOrder(lift.before, lift.card);
  }

  // ── Response ───────────────────────────────────────────────────────────────────────────────────

  /**
   * Maps a response to placements (`A list`), called by the drag-drop mixin. An entry `''` is an
   * open slot of the old fixed-slot layout (a 9.x or 10.0-next state): there are no slots any more,
   * so it is dropped and the choices keep their order (plans/qti-decisions.md Q-1, amended).
   */
  getValue(val: string[]) {
    return (val ?? []).filter(Boolean).map(identifier => `${identifier} ${LIST_ID}`);
  }

  /**
   * The response: the identifiers in the list, in order. An empty list is no response (NULL). While
   * a card is held, the list shows where it would go, but the response is still the list as it was
   * at the lift: it changes on the release.
   */
  protected getResponse(): string[] {
    const list = this.#list();
    if (!list) return [];
    const cards = this.#sorting && !this.#sorting.settled ? this.#sorting.before : this.chipsIn(list);
    return cards
      .map(card => card.getAttribute('identifier'))
      .filter((identifier): identifier is string => Boolean(identifier));
  }

  /**
   * Publishes the response. The list has no open slots, so the interaction keeps no state of its
   * own: it clears any positions an earlier fixed-slot layout left (Q-1, amended 2026-12-21).
   */
  public override saveResponse(): void;
  public override saveResponse(value: string | string[], state?: string | null): void;
  public override saveResponse(value?: string | string[], state?: string | null): void {
    super.saveResponse(value ?? this.getResponse(), state === undefined ? null : state);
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
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-order-interaction': QtiOrderInteraction;
  }
}
