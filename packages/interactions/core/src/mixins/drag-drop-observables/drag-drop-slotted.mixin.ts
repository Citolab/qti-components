import { property } from 'lit/decorators.js';
import { provide } from '@lit/context';

import { responseAttributeConverter } from '@qti-components/base/internal';

import { dragDropContext } from '../../context/drag-drop.context';
import {
  clearDragChipStates,
  findInventoryItems,
  getMatchMaxValue,
  hasDragChipState,
  setDropFilled,
  setDropFull,
  setDragChipState
} from './utils/drag-drop.utils';
import { DragDropCoreMixin } from './drag-drop-core.mixin';
import { DropzoneAutoSizeMixin } from '../dropzone-auto-size/dropzone-auto-size.mixin';
import {
  animateFlip,
  captureMultipleFlipStates,
  animateMultipleFlips,
  flipStateFromRect,
  motionEnabled,
  type FlipAnimationOptions
} from './utils/flip.utils';

import type { ComplexAttributeConverter } from 'lit';
import type { CollisionDetectionAlgorithm } from './utils/drag-drop.utils';
import type { Interaction, RegisteredInteraction, ValidityKind, ValidityTrigger } from '@qti-components/base';
import type { DragDropState } from '../../context/drag-drop.context';
import type { DragDropCore } from './drag-drop-core.mixin';
import type { DropzoneAutoSize } from '../dropzone-auto-size/dropzone-auto-size.mixin';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

export type DragDropSlotted = DragDropCore &
  DropzoneAutoSize & {
    minAssociations: number;
    maxAssociations: number;
    disableAnimations: boolean;
    enableFlipAnimations: boolean;
    validate(): boolean;
    reportValidity(options?: { trigger?: ValidityTrigger }): boolean;
    reset(): void;
    saveResponse(value?: string | string[], state?: string | null): void;
    shouldTreatBlockedMaxAsInvalid(): boolean;
    shouldReturnToInventoryOnInventoryDrop(): boolean;

    /** Placement, published on `dragDropContext`. An interaction that renders its own drop targets
     *  reads `nodesByTarget` straight out of it. */
    _dragDrop: Readonly<DragDropState>;
    /** The chips a target holds — from the placement map, or the DOM, depending on the target. */
    chipsIn(droppable: HTMLElement): HTMLElement[];
    isDeclarativeTarget(el: HTMLElement | null | undefined): boolean;

    /** Republish placement on `dragDropContext` and re-render the targets that read it. */
    syncDragDropState(): void;

    /**
     * How many associations exist, for `min-associations` / `max-associations`.
     *
     * The default counts placed chips, which is one-to-one with associations only when a chip *is*
     * an association — a gap holding one chip, a match target holding one chip. Associate pairs two
     * chips per association and overrides this. Declared here so it can be.
     */
    totalAssociationsFromState(): number;

    /** @internal What a declarative target holds, in order. */
    placementOf(droppable: HTMLElement): HTMLElement[];
    /** @internal Replace what a declarative target holds (order matters) and publish it. */
    setPlacement(droppable: HTMLElement, chips: HTMLElement[]): void;
    /** @internal A fresh chip for a declarative target, made from a bank chip. */
    makePlacedChip(draggable: HTMLElement): HTMLElement;
    /** @internal Fly a chip from where it was last seen to where it is now. */
    animateReturn(element: HTMLElement | undefined, from: DOMRect | undefined): void;
    /** @internal Put a lifted bank chip back as it was. */
    restoreInventoryItem(dragSource: HTMLElement, from?: DOMRect): void;
    /** @internal Show a bank chip again once its copy leaves the targets. */
    restoreOriginalInInventory(identifier: string, from?: DOMRect): void;
    /** @internal Mark a bank chip `used` when all its copies are placed. */
    updateInventoryBasedOnMatchMax(identifier: string): void;
    /** @internal Recompute every target's `full`. */
    checkAllMaxAssociations(): void;
    flipAnimationConfig: FlipAnimationOptions;
  };

export const DragDropSlottedMixin = <T extends Constructor<Interaction>>(
  superClass: T,
  draggablesSelector: string,
  droppablesSelector: string,
  dragContainersSelector = 'slot[part~="bank"]',
  collisionAlgorithm: CollisionDetectionAlgorithm = 'closestCornersWithInventoryPriority'
) => {
  /*
   * Measurement is layered UNDER the drag-drop stack, not inside it, so the editor can take it
   * without the rest — it renders the same elements and imports the same stylesheets, but does its
   * own drag handling inside a ProseMirror document. Same selectors, so both layers agree on what a
   * chip is; `collectAutoSizeTargets` below then hands it the already-cached lists rather than
   * letting it re-query.
   */
  const AutoSized = DropzoneAutoSizeMixin(superClass, draggablesSelector, droppablesSelector, dragContainersSelector);

  // Use 'closestCorners' by default for associate interactions (better for multiple drop zones)
  const Core = DragDropCoreMixin(
    AutoSized,
    draggablesSelector,
    droppablesSelector,
    dragContainersSelector,
    collisionAlgorithm
  );

  abstract class DragDropSlottedElement extends Core implements RegisteredInteraction {
    /*
     * A `configuration` object used to sit here — { copyStylesDragClone, dragCanBePlacedBack,
     * dragOnClick } — and configured nothing. Nothing in the repo ever assigned it; `dragOnClick`
     * had no reader at all, `copyStylesDragClone` only one in the dead legacy mixin (the live
     * `createDragClone` copies computed styles unconditionally), and `dragCanBePlacedBack` gated the
     * branch below on a value that was always true. It was also unreachable by design —
     * `attribute: false` AND `protected` — so no author or host could have set it either.
     *
     * If any of the three is ever wanted for real, it should come back as an attribute (like
     * `auto-size-dropzones`) or through `configContext`, not as a private object nobody can reach.
     */
    @property({ type: Number, reflect: true, attribute: 'min-associations' }) minAssociations = 1;

    @property({ type: Number, reflect: true, attribute: 'max-associations' }) maxAssociations = 0;

    protected _response: string[] = [];

    /**
     * What each drop target holds. Published to the drop targets, which will render themselves
     * from it once the DOM stops being the source of truth.
     *
     * Reassign, never mutate — an in-place change does not notify consumers.
     */
    @provide({ context: dragDropContext })
    public _dragDrop: Readonly<DragDropState> = { dragsByTarget: {}, countByTarget: {}, nodesByTarget: {} };

    /**
     * The one place that reads placement out of the DOM.
     *
     * The DOM is still authoritative here; centralising it is what makes inverting that possible
     * without touching every call site.
     */
    /**
     * What each declarative drop target holds. The DOM is derived from this, not the other way.
     *
     * A target opts in with `acceptsDeclarativeDrops`, consumes `dragDropContext`, and renders
     * `repeat(nodesByTarget[id])` into its own shadow root. The interaction never appends into it.
     * Everything else still takes an `appendChild` and is read back by query — the two live side by
     * side, and `chipsIn` hides which is which.
     *
     * Keyed by element, not identifier: the map is short-lived and element identity is exact.
     */
    #placement = new WeakMap<HTMLElement, HTMLElement[]>();

    /**
     * Is this a full *single-capacity* declarative target receiving a chip dragged out of a
     * different target? Only single-capacity targets swap — the occupant leaves so the incoming chip
     * can take its place. A multi-capacity target at match-max has no room to give: it must stay
     * blocked, or a cross-target move would append past its capacity (the per-target match-max is
     * meaningless otherwise). `allowDrop` uses this to re-permit a target it disabled for capacity.
     */
    protected isSwapTarget(droppable: HTMLElement): boolean {
      const source = this.dragState.sourceDroppable;
      const parsedMatchMax = parseInt(droppable.getAttribute('match-max') || '1', 10);
      const isSingleCapacity = (Number.isNaN(parsedMatchMax) ? 1 : parsedMatchMax) === 1;
      return (
        isSingleCapacity &&
        this.isDeclarativeTarget(droppable) &&
        !!source &&
        source !== droppable &&
        this.trackedDroppables.includes(source)
      );
    }

    /**
     * Does this target render its own chips?
     *
     * A custom element says so with a property (`qti-gap`, `qti-associable-hotspot`). Order's and
     * associate's targets are plain `<div part="drop">` in the interaction's own shadow root, and a
     * div cannot carry a property that survives a Lit re-render — it says so with an attribute, and
     * the *interaction* renders the chips into it. Same placement map either way.
     */
    public isDeclarativeTarget(el: HTMLElement | null | undefined): boolean {
      if (!el) return false;
      if ((el as unknown as { acceptsDeclarativeDrops?: boolean }).acceptsDeclarativeDrops === true) return true;
      return el.hasAttribute('data-declarative-drops');
    }

    /** The chips a target holds, whichever way it holds them. */
    public chipsIn(droppable: HTMLElement): HTMLElement[] {
      if (this.isDeclarativeTarget(droppable)) return [...(this.#placement.get(droppable) ?? [])];
      return Array.from(droppable.querySelectorAll<HTMLElement>(draggablesSelector));
    }

    /** The target currently holding this chip, across shadow boundaries. */
    protected droppableHolding(chip: HTMLElement): HTMLElement | null {
      return (
        this.trackedDroppables.find(
          d => this.chipsIn(d).includes(chip) || d.contains(chip) || !!d.shadowRoot?.contains(chip)
        ) ?? null
      );
    }

    public placementOf(droppable: HTMLElement): HTMLElement[] {
      return [...(this.#placement.get(droppable) ?? [])];
    }

    public setPlacement(droppable: HTMLElement, chips: HTMLElement[]): void {
      this.#placement.set(droppable, [...chips]);
      setDropFilled(droppable, chips.length > 0);
      this.syncDragDropState();
    }

    public makePlacedChip(draggable: HTMLElement): HTMLElement {
      const chip = draggable.cloneNode(true) as HTMLElement;
      chip.removeAttribute('style');
      chip.removeAttribute('data-keyboard-dragging');
      chip.setAttribute('data-draggable', 'true');
      chip.setAttribute('tabindex', '0');
      // See the declarative branch of dropDraggableInDroppable for why each of these is needed.
      chip.setAttribute('part', chip.localName === 'qti-gap-text' ? 'chip text' : 'chip');
      chip.setAttribute(
        'exportparts',
        [
          'control: chip-control, label: chip-label',
          'correction, candidate-correct, candidate-incorrect, candidate-partial'
        ].join(', ')
      );
      return chip;
    }

    private placeChip(droppable: HTMLElement, chip: HTMLElement): void {
      this.#placement.set(droppable, [...(this.#placement.get(droppable) ?? []), chip]);
    }

    public override removeChipFromDroppable(droppable: HTMLElement | null, chip: HTMLElement): void {
      const target = droppable ?? this.droppableHolding(chip);
      if (target && this.isDeclarativeTarget(target)) {
        const remaining = (this.#placement.get(target) ?? []).filter(node => node !== chip);
        this.#placement.set(target, remaining);
        if (remaining.length === 0) setDropFilled(target, false);
        this.syncDragDropState();
        return;
      }
      chip.remove();
    }

    private clearChips(droppable: HTMLElement): void {
      if (this.isDeclarativeTarget(droppable)) {
        this.#placement.set(droppable, []);
        // Emptying the map is not enough: nothing re-renders until placement is published.
        this.syncDragDropState();
      } else {
        this.chipsIn(droppable).forEach(chip => chip.remove());
      }
      setDropFilled(droppable, false);
    }

    public syncDragDropState(): void {
      const dragsByTarget: Record<string, string[]> = {};
      const countByTarget: Record<string, number> = {};
      const nodesByTarget: Record<string, HTMLElement[]> = {};

      for (const droppable of this.trackedDroppables) {
        const targetId = droppable.getAttribute('identifier');
        if (!targetId) continue;

        const bySelector = this.chipsIn(droppable);
        const byAttribute = this.isDeclarativeTarget(droppable)
          ? bySelector
          : Array.from(droppable.querySelectorAll<HTMLElement>('[data-draggable="true"]'));

        // Response uses the structural selector only; capacity uses whichever finds more.
        // These differ, and collapsing them would silently change matchMax behaviour.
        dragsByTarget[targetId] = bySelector
          .map(chip => chip.getAttribute('identifier'))
          .filter((id): id is string => Boolean(id));
        countByTarget[targetId] = Math.max(bySelector.length, byAttribute.length);
        nodesByTarget[targetId] = bySelector;
      }

      this._dragDrop = { dragsByTarget, countByTarget, nodesByTarget };
      // Consumers of the context re-render on reassignment. An interaction that renders its own
      // drop targets is not a consumer of its own context, so it has to be told.
      this.requestUpdate();
    }

    /** The response, derived from placement: `"<dragId> <targetId>"` per placed chip. */
    protected responseFromState(): string[] {
      this.syncDragDropState();
      const { dragsByTarget } = this._dragDrop;
      return this.trackedDroppables.flatMap(droppable => {
        const targetId = droppable.getAttribute('identifier');
        if (!targetId) return [];
        return (dragsByTarget[targetId] ?? []).map(dragId => `${dragId} ${targetId}`);
      });
    }

    public totalAssociationsFromState(): number {
      this.syncDragDropState();
      return Object.values(this._dragDrop.countByTarget).reduce((total, count) => total + count, 0);
    }

    /**
     * Is this drop target full?
     *
     * `match-max` on a drop is QTI's own capacity attribute, and the semantics here match the spec:
     * the value is per-target ("match-max on the characters … is 1 because each character can be in
     * only one play but it is 4 on the plays … because each play could contain all the characters",
     * QTI 3 implementation guide §3.2.9), and **0 means unlimited** (§3.2.5's gap table spells it
     * out: "Non-negative integer, 0 means unlimited").
     *
     * The `|| '1'` is NOT a spec default — the spec marks `match-max` **required** on
     * `qti-simple-associable-choice` and states no default. It is a lenient fallback for markup that
     * omits a required attribute, chosen as 1 because a drop that takes one chip is the least
     * surprising reading of "unspecified". Same for the NaN guard.
     */
    protected droppableAtCapacityFromState(droppable: HTMLElement): boolean {
      const parsed = parseInt(droppable.getAttribute('match-max') || '1', 10);
      const matchMax = Number.isNaN(parsed) ? 1 : parsed;
      if (matchMax === 0) return false;

      const targetId = droppable.getAttribute('identifier');
      const current = targetId ? (this._dragDrop.countByTarget[targetId] ?? 0) : 0;
      return current >= matchMax;
    }

    // Track when a drop was blocked due to max capacity
    private _dropBlockedDueToMax = false;

    // FLIP animation configuration
    public flipAnimationConfig: FlipAnimationOptions = {
      duration: 200, // Slightly faster for slotted interactions
      easing: 'ease' // Simple, browser-optimized easing
    };

    private _enableFlipAnimations = true;

    @property({ type: Boolean, attribute: 'disable-animations' })
    set disableAnimations(value: boolean) {
      this._enableFlipAnimations = !value;
    }
    get disableAnimations(): boolean {
      return !this._enableFlipAnimations;
    }

    /* The `disable-animations` attribute AND the theme's motion budget: FLIP runs only when both
       allow it, so `--qti-motion: 0` / reduced-motion disables it without any consumer code. */
    get enableFlipAnimations(): boolean {
      return this._enableFlipAnimations && motionEnabled(this as unknown as Element);
    }

    /**
     * Measure what the drag-drop machinery already tracks, rather than re-querying.
     *
     * `cacheInteractiveElements()` resolves the same three selectors and then adds what a plain
     * query cannot see — drag clones, and chips registered through `context-request` from a shadow
     * root one level deeper. Re-querying would give the auto-sizer a smaller set than the one the
     * drops are actually built from, so the widest chip could be missed.
     */
    public override collectAutoSizeTargets() {
      return {
        draggables: this.trackedDraggables,
        droppables: this.trackedDroppables,
        dragContainers: this.trackedDragContainers
      };
    }

    /**
     * Set via the `response="…"` attribute before the drag/drop machinery has
     * cached its dropzones (`setupDragDrop` awaits the first render). The
     * `afterCache` extension hook in this mixin applies it once dropzones exist.
     */
    private _pendingResponse: string[] | undefined = undefined;

    @property({
      attribute: 'response',
      reflect: false,
      noAccessor: true,
      converter: responseAttributeConverter({ emptyAs: [] }) as ComplexAttributeConverter<unknown, unknown>
    })
    get response(): string {
      const getResponse = (this as unknown as { getResponse?: () => unknown }).getResponse;
      const candidate = typeof getResponse === 'function' ? getResponse.call(this) : undefined;
      const computedResponse = Array.isArray(candidate)
        ? candidate
        : (() => {
            this.cacheInteractiveElements();
            return this.responseFromState();
          })();
      return computedResponse.join(',');
    }

    set response(value: string | string[]) {
      if (Array.isArray(value)) {
        // Dropzones haven't been cached yet — defer to `afterCache`.
        if (!this.trackedDroppables || this.trackedDroppables.length === 0) {
          this._pendingResponse = value;
          this._internals.setFormValue(JSON.stringify(value));
          return;
        }
        const getValue = (this as unknown as { getValue?: (v: string[]) => unknown }).getValue;
        const normalized = typeof getValue === 'function' ? getValue.call(this, value) : value;
        const responseEntries = Array.isArray(normalized)
          ? normalized
          : typeof normalized === 'string' && normalized.length > 0
            ? [normalized]
            : [];

        this.reset(false);
        responseEntries.forEach(entry => this.placeResponse(entry));

        const getResponse = (this as unknown as { getResponse?: () => unknown }).getResponse;
        const candidate = typeof getResponse === 'function' ? getResponse.call(this) : undefined;
        this._response = Array.isArray(candidate)
          ? candidate
          : (() => {
              this.cacheInteractiveElements();
              return this.responseFromState();
            })();
      } else {
        // Compatibility note:
        // legacy drag/drop behavior treats string response assignment as form-state only.
        // It does not replay placements into dropzones; only array-based input does.
        this._response = typeof value === 'string' && value.length > 0 ? [value] : [];
      }

      this._internals.setFormValue(JSON.stringify(this._response));
      // A restored or host-written response changes validity like a drop does (silently: a validate
      // never shows a message), so a form or an end attempt judges what is there now.
      if (this.trackedDroppables?.length) this.validate();
    }

    public override afterCache(): void {
      // Order no longer matters between these two. Auto-sizing used to write a `min-width` from the
      // widest chip that the configured width then had to run after and clear — `min-width` beats
      // `width` — which made a re-measurement enough to silently discard
      // `data-choices-container-width` again. `autoSizeDropzoneWidth` now suppresses that write at
      // the source, so there is nothing to undo and nothing to sequence.
      this.updateMinDimensionsForDropZones();
      this.applyConfiguredChoicesContainerWidth();
      if (this._pendingResponse !== undefined) {
        const pending = this._pendingResponse;
        this._pendingResponse = undefined;
        this.response = pending;
      }
    }

    /**
     * `data-choices-container-width` is an explicit authoring instruction, so the measured width
     * must not compete with it: auto-sizing derives that width from the widest chip and `min-width`
     * takes precedence over `width`, so a theme with roomy chips would silently widen the gap past
     * the authored value.
     *
     * Suppressing the measurement is how that is expressed — see `autoSizeDropzoneWidth`. The
     * height is still measured; only the axis the author has spoken for is given up.
     */
    public override get autoSizeDropzoneWidth(): boolean {
      return !this.dataset.choicesContainerWidth;
    }
    private applyConfiguredChoicesContainerWidth(): void {
      const configuredWidth = this.dataset.choicesContainerWidth;
      if (!configuredWidth) return;

      // Nothing to undo here: `autoSizeDropzoneWidth` is false whenever this attribute is set (see
      // the getter below), so the measurement never published a width in the first place. This used
      // to zero `--qti-dropzone-min-width` on the host instead, which only worked while it ran
      // strictly after the pass AND while the pass wrote to exactly one element — two facts that
      // stopped being true when the mixin gained re-measurement and a second write target.

      // `width` stays an inline style, deliberately. `qti-associable-hotspot` already carries an
      // inline width derived from its `coords`, and an authored container width must override
      // that — a custom property read from the element's own `:host` rule never could.
      this.trackedDroppables.forEach(droppable => {
        droppable.style.width = `${configuredWidth}px`;
        droppable.style.boxSizing = 'border-box';
      });
    }

    public shouldTreatBlockedMaxAsInvalid(): boolean {
      return true;
    }

    public shouldReturnToInventoryOnInventoryDrop(): boolean {
      return false;
    }

    /** QTI's custom message for a violated bound (`data-min-selections-message`, `data-max-selections-message`), if set. */
    private customMessage(kind: 'min' | 'max'): string | null {
      const message = this.getAttribute(`data-${kind}-selections-message`);
      return message && message.trim().length > 0 ? message : null;
    }

    public override allowDrop(_draggable: HTMLElement, droppable: HTMLElement): boolean {
      // Always allow dropping into drag containers (inventory).
      if (this.trackedDragContainers.includes(droppable)) {
        return true;
      }

      // Allow drop if:
      // 1. The droppable is tracked
      // 2. AND either: it's not disabled OR it has the data-drag-source marker (returning to source)
      const isTracked = this.trackedDroppables.includes(droppable);
      const isDisabled = droppable.hasAttribute('disabled');
      const isReturningToSource = droppable.hasAttribute('data-drag-source');

      // A full single-capacity target is still droppable when the chip comes from another target:
      // that is what a swap is. The sortable mixin used to arrange this implicitly, by moving the
      // occupant's DOM node out during the hover preview so the target stopped being at capacity.
      // A target that renders from data has no node to move, so the rule is stated outright.
      if (isDisabled && this.isSwapTarget(droppable)) {
        return true;
      }

      return isTracked && (!isDisabled || isReturningToSource);
    }

    public override handleDrop(draggable: HTMLElement, droppable: HTMLElement): void {
      // Capture the drag clone's position before it gets removed
      // The dragClone is the visual element being dragged
      const dragClonePosition = this.dragState.dragClone?.getBoundingClientRect();

      this.dropDraggableInDroppable(draggable, droppable, dragClonePosition);
      const identifier = draggable.getAttribute('identifier');

      if (identifier) {
        this.updateInventoryBasedOnMatchMax(identifier);
      }

      // Always refresh configured validity UI after user-driven drop changes.
      // This ensures inline messages clear immediately when state becomes valid again.
      this.validate();
      this.reportValidity({ trigger: 'change' });
    }

    public override handleInvalidDrop(dragSource: HTMLElement | null): void {
      const sourceDroppable = this.dragState.sourceDroppable;
      const currentTarget = this.dragState.currentTarget;
      const droppedOutsideKnownZones = !currentTarget;
      const inventoryReturnTarget = this.trackedDragContainers[0] || null;

      if (!dragSource) {
        return;
      }

      // Legacy compatibility:
      // If drag started from a dropzone and ended on host/background (no collision target),
      // interpret this as "return to inventory".
      if (sourceDroppable && droppedOutsideKnownZones && inventoryReturnTarget) {
        this.dropDraggableInDroppable(dragSource, inventoryReturnTarget);
      }
      // If drag started from a dropzone and the drop is invalid, restore only this
      // dragged instance back to its source droppable.
      else if (sourceDroppable && this.trackedDroppables.includes(sourceDroppable)) {
        // Released over nothing, having come from a dropzone: the chip goes back where it was, and
        // it travels there. The clone is still alive at this point — `handleDragEnd` removes it
        // only after `handleInvalidDrop` returns — so its rect is the chip's last real position.
        this.dropDraggableInDroppable(dragSource, sourceDroppable, this.dragState.dragClone?.getBoundingClientRect());
      } else if (hasDragChipState(dragSource, 'lifted')) {
        // Drag started from inventory: simply restore inventory visual state.
        this.restoreInventoryItem(dragSource, this.dragState.dragClone?.getBoundingClientRect());
        const identifier = dragSource.getAttribute('identifier');
        if (identifier) {
          // If this identifier is already fully placed (match-max reached),
          // keep the inventory item as a placeholder after invalid release.
          this.updateInventoryBasedOnMatchMax(identifier);
        }
        this.cacheInteractiveElements();
        this.checkAllMaxAssociations();
      }

      // Only flag "blocked due to max" when the user attempted to drop on
      // a disabled non-source target while global max is reached.
      // This avoids showing max-capacity errors for unrelated invalid drops
      // (e.g. dropping outside any known dropzone).
      const totalAssociations = this.totalAssociationsFromState();
      const maxReached = this.maxAssociations > 0 && totalAssociations >= this.maxAssociations;
      const attemptedDisabledTarget =
        !!currentTarget && currentTarget.hasAttribute('disabled') && !currentTarget.hasAttribute('data-drag-source');

      this._dropBlockedDueToMax = attemptedDisabledTarget && maxReached;
      this.validate();
      this.reportValidity({ trigger: 'change' });
    }

    /**
     * Fly a chip home from wherever it was last seen on screen.
     *
     * `from` is never read off `dragState` in here, and that is deliberate. Two different chips take
     * this path: the one the user dragged, whose origin is the drag clone, and the occupant a swap
     * evicted, whose origin is the dropzone it was sitting in. Reading the clone's rect for both
     * would launch the evicted chip out of the cursor, from a place it had never been.
     */
    public animateReturn(element: HTMLElement | undefined, from: DOMRect | undefined): void {
      if (!element || !from || !this.enableFlipAnimations) return;
      // A frame late, on purpose. A declarative target's chips are rendered by Lit on a microtask,
      // so measuring the chip's resting box straight after `placeChip` reads the box it had before
      // the render. FLIP would then invert against the wrong "last" and the chip would arrive
      // somewhere other than where it is.
      requestAnimationFrame(() => {
        animateFlip(element, flipStateFromRect(from), this.flipAnimationConfig);
      });
    }

    public restoreInventoryItem(dragSource: HTMLElement, from?: DOMRect): void {
      clearDragChipStates(dragSource);
      dragSource.style.display = '';
      dragSource.style.position = '';
      this.animateReturn(dragSource, from);
    }

    private placeResponse(response: string): void {
      const [dropIdentifier, ...dragIdentifiers] = response.split(' ').reverse();
      const droppable = this.trackedDroppables.find(d => d.getAttribute('identifier') === dropIdentifier);
      if (!droppable) return;

      dragIdentifiers.forEach(dragId => {
        if (!dragId) return;

        const fromInventory = findInventoryItems(this.trackedDragContainers, dragId).at(0);
        const draggable = fromInventory || this.trackedDraggables.find(d => d.getAttribute('identifier') === dragId);
        if (!draggable) return;

        this.dropDraggableInDroppable(draggable, droppable);
      });
    }

    private dropDraggableInDroppable(
      draggable: HTMLElement,
      droppable: HTMLElement,
      dragClonePosition?: DOMRect
    ): void {
      const isDragContainer = this.trackedDragContainers.includes(droppable);

      if (isDragContainer) {
        // Optional legacy compatibility:
        // for some interactions, dropping an inventory item back onto inventory
        // clears placed clones for that identifier.
        if (!this.dragState.sourceDroppable) {
          if (this.shouldReturnToInventoryOnInventoryDrop()) {
            this.returnToInventory(draggable, dragClonePosition);
            this._dropBlockedDueToMax = false;
            this.validate();
            return;
          }

          // Keep the inventory source item in place for interactions that don't
          // use "drop to inventory clears placed clones" semantics (e.g. gap-match).
          this.restoreInventoryItem(draggable, dragClonePosition);
          this.cacheInteractiveElements();
          this.checkAllMaxAssociations();
          this._dropBlockedDueToMax = false;
          this.validate();
          return;
        }

        const identifier = draggable.getAttribute('identifier');
        this.removeChipFromDroppable(this.droppableHolding(draggable), draggable);

        if (identifier) {
          this.restoreOriginalInInventory(identifier, dragClonePosition);
        }

        this.cacheInteractiveElements();
        this.checkAllMaxAssociations();

        // Clear the blocked flag and re-validate since we've removed an association
        this._dropBlockedDueToMax = false;
        this.validate();

        return;
      }

      const parsedMatchMax = parseInt(droppable.getAttribute('match-max') || '1', 10);
      const matchMax = Number.isNaN(parsedMatchMax) ? 1 : parsedMatchMax;
      const allowsMultiple = matchMax === 0 || matchMax > 1;

      // FLIP: First - capture positions of existing children in droppable
      const existingChildren = Array.from(droppable.querySelectorAll<HTMLElement>('[data-draggable="true"]'));
      const flipStates =
        this.enableFlipAnimations && existingChildren.length > 0 ? captureMultipleFlipStates(existingChildren) : null;

      if (!allowsMultiple) {
        const existing =
          this.chipsIn(droppable)[0] ??
          (this.isDeclarativeTarget(droppable) ? null : droppable.querySelector('[data-draggable="true"]'));
        if (existing) {
          const existingId = existing.getAttribute('identifier');
          // Where the evicted occupant is standing right now. Taken before it is removed, because
          // afterwards it has no box to measure — and it is *this* rect it should travel from, not
          // the dragged chip's clone.
          const evictedFrom = (existing as HTMLElement).getBoundingClientRect();
          this.removeChipFromDroppable(droppable, existing as HTMLElement);

          // A single-capacity target that already holds a chip and receives one *from another
          // target* swaps them: the occupant takes the dragged chip's vacated place. Dragged from
          // the inventory instead, the occupant simply goes back to the bank.
          //
          // Non-declarative targets get this from the sortable mixin's hover preview, which moves
          // the occupant's DOM node. A target that renders from data has no node to move.
          const source = this.dragState.sourceDroppable;
          const swapInto =
            this.isDeclarativeTarget(droppable) && source && source !== droppable && this.isDeclarativeTarget(source)
              ? source
              : null;

          if (swapInto) {
            this.placeChip(swapInto, existing as HTMLElement);
            setDropFilled(swapInto, true);
            this.animateReturn(existing as HTMLElement, evictedFrom);
          } else if (existingId) {
            this.restoreOriginalInInventory(existingId, evictedFrom);
          }
        }
      }

      const cleanClone = draggable.cloneNode(true) as HTMLElement;
      cleanClone.removeAttribute('style'); // Remove inline styles from the clone
      cleanClone.removeAttribute('data-keyboard-dragging'); // Remove keyboard dragging indicator
      cleanClone.setAttribute('data-draggable', 'true');
      cleanClone.setAttribute('tabindex', '0');

      // FLIP: Last - add the new element (this may cause siblings to shift)
      if (this.isDeclarativeTarget(droppable)) {
        // A chip inside the target's shadow root is unreachable by tag, attribute or `:state()`
        // from the document — `::part()` is the only way in, and a bare `::part(chip)` matches in
        // any shadow root. Without this the chip renders unstyled, which the invariance spec
        // catches as "a chip is not the same size wherever it lives".
        // A text chip also carries `text`, so a theme can give a word a label box where it leaves
        // an image tile plain (graphic-gap-match takes both).
        cleanClone.setAttribute('part', cleanClone.localName === 'qti-gap-text' ? 'chip text' : 'chip');
        // Parts do not chain: `::part(chip)::part(control)` is inert. The chip forwards its own
        // inner parts up one level as `chip-control` / `chip-label` (CONTRACT.md §3 rule 9): under
        // their bare names they would collide with the target's own `control` and `label` in the
        // same shadow root, and a `::part(label)` meant for the card would pad the chip too. Drawing the grip
        // on the chip host instead would have worked, but it moves the glyph for every *other*
        // interaction's chips as well.
        // `correction` and its verdict tokens are forwarded under their own names: the theme reaches
        // the badge with a bare `::part(correction candidate-correct)` wherever the chip lives.
        cleanClone.setAttribute(
          'exportparts',
          [
            'control: chip-control, label: chip-label',
            'correction, candidate-correct, candidate-incorrect, candidate-partial'
          ].join(', ')
        );
        // Cloned once, here — never inside `render()`, which would mint a new node per update and
        // lose focus, transitions and the chip's own shadow root.
        this.placeChip(droppable, cleanClone);
      } else if (droppable.tagName === 'SLOT') {
        cleanClone.setAttribute('slot', droppable.getAttribute('name') || '');
      } else if (droppable.tagName === 'QTI-SIMPLE-ASSOCIABLE-CHOICE') {
        cleanClone.setAttribute('slot', 'qti-simple-associable-choice');
        droppable.appendChild(cleanClone);
      } else {
        droppable.appendChild(cleanClone);
      }

      // Every drop target says it is occupied, not just the one branch that used to.
      setDropFilled(droppable, true);
      // Publish placement so a declarative target re-renders before anything measures it.
      this.syncDragDropState();

      if (flipStates && this.enableFlipAnimations) {
        animateMultipleFlips(flipStates, this.flipAnimationConfig);
      }

      // FLIP: Animate the newly dropped element from drag position to final position
      if (dragClonePosition && this.enableFlipAnimations) {
        requestAnimationFrame(() => {
          const finalPosition = cleanClone.getBoundingClientRect();

          const deltaX = dragClonePosition.left - finalPosition.left;
          const deltaY = dragClonePosition.top - finalPosition.top;

          // Only animate if there's actual movement
          if (deltaX !== 0 || deltaY !== 0) {
            cleanClone.animate(
              [{ transform: `translate(${deltaX}px, ${deltaY}px)` }, { transform: 'translate(0, 0)' }],
              {
                duration: this.flipAnimationConfig.duration || 200,
                easing: this.flipAnimationConfig.easing || 'ease',
                fill: 'both'
              }
            );
          }
        });
      }

      const identifier = draggable.getAttribute('identifier');
      if (identifier) {
        this.updateInventoryBasedOnMatchMax(identifier);
      }

      this.cacheInteractiveElements();
      this.checkAllMaxAssociations();
    }

    private returnToInventory(element: HTMLElement, from?: DOMRect): void {
      const identifier = element.getAttribute('identifier');
      if (identifier) {
        // Remove all clones of this item from drop zones
        this.trackedDroppables.forEach(droppable => {
          const clones = this.chipsIn(droppable).filter(chip => chip.getAttribute('identifier') === identifier);
          clones.forEach(clone => this.removeChipFromDroppable(droppable, clone));
          if (clones.length > 0 && this.chipsIn(droppable).length === 0) {
            setDropFilled(droppable, false);
          }
        });

        this.restoreOriginalInInventory(identifier, from);
      }
      this.cacheInteractiveElements();
      this.checkAllMaxAssociations();
    }

    /**
     * @param from where the chip was last painted on screen. Given one, the restored inventory item
     * travels back from there instead of blinking into the bank. The bank's *other* chips still
     * FLIP from their own captured positions, since removing a placeholder can rewrap the row.
     */
    public restoreOriginalInInventory(identifier: string, from?: DOMRect): void {
      const inventoryItems = findInventoryItems(this.trackedDragContainers, identifier);

      // FLIP: First - capture positions of the items that merely *shift* when the hole closes.
      //
      // The returning items themselves are excluded. They are still hidden at this point, so their
      // rect is 0×0 at the viewport origin, and FLIP read that as their "first" state: the chip
      // animated in from the top-left corner of the screen at scale(0). It travels from `from`
      // instead, which is where the user last saw it.
      const returning = new Set<HTMLElement>(inventoryItems);
      const shiftingItems: HTMLElement[] = [];
      this.trackedDragContainers.forEach(container => {
        container
          .querySelectorAll<HTMLElement>('[data-draggable="true"]')
          .forEach(item => !returning.has(item) && shiftingItems.push(item));
      });

      const flipStates =
        this.enableFlipAnimations && shiftingItems.length > 0 ? captureMultipleFlipStates(shiftingItems) : null;

      // FLIP: Last - restore the inventory items (may cause reflow)
      inventoryItems.forEach(item => {
        clearDragChipStates(item);
        item.style.display = '';
        item.style.visibility = 'visible';
      });

      // FLIP: Invert & Play - animate items that may have shifted
      if (flipStates && this.enableFlipAnimations) {
        animateMultipleFlips(flipStates, this.flipAnimationConfig);
      }

      // ...and fly the chip itself home, from the dropzone or the cursor it left.
      inventoryItems.forEach(item => this.animateReturn(item, from));
    }

    public updateInventoryBasedOnMatchMax(identifier: string): void {
      const inventoryItems = findInventoryItems(this.trackedDragContainers, identifier);
      const matchMax = getMatchMaxValue(this.trackedDraggables, identifier);

      // Count only items placed in dropzones, not in inventory/drag containers
      const placedInDropzones = this.trackedDroppables.reduce((count, droppable) => {
        if (this.isDeclarativeTarget(droppable)) {
          return count + this.chipsIn(droppable).filter(c => c.getAttribute('identifier') === identifier).length;
        }
        return count + droppable.querySelectorAll(`[identifier="${identifier}"]`).length;
      }, 0);

      // This source chip's copies are all placed — it becomes the hole they left behind.
      inventoryItems.forEach(item => {
        setDragChipState(item, 'used', matchMax !== 0 && placedInDropzones >= matchMax);
      });
    }

    public checkAllMaxAssociations(): void {
      const totalAssociations = this.totalAssociationsFromState();
      // Off unless the host asks: QTI renders a message "upon violation of the max-associations
      // constraint" (vocabulary §1.2.8.3), so the candidate must be able to go over it.
      const disableAtMax = this.resolveDisableAfterMaxReached({ defaultWhenUnset: false });

      const maxReached = this.maxAssociations > 0 && totalAssociations >= this.maxAssociations;

      this.trackedDroppables.forEach(droppable => {
        // Don't disable the source droppable during an active drag
        const isDragSource = droppable.hasAttribute('data-drag-source');
        const isAtCapacity = this.droppableAtCapacityFromState(droppable);

        setDropFull(droppable, (isAtCapacity || (disableAtMax && maxReached)) && !isDragSource);
      });
    }

    public override saveResponse(): void;
    public override saveResponse(value: string | string[], state?: string | null): void;
    /**
     * Publishes the response. `state` is the interaction's own state, kept by the item under the
     * response identifier (`interactionState` in a test's `DeliveryState`): `null` clears it, and
     * leaving it out leaves what the item holds.
     */
    public override saveResponse(value?: string | string[], state?: string | null): void {
      const getResponse = (this as unknown as { getResponse?: () => unknown }).getResponse;
      const candidate = value ?? (typeof getResponse === 'function' ? getResponse.call(this) : undefined);
      const responseData = Array.isArray(candidate)
        ? candidate
        : typeof candidate === 'string'
          ? [candidate]
          : (() => {
              this.cacheInteractiveElements();
              return this.responseFromState();
            })();

      // Persist response state without mutating the DOM tree.
      // Using the response setter here can trigger reset/replay flows that clear
      // partially completed interactions (e.g. associate left side dropped first).
      this._response = responseData;
      this._internals.setFormValue(JSON.stringify(this._response));

      this.dispatchEvent(
        new CustomEvent('qti-interaction-response', {
          bubbles: true,
          composed: true,
          detail: {
            responseIdentifier: (this as unknown as { responseIdentifier?: string }).responseIdentifier,
            response: responseData,
            ...(state !== undefined ? { state } : {})
          }
        })
      );

      this.requestUpdate();
    }

    override reset(): void;
    override reset(save: boolean): void;
    override reset(save = true): void {
      this.trackedDroppables.forEach(droppable => {
        this.clearChips(droppable);
      });

      this.trackedDraggables.forEach(draggable => {
        const identifier = draggable.getAttribute('identifier');
        if (identifier) {
          this.restoreOriginalInInventory(identifier);
        }
      });

      this.resetDragState();
      this.cacheInteractiveElements();
      // Every target is empty again, so none is full: recompute capacity, or a target that held a
      // chip before the reset keeps refusing drops. And a fresh attempt waits for a submit before
      // it shows a too-few message (Interaction.reportValidity); this override skips super.reset().
      this.trackedDroppables.forEach(droppable => setDropFull(droppable, false));
      this.checkAllMaxAssociations();
      this.resetValidityReport();

      this._response = [];
      this._internals.setFormValue(JSON.stringify(this._response));

      if (save) {
        this.saveResponse();
      }
    }

    public override validate(): boolean {
      const totalAssociations = this.totalAssociationsFromState();

      const atMaxCapacity = this.maxAssociations > 0 && totalAssociations >= this.maxAssociations;
      const exceedsMax = this.maxAssociations > 0 && totalAssociations > this.maxAssociations;
      const belowMin = this.minAssociations > 0 && totalAssociations < this.minAssociations;

      let validityMessage = '';
      let isValid = true;
      let kind: ValidityKind = 'other';

      // Priority order: exceedsMax > (atMaxCapacity && blockedDrop) > belowMin
      if (exceedsMax) {
        kind = 'max';
        // QTI conformance: default platform message format
        validityMessage =
          this.customMessage('max') ||
          `You've selected too many associations. Maximum allowed is ${this.maxAssociations}.`;
        isValid = false;
      } else if (atMaxCapacity && this._dropBlockedDueToMax && this.shouldTreatBlockedMaxAsInvalid()) {
        kind = 'max';
        validityMessage =
          this.customMessage('max') ||
          `You've selected too many associations. Maximum allowed is ${this.maxAssociations}.`;
        isValid = false;
      } else if (belowMin) {
        kind = 'min';
        validityMessage =
          this.customMessage('min') ||
          `Please select at least ${this.minAssociations} ${this.minAssociations === 1 ? 'association' : 'associations'}.`;
        isValid = false;
        // Clear the blocked flag since we're now in a different error state
        this._dropBlockedDueToMax = false;
      } else {
        // Clear the blocked flag when validation passes
        this._dropBlockedDueToMax = false;
      }

      const validityAnchor = this.trackedDroppables[0] ?? this.trackedDraggables[0] ?? this;
      this.setInteractionValidity(isValid, validityMessage, validityAnchor, { suppressInline: true, kind });

      return isValid;
    }

    public override reportValidity(options?: { trigger?: ValidityTrigger }): boolean {
      return super.reportValidity(options);
    }
  }

  return DragDropSlottedElement as unknown as Constructor<DragDropSlotted> & T;
};
