import './context/context-root';
import './register';

// Public: listed in plans/host-api.md. Shared internals are in ./internal.
export type { ComputedItemContext } from './context/types/computed-item.types';
export { computedContext } from './context/computed.context';
export type {
  ComputedContext,
  ComputedItem,
  ComputedSection,
  ComputedTestPart,
  ComputedTimeLimit,
  ItemLifecycleState,
  ItemRules,
  SessionControl
} from './context/types/computed.types';
export { configContext } from './context/config.context';
export type { ConfigContext, ValidationDisplayMode } from './context/config.context';
export type { ChoiceRole, InteractionContext } from './context/interaction.context';
export type { ItemContext } from './context/types/item.types';
export type { QtiItemState } from './context/types/qti-item-state.types';
export { asSeed, qtiContext } from './context/qti.context';
export type { QtiContext, QtiContextType, Seed } from './context/qti.context';
export { sessionContext } from './context/session.context';
export type { SessionContext, View } from './context/session.context';
export { testContext } from './context/test.context';
export type { SubmittedTestContext, TestContext } from './context/test.context';
export { Interaction } from './abstract/interaction';
export type { ValidityKind, ValidityTrigger } from './abstract/interaction';
export { QtiVariableDeclaration } from './abstract/qti-variable-declaration';
export { QtiConditionExpression } from './abstract/qti-condition-expression';
export { QtiFeedback } from './abstract/qti-feedback';
export { QtiExpression } from './abstract/qti-expression';
export type { QtiExpressionBase } from './abstract/qti-expression';
export type { BaseType, Calculate, Cardinality, ResponseInteraction } from './lib/expression-result';
export type {
  FormAssociatedInteraction,
  ReadonlyInteraction,
  RegisteredInteraction,
  ResettableInteraction,
  ResponseInteractionElement,
  ValidatableInteraction
} from './lib/interaction.interface';
export type {
  InterpolationTableEntry,
  OutcomeVariable,
  QtiAreaMapEntry,
  QtiAreaMapping,
  QtiMapEntry,
  QtiMapping,
  ResponseVariable,
  TemplateVariable,
  VariableDeclaration,
  VariableValue,
  areaShape
} from './lib/variables';
export type { QtiRuleBase } from './lib/qti-rule-base';
export type { DeliveryOptionsInterface } from './mixins/delivery-options.mixin';
export type { ResponseValue } from './lib/response';
export type { RecordValue } from './lib/record';
export { registerCustomOperator, unregisterCustomOperator } from './lib/custom-operators';
export type { CustomOperator, CustomOperatorValue } from './lib/custom-operators';
