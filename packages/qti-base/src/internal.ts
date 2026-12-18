/**
 * Internals other @qti-components packages share. Not part of the public API: no compatibility
 * promise, may change in any release (plans/host-api.md).
 * @packageDocumentation
 */
export { DeliveryOptionsMixin, SHARED_DELIVERY_OPTIONS } from './mixins/delivery-options.mixin';
export { interactionContext } from './context/interaction.context';
export { itemContext } from './context/item.context';
export { computedItemContext } from './context/computed-item.context';
export { itemContextVariables } from './context/types/item.types';
export { INITIAL_SESSION_CONTEXT } from './context/session.context';
export { SESSION_CONTEXT, TEST_CONTEXT } from './context/test-keys';
export { INITIAL_TEST_CONTEXT, submittedTestContext } from './context/test.context';
export { boxSizing } from './styles/box-sizing.styles';
export { dropRegion } from './styles/drop-region.styles';
export { validationMessage } from './styles/validation-message.styles';
export { parseResponseAttribute, responseAttributeConverter, serializeResponseAttribute } from './lib/response';
export type { integer } from './lib/expression-result';
export { inferRecordFieldBaseType, isRecordValue, readRecordFieldValues } from './lib/record';
export { QtiExitResponseSignal, QtiExitTestSignal } from './lib/qti-rule-base';
export { getCustomOperator } from './lib/custom-operators';
export { findItemVariable } from './lib/item-variable-reference';
export { hasState, setState } from './utils/state-aliases';
export { ScoringHelper } from './utils/scoring-helper';
export { convertNumberToUniversalFormat, removeDoubleSlashes } from './utils/utils';
