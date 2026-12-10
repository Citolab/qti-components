/**
 * What a plugin in another package builds on, with no registration side effect: the public events
 * and their helpers, the typed read of plugin state, the state types, and the look of the test
 * controls. `@qti-components/extended` is the consumer; a plugin of your own may use it too.
 */
import * as styles from './components/styles.js';

export { dispatchPublic, listenPublic, PUBLIC_EVENTS } from './public-events.js';
export type {
  NavigationFailure,
  NavigationTarget,
  PublicEventMap,
  PublicEventName,
  StateRefusal
} from './public-events.js';
export { pluginState } from './plugin-state.js';
export { activeItem, activeSection, activeTestPart, itemsInOrder, sectionsInOrder } from './computed-tree.js';
export type {
  QtiTestPluginState,
  QtiTestState,
  QtiTestStateItem,
  QtiTestStateSession,
  QtiTestStateValue,
  QtiTestStopwatch,
  QtiTestTiming
} from './types/qti-test-state.js';
// The types the members above use, so a plugin can name them without a second import.
export type {
  BaseType,
  Cardinality,
  ComputedContext,
  ComputedItem,
  ComputedItemContext,
  ComputedSection,
  ComputedTestPart,
  ComputedTimeLimit,
  ItemLifecycleState,
  ItemRules,
  SessionControl,
  VariableDeclaration,
  VariableValue,
  View
} from '@qti-components/base';
export type { PublicEventDeclaration } from '@qti-components/elements/public-events';
/**
 * The look of the test controls, for our plugins in `@qti-components/extended`.
 * @internal
 */
export const controlStyles = styles;
