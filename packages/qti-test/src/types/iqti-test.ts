import type { ITestNavigationMixin } from '../mixins/test-navigation.mixin';
import type { ITestStateMixin } from '../mixins/test-state.mixin';
import type { ItemVariableValue } from '../mixins/test-base';
import type { LitElement } from 'lit';
import type { ConfigContext, ItemContext, TestContext } from '@qti-components/base';
import type { SessionContext, View } from '@qti-components/base';
import type { OutcomeVariable, VariableDeclaration } from '@qti-components/base';

/*
 * `ITestNavigationMixin` is declared beside the class it describes, in
 * ../mixins/test-navigation.mixin, and re-exported here so this module's public surface is
 * unchanged. Keeping the declaration there is what lets the mixin `implements` it — the
 * compiler then holds the interface and the class together — while the imports still run
 * one way, types -> mixin, which `pnpm madge` requires.
 */
export type { ITestNavigationMixin, ITestStateMixin };

/** @public */
export interface IQtiTest extends LitElement, ITestNavigationMixin, ITestProcessingMixin, ITestStateMixin, IMyQtiTest {}

/** @public */
export interface IMyQtiTest {
  // Properties from TestBase
  /** @deprecated Read `state` to persist, `computedContext` in a plugin, `item(id)` for one item's variables. Removed in 11. */
  testContext: Readonly<TestContext>;
  /** @deprecated Read `state` to persist, `computedContext` in a plugin; set `view` on `qti-test`. Removed in 11. */
  sessionContext: Readonly<SessionContext>;
  configContext: ConfigContext;
  /** Who looks at the test: `candidate` (the default), `scorer`, … An input, never stored in `state`. */
  view: View;

  // Methods from TestBase
  /** Sets values on one item, keyed by its `qti-assessment-item-ref` identifier. */
  updateItemVariables(itemRefID: string, variables: readonly ItemVariableValue[], state?: ItemContext['state']): void;
}

/** @public */
export interface ITestProcessingMixin {
  // Methods from TestProcessingMixin
  updateOutcomeVariable(identifier: string, value: string | string[] | undefined): void;
  getOutcome(identifier: string): Readonly<OutcomeVariable>;
  getVariable(identifier: string): Readonly<VariableDeclaration<string | string[] | null>>;
  outcomeProcessing(): boolean;
}
