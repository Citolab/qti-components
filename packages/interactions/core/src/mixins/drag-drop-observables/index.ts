/*
 * Re-exported here as well as from its own folder: it used to be part of DragDropSlottedMixin, so
 * this is where a consumer looks for it. The editor imports it from the dedicated subpath.
 */
export { DropzoneAutoSizeMixin } from '../dropzone-auto-size/dropzone-auto-size.mixin';
export type { DropzoneAutoSize, DropzoneAutoSizeTargets } from '../dropzone-auto-size/dropzone-auto-size.mixin';

export { DragDropCoreMixin } from './drag-drop-core.mixin';
export { DragDropSlottedMixin } from './drag-drop-slotted.mixin';
export { DragDropSortableMixin } from './drag-drop-sortable.mixin';
export { DragDropSlottedSortableMixin } from './drag-drop-slotted-sortable.mixin';

export type { DragDropSlotted } from './drag-drop-slotted.mixin';
export type { DragDropSlottedSortable } from './drag-drop-slotted-sortable.mixin';

export {
  VerticalListSortingStrategy,
  HorizontalListSortingStrategy,
  defaultSortingStrategy
} from './strategies/sorting.strategy';
export type { SortingStrategy, InsertPosition } from './strategies/sorting.strategy';

export {
  captureFlipState,
  captureMultipleFlipStates,
  calculateInversion,
  animateFlip,
  animateMultipleFlips,
  performFlip,
  DEFAULT_FLIP_OPTIONS
} from './utils/flip.utils';
export type { FlipState, FlipAnimationOptions } from './utils/flip.utils';

// Sortable utilities for composition
export {
  createSortableDragContext,
  resetSortableDragContext,
  createDropPlaceholder,
  placePlaceholderAtPosition,
  finalizeSortableDrop,
  cancelSortableDrag,
  reorderDOMByIdentifiers,
  collectIdentifiersInOrder,
  isElementInContainer,
  insertionIndex,
  insertionIndexWrapped
} from './utils/sortable.utils';
export { withinReach, distanceToRect, DROP_SLACK, DROP_MAGNET } from './utils/collision.utils';
export {
  startAutoScroll,
  autoScrollSpeed,
  autoScrollDelta,
  scrollChain,
  AUTO_SCROLL_CONTAINER_EDGE,
  AUTO_SCROLL_VIEWPORT_EDGE,
  AUTO_SCROLL_MAX_SPEED
} from './utils/auto-scroll';
export type { AutoScroller } from './utils/auto-scroll';
export {
  setDragChipState,
  hasDragChipState,
  clearDragChipStates,
  setDropFlag,
  findDraggableTarget
} from './utils/drag-drop.utils';
export type {
  SortableDragContext,
  PlaceholderConfig,
  PlacePlaceholderOptions,
  FinalizeSortableDropOptions
} from './utils/sortable.utils';
