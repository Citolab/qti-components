import './register.js';

export {
  QtiAssessmentItemRef,
  QtiAssessmentSection,
  QtiAssessmentTest,
  QtiBranchRule,
  QtiItemSessionControl,
  QtiNumberPresented,
  QtiNumberSelected,
  QtiOutcomeProcessing,
  QtiPreCondition,
  QtiTest,
  QtiTestFeedback,
  QtiTestPart,
  QtiTestVariables,
  TestContainer,
  TestEndAttempt,
  TestNavigation,
  TestNext,
  TestPrev
} from './components/index.js';
export * from './plugins/index.js';
export * from './plugin-state.js';
export * from './computed-tree.js';
export * from './state-from-contexts.js';
export * from './types/iqti-test.js';
export type { ItemVariableValue } from './mixins/test-base.js';
export type { PostLoadTestTransformCallback, PostLoadTransformCallback } from './mixins/test-navigation.mixin.js';
export type { Condition } from './internal/evaluate-condition.js';
export type { AssessmentResultOptions } from './mixins/test-state.mixin.js';
export type { CatEngine, CatNextItems } from './types/cat-engine.js';
export { assessmentResultXml } from '@qti-components/delivery';
export type {
  AssessmentResult,
  ItemResult,
  OutcomeVariableResult,
  ResponseVariableResult,
  ResultBaseType,
  ResultCardinality,
  ResultContext,
  ResultSessionStatus,
  ResultValue,
  TestResult
} from '@qti-components/delivery';
// The details of the public events, and the event map `HTMLElementEventMap` extends with them.
export type {
  NavigationFailure,
  NavigationTarget,
  PublicEventMap,
  PublicEventName,
  StateRefusal
} from './public-events.js';
export type {
  QtiTestPluginState,
  QtiTestState,
  QtiTestStateItem,
  QtiTestStateSession,
  QtiTestStateValue,
  QtiTestStopwatch,
  QtiTestTiming
} from './types/qti-test-state.js';
