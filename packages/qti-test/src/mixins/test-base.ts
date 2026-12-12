import { ContextProvider, provide } from '@lit/context';
import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';

import { testContext } from '@qti-components/base';
import { INITIAL_TEST_CONTEXT, submittedTestContext } from '@qti-components/base/internal';
import { type SessionContext, sessionContext } from '@qti-components/base';
import { INITIAL_SESSION_CONTEXT } from '@qti-components/base/internal';

import { LiveValues } from '../internal/live-values';
import { listenPublic } from '../public-events';

import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiAssessmentItemRef } from '../components/qti-assessment-item-ref/qti-assessment-item-ref';
import type { QtiAssessmentTest } from '../components/qti-assessment-test/qti-assessment-test';
import type { ConfigContext, QtiContext } from '@qti-components/base';
import type { ItemContext } from '@qti-components/base';
import type { TestContext } from '@qti-components/base';
import type { VariableDeclaration, VariableValue } from '@qti-components/base';
import type { DeliveryState } from '@qti-components/delivery';
import type { ItemWrite } from '../internal/live-values';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

export interface TestBaseInterface extends LitElement {
  /** @deprecated Read `state` to persist, `computedContext` in a plugin, `item(id)` for one item's variables. Removed in 11. */
  get testContext(): Readonly<TestContext>;
  set testContext(value: Readonly<TestContext>);
  /** @deprecated Read `state` to persist, `computedContext` in a plugin; set `view` on `qti-test`. Removed in 11. */
  sessionContext: Readonly<SessionContext>;
  configContext?: Readonly<ConfigContext>;
  /** Provided by `qti-test`. */
  qtiContext?: Readonly<QtiContext>;
  _testElement: QtiAssessmentTest;
  updateItemVariables(itemRefID: string, variables: readonly ItemVariableValue[], state?: ItemContext['state']): void;
  /** @internal */
  updateItemComment(itemRefID: string, comment: string | null): void;
  /** @internal The live values (roadmap 1 T8d2); write through the commands. */
  readonly deliveryState: Readonly<DeliveryState>;
  /** @internal A test-level outcome declaration registers itself, with its value. */
  registerTestOutcome(declaration: VariableDeclaration<string | string[] | null>): void;
  /** @internal Sets test outcomes by identifier; one the test does not declare is ignored. */
  setTestOutcomeValues(values: readonly { identifier: string; value: unknown }[]): void;
  /** @internal The candidate submits these item instances: expressions read their responses from now on. */
  submitItems(itemRefIds: readonly string[]): void;
  /** @internal After a restore: every item instance with an attempt counted gets its values as submitted. */
  submitAttemptedItems(): void;
  /** @internal Holds a background run's outcomes for an item until its part is submitted; null clears them. */
  holdOutcomes(itemRefID: string, outcomes: readonly { identifier: string; value: unknown }[] | null): void;
  /** @internal The outcomes held for an item, cleared as they are taken. */
  takeHeldOutcomes(itemRefID: string): { identifier: string; value: string | string[] | null }[];
  /** @internal The simultaneous test part is handed in (or ended by a limit): listed in `submittedParts`. */
  submitPart(testPart: string): void;
  /** @internal Whether the simultaneous test part was handed in. */
  partSubmitted(testPart: string): boolean;
  /** @internal A restored state's parts handed in; replaces the live list, none clears it. */
  restoreSubmittedParts(testParts: readonly string[]): void;
}

/**
 * A value to set on an item; `type` is only needed for a variable the item does not declare.
 *
 * @public
 */
export type ItemVariableValue = Pick<VariableValue<string | string[] | null>, 'identifier' | 'value'> &
  Partial<Pick<VariableValue<string | string[] | null>, 'type'>>;

export const TestBaseMixin = <T extends Constructor<LitElement>>(superClass: T) => {
  abstract class TestBaseClass extends superClass implements TestBaseInterface {
    /** The candidate's values, live; `testContext` is derived from them after every write. */
    #values = new LiveValues();
    #testContext: Readonly<TestContext> = INITIAL_TEST_CONTEXT;
    #warnedAssign = false;
    #provider = new ContextProvider(this, { context: testContext, initialValue: INITIAL_TEST_CONTEXT });
    /** What expressions read: the test context with the submitted responses (roadmap 1 T8d3). */
    #submittedProvider = new ContextProvider(this, {
      context: submittedTestContext,
      initialValue: INITIAL_TEST_CONTEXT
    });

    /**
     * The test as its items and expressions see it: every item-ref with its variables (declaration
     * and value), interaction state and comment, and the test outcomes. Read only: derived from the
     * test's state after every change, so it is never stale and never written from outside.
     *
     * Assigning it is ignored, with one console warning per element (10.0). To resume, assign `state`; a test
     * context stored by 9.x is turned into one with `stateFromContexts`. To set values, use
     * `updateItemVariables`.
     *
     * @deprecated Read `state` to persist, `computedContext` in a plugin, `item(id)` for one item's variables. Removed in 11.
     */
    get testContext(): Readonly<TestContext> {
      return this.#testContext;
    }

    set testContext(_value: Readonly<TestContext>) {
      // Once per element: hosts assign it in effects that run often.
      if (this.#warnedAssign) return;
      this.#warnedAssign = true;
      console.warn(
        '[qti-test] Assigning testContext is ignored: it is derived from the test state. To resume, assign `state` (a stored 9.x testContext: `state = stateFromContexts(testContext, sessionContext)`); to set values, call `updateItemVariables`.'
      );
    }

    /** @internal */
    get deliveryState(): Readonly<DeliveryState> {
      return this.#values.delivery;
    }

    /** @internal */
    registerTestOutcome(declaration: VariableDeclaration<string | string[] | null>): void {
      this.#values.registerOutcome(declaration);
      this.#commit();
    }

    /** @internal */
    setTestOutcomeValues(values: readonly { identifier: string; value: unknown }[]): void {
      this.#values.setOutcomes(values);
      this.#commit();
    }

    /** @internal */
    submitItems(itemRefIds: readonly string[]): void {
      this.#values.submit(itemRefIds);
      this.#commit();
    }

    /** @internal */
    submitAttemptedItems(): void {
      this.#values.submitAttempted();
      this.#commit();
    }

    /**
     * Derives the test context again, at once, so the next read (the next rule of an outcome
     * processing run) sees this write; then provides it and lets `updated()` see the change.
     */
    #commit(): void {
      const previous = this.#testContext;
      this.#testContext = this.#values.view();
      this.#provider.setValue(this.#testContext);
      this.#submittedProvider.setValue(this.#values.submittedView());
      this.requestUpdate('testContext', previous);
    }

    #writeItem(id: string, write: ItemWrite): void {
      if (this.#values.writeItem(id, write)) this.#commit();
    }

    /**
     * Holds the outcomes a background run gave an item of a part with simultaneous submission, until
     * the part is submitted (`plans/qti-decisions.md` Q-3); null clears them. They go to the state,
     * not to the item's variables.
     * @internal
     */
    holdOutcomes(itemRefID: string, outcomes: readonly { identifier: string; value: unknown }[] | null): void {
      this.#writeItem(itemRefID, { pendingOutcomes: outcomes });
    }

    /** @internal */
    submitPart(testPart: string): void {
      this.#values.submitPart(testPart);
      this.#commit();
    }

    /** @internal */
    partSubmitted(testPart: string): boolean {
      return this.#values.delivery.submittedParts?.includes(testPart) ?? false;
    }

    /** @internal */
    restoreSubmittedParts(testParts: readonly string[]): void {
      this.#values.restoreSubmittedParts(testParts);
      this.#commit();
    }

    /**
     * The outcomes held for an item, cleared as they are taken: the part is submitted and they become
     * the item's outcomes. Empty when nothing is held.
     * @internal
     */
    takeHeldOutcomes(itemRefID: string): { identifier: string; value: string | string[] | null }[] {
      const held = this.#values.delivery.items[itemRefID]?.pendingOutcomes;
      if (!held) return [];
      this.#writeItem(itemRefID, { pendingOutcomes: null });
      return held.map(({ identifier, value }) => ({ identifier, value: Array.isArray(value) ? [...value] : value }));
    }

    /**
     * Where the candidate is (`navItemRefId`, `navSectionId`, `navPartId`), the plugin state and the
     * seed; `view` follows the `view` property.
     *
     * @deprecated Read `state` to persist, `computedContext` in a plugin; set `view` on `qti-test`. Removed in 11.
     */
    @property({ attribute: false, type: Object })
    @provide({ context: sessionContext })
    public sessionContext: Readonly<SessionContext> = INITIAL_SESSION_CONTEXT;

    /** @internal The test element the items render in; host-api.md → Call and set: not for hosts. */
    public _testElement: QtiAssessmentTest;

    constructor(...args: any[]) {
      super(...args);
      this._initializeEventListeners();
    }

    /**
     * Sets values on one item from outside the candidate's session, e.g. a score from manual
     * scoring. Values are merged into the item's entry in the test context, and into the item
     * itself if it is on screen; a value the item has not seen yet is added, so this also works
     * before the item has loaded. To restore a whole session, assign `state` instead.
     *
     * The test context is derived again, so its consumers update and `qc-test-state-changed` fires.
     *
     * @param itemRefID The `qti-assessment-item-ref` identifier, not the item's own identifier; a
     *   `with-replacement` clone's instance id (`item-3#2`).
     * @param state Opaque per-interaction state keyed by response identifier, e.g. a PCI's `getState()`.
     */
    updateItemVariables(itemRefID: string, values: readonly ItemVariableValue[], state?: ItemContext['state']): void {
      const item = this.testContext.items.find(i => i.identifier === itemRefID);
      if (item) {
        const variables = [...(item.variables ?? [])];
        for (const { identifier, type, value } of values) {
          const index = variables.findIndex(v => v.identifier === identifier);
          const updated = {
            ...(index >= 0 ? variables[index] : {}),
            identifier,
            ...(type ? { type } : {}),
            value: Array.isArray(value) ? [...value] : value
          } as VariableDeclaration<string | string[] | null>;
          if (index >= 0) variables[index] = updated;
          else variables.push(updated);
        }
        this.#writeItem(itemRefID, { variables, ...(state ? { state } : {}) });
      }

      const assessmentItem = this._testElement?.querySelector<QtiAssessmentItemRef>(
        `qti-assessment-item-ref[identifier="${CSS.escape(itemRefID)}"]`
      )?.assessmentItem;
      if (!assessmentItem) return;
      assessmentItem.variables = [...(this.testContext.items.find(i => i.identifier === itemRefID)?.variables ?? [])];
      if (state) assessmentItem.state = state;
    }

    /**
     * Sets the candidate's comment on an item-ref (null clears it), as `qc-test-update-comment` asks
     * once `test-navigation` has checked the item allows it. Internal; hosts send the request.
     * @internal
     */
    updateItemComment(itemRefID: string, comment: string | null): void {
      this.#writeItem(itemRefID, { comment });
    }

    private _initializeEventListeners(): void {
      /**
       * A new test document means a new test and session context.
       *
       * This resets on the document being loaded rather than on
       * `qc-test-loaded`, because the new document's children —
       * test-level `qti-outcome-declaration` among them — connect and register
       * themselves into the context *before* the test element announces itself.
       * Resetting on that announcement discarded every one of those
       * registrations, so no test-level outcome could be read or set.
       */
      this.addEventListener('qti-testdoc-loaded', (e: Event) => {
        const seed = (e as CustomEvent<{ seed?: string | null } | null>).detail?.seed ?? null;
        this.#values = new LiveValues(seed);
        this.#commit();
        this.sessionContext = seed === null ? INITIAL_SESSION_CONTEXT : { ...INITIAL_SESSION_CONTEXT, seed };
      });

      /**
       * When the test is connected, its item-refs are added to the test context.
       * Registrations from the document's children are already present on the
       * context reset above, so this must preserve what is there.
       */
      listenPublic(this, 'qc-test-loaded', (e: CustomEvent<QtiAssessmentTest>) => {
        this._testElement = e.detail;
        const refs = Array.from(this._testElement.querySelectorAll('qti-assessment-item-ref')).map(itemRef => ({
          href: itemRef.href,
          identifier: itemRef.identifier,
          category: itemRef.category,
          simultaneous: itemRef.closest('qti-test-part')?.getAttribute('submission-mode') === 'simultaneous'
        }));
        // Each item is `not_attempted` until it is presented.
        this.#values.start(refs);
        this.#commit();
      });

      this.addEventListener('qti-assessment-item-connected', (e: CustomEvent<QtiAssessmentItem>) => {
        const assessmentItem = e.detail as QtiAssessmentItem;
        const assessmentRefId = assessmentItem.closest('qti-assessment-item-ref')?.identifier;
        if (assessmentRefId) {
          assessmentItem.assessmentItemRefId = assessmentRefId;
        }
        this._updateItemInTestContext(e.detail);
      });

      this.addEventListener('qti-item-context-updated', (e: CustomEvent<{ itemContext: ItemContext }>) => {
        // const assessmentitem = e.composedPath()[0] as QtiAssessmentItem;
        this._updateItemVariablesInTestContext(
          e.detail.itemContext.identifier,
          e.detail.itemContext.variables,
          e.detail.itemContext.state,
          e.detail.itemContext.valid
        );
      });
    }

    private _updateItemVariablesInTestContext(
      identifier: string,
      variables: readonly VariableDeclaration<string | string[] | null>[],
      state?: ItemContext['state'],
      valid?: boolean
    ): void {
      // The item's variables, in its own order, each merged over what the test had for it.
      const itemContext = this.testContext.items.find(i => i.identifier === identifier);
      if (itemContext) {
        this.#writeItem(identifier, {
          variables: variables.map(variable => {
            const matchingVariable = itemContext.variables.find(v => v.identifier === variable.identifier);
            return matchingVariable ? { ...matchingVariable, ...variable } : variable;
          }),
          ...(state !== undefined ? { state: state ?? null } : {}),
          ...(valid !== undefined ? { valid } : {})
        });
      }
      // Deprecated for hosts, see `@event` on `qti-test`; kept until the next major.
      this.dispatchEvent(
        new CustomEvent('qti-test-context-updated', { detail: this.testContext, bubbles: false, composed: false })
      );
    }

    /**
     * Updates the variables of an assessment item in the test context.
     * - Matches the assessment item with the corresponding test context item.
     * - If the item is not found, logs a warning.
     * - Updates variables in the test context if exactly one variable exists.
     * - Otherwise, syncs the assessment item's variables with the test context.
     *
     * @param assessmentItem - The assessment item to update.
     */
    private _updateItemInTestContext = (assessmentItem: QtiAssessmentItem): void => {
      const context = assessmentItem.itemContext;
      const identifier = context.identifier;
      const fullVariables = context.variables;

      // Find the corresponding item in the test context by identifier
      const itemContext = this.testContext.items.find(i => i?.identifier === identifier);

      if (!itemContext) {
        console.warn(`Item IDs between assessment.xml and item.xml should match: ${identifier} is not found!`);
        return;
      }

      // Update variables in the test context or sync them to the assessment item
      if (itemContext.variables?.length === 1) {
        // The loaded qti-assessment-item itself has variables which are not in test context yet.
        this._updateItemVariablesInTestContext(identifier, fullVariables, undefined, context.valid);
      } else {
        const newVariables = [...assessmentItem.variables];
        // Sync the assessment item's variables with the test context
        for (const variable of itemContext.variables) {
          // Presenting an item starts its first attempt, so it is no longer `not_attempted` once it
          // is on screen: the item keeps its own status (`unknown`) — `qti-number-presented` reads it.
          if (variable.identifier === 'completionStatus' && variable.value === 'not_attempted') continue;
          const currentVariable = newVariables.find(v => v.identifier === variable.identifier);
          if (currentVariable) {
            currentVariable.value = variable.value;
          } else {
            newVariables.push(variable);
          }
        }
        assessmentItem.variables = newVariables;
        this.#leaveNotAttempted(identifier, newVariables.find(v => v.identifier === 'completionStatus')?.value);
        // Opaque interaction state (a PCI's getState()) is read from the item context when the
        // interaction initializes, so it has to be in place now, before that happens.
        if (itemContext.state) {
          assessmentItem.state = itemContext.state;
        }
      }
    };

    /** Write the presented item's own status over a `not_attempted` the test context still holds for it. */
    #leaveNotAttempted(identifier: string, status: Readonly<string | string[] | null> | undefined): void {
      if (typeof status !== 'string' || status === 'not_attempted') return;
      const item = this.testContext.items.find(i => i.identifier === identifier);
      const current = item?.variables.find(v => v.identifier === 'completionStatus');
      if (current?.value !== 'not_attempted') return;
      this.#writeItem(identifier, {
        variables: item.variables.map(v => (v.identifier === 'completionStatus' ? { ...v, value: status } : v))
      });
    }
  }

  return TestBaseClass as Constructor<TestBaseInterface> & T;
};

// Keep the old abstract class for backwards compatibility during migration
export abstract class TestBase extends TestBaseMixin(LitElement) {}
