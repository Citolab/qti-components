/**
 * Internals other @qti-components packages share. Not part of the public API: no compatibility
 * promise, may change in any release (plans/host-api.md).
 * @packageDocumentation
 */
export { ActiveElementMixin } from './mixins/active-element/active-element.mixin';
export type { ActiveElementMixinInterface, ActiveElementOptions } from './mixins/active-element/active-element.mixin';
export { ChoicesMixin } from './mixins/choices/choices.mixin';
export { findGraphic, positionShapes } from './internal/hotspots/hotspot';
export type { Graphic } from './internal/hotspots/hotspot';
export { matchesPatternMask } from './internal/pattern-mask/pattern-mask';
