import { dispatchPublic, listenPublic } from '../public-events';

import type { QtiOutcomeProcessing } from '../components/qti-outcome-processing/qti-outcome-processing';
import type { QtiTestFeedback } from '../components/qti-test-feedback/qti-test-feedback';
import type { OutcomeVariable, VariableDeclaration } from '@qti-components/base';
import type { TestBaseInterface } from './test-base';

type Constructor<T = {}> = abstract new (...args: any[]) => T;

/** The rendered item's method `setOutcomes` hands item outcomes to. */
type ItemWithOutcomes = { setOutcomes(outcomes: readonly OutcomeValue[]): void };

/** One outcome to set, in the shape `qc-item-outcomes-changed` sends. */
export interface OutcomeValue {
  identifier: string;
  value: string | string[] | null | undefined;
}

declare class TestProcessingInterface {
  setOutcomes(outcomes: readonly OutcomeValue[], itemId?: string): void;
  /** @deprecated Use `setOutcomes([{ identifier, value }])`. */
  updateOutcomeVariable(identifier: string, value: string | string[] | undefined): void;
  /** A test-level outcome variable, by identifier: its declaration and its current `value`. */
  getOutcome(identifier: string): Readonly<OutcomeVariable>;
  getVariable(identifier: string): Readonly<VariableDeclaration<string | string[] | null>>;
  outcomeProcessing(): boolean;
  submit(): boolean;
  getTestFeedback(access?: 'atEnd' | 'during'): QtiTestFeedback[];
}
export const TestProcessingMixin = <T extends Constructor<TestBaseInterface>>(superClass: T) => {
  abstract class TestProcessingElement extends superClass implements TestProcessingInterface {
    constructor(...args: any[]) {
      super(...args);
      this.addEventListener('qti-register-variable', (e: CustomEvent<{ variable: any }>) => {
        this.registerTestOutcome(e.detail.variable);
        e.stopPropagation();
      });
      listenPublic(this, 'qc-test-submit', () => this.submit());
      listenPublic(this, 'qc-test-set-outcomes', e => {
        e.stopPropagation();
        this.setOutcomes(e.detail?.outcomes ?? [], e.detail?.itemId);
      });
      // QTI 3 info model §2.9: the test's outcome processing runs each time the candidate submits an
      // item in an individual part, after the item's response processing, so branch rules and
      // pre-conditions read test outcomes that include it (impl. guide §4.5.3, step 1). Registered
      // after the base mixin's listener, so the test context already holds the item's new values.
      // A simultaneous part is processed when the part is submitted (roadmap 1, T6).
      this.addEventListener(
        'qti-item-context-updated',
        (e: CustomEvent<{ itemContext: { identifier: string }; responseProcessed?: boolean }>) => {
          if (!e.detail?.responseProcessed) return;
          if (this.#submissionModeOf(e.detail.itemContext?.identifier) !== 'individual') return;
          // The ended attempt submits the responses (§7.47): from now on expressions read them.
          this.submitItems([e.detail.itemContext.identifier]);
          this.outcomeProcessing();
        }
      );
      // wordt aangeroepen vanuit de processingtemplate
      this.addEventListener(
        'qti-set-outcome-value',
        (e: CustomEvent<{ outcomeIdentifier: string; value: string | string[] | null }>) => {
          const { outcomeIdentifier, value } = e.detail;
          this.#setTestOutcome(outcomeIdentifier, value);
          e.stopPropagation();
        }
      );
    }

    /**
     * Set by `test-navigation` (`TestHost.submitTestParts`): submits every test part with
     * simultaneous submission that is not submitted yet. `submit()` calls it first.
     * @internal
     */
    declare submitTestParts?: (() => void) | null;

    /** The `submission-mode` of the test part that holds this item-ref; null when it is not in the test. */
    #submissionModeOf(itemRefIdentifier: string | undefined): 'individual' | 'simultaneous' | null {
      if (!itemRefIdentifier || !this._testElement) return null;
      const part = this._testElement
        .querySelector(`qti-assessment-item-ref[identifier="${CSS.escape(itemRefIdentifier)}"]`)
        ?.closest('qti-test-part');
      if (!part) return null;
      return part.getAttribute('submission-mode') === 'simultaneous' ? 'simultaneous' : 'individual';
    }

    /** @internal Runs outcome processing for the test; hosts call `submit()` or `setOutcomes()`. */
    outcomeProcessing(): boolean {
      // Inside the loaded test: `test-container` renders it into its own shadow root, which a
      // `querySelector` on this element does not reach. Without a loaded test, look in the light DOM.
      const outcomeProcessor = (this._testElement ?? this).querySelector(
        'qti-outcome-processing'
      ) as unknown as QtiOutcomeProcessing;
      if (!outcomeProcessor) return false;
      // QTI starts every run of the test's outcome processing from the declared defaults, so an
      // accumulating rule (`SCORE_TOTAL = sum + SCORE_TOTAL`) gives the same total on every run.
      this.setTestOutcomeValues(
        (this.testContext.testOutcomeVariables ?? []).map(v => ({
          identifier: v.identifier,
          value: v.defaultValue ?? null
        }))
      );
      outcomeProcessor.process();
      return true;
    }

    /**
     * Ends the test for scoring: submits every test part with simultaneous submission (each sends
     * `qc-test-part-submitted`), runs `outcomeProcessing()`, then tells the host with
     * `qc-test-submitted`. Returns false, and sends no `qc-test-submitted`, when the test has no
     * outcome processing.
     */
    submit(): boolean {
      this.submitTestParts?.();
      if (!this.outcomeProcessing()) return false;
      dispatchPublic(this, 'qc-test-submitted', {});
      return true;
    }

    /**
     * The `qti-test-feedback` elements that apply now, read from the test outcomes: run
     * `outcomeProcessing()` first. `access` narrows them to the end of the test (`atEnd`) or to
     * while it runs (`during`); without it, both.
     *
     * @internal No host calls it (plans/host-api.md does not list it); `qti-test-feedback` reads it.
     */
    getTestFeedback(access?: 'atEnd' | 'during'): QtiTestFeedback[] {
      const feedback = Array.from(
        (this._testElement ?? this).querySelectorAll<QtiTestFeedback>('qti-test-feedback') ?? []
      );
      return feedback.filter(
        fb => (!access || fb.access === access) && fb.matches(this.getOutcome(fb.outcomeIdentifier)?.value)
      );
    }

    /* --------------------------- ENABLED WHEN UNIT TESTING OUTCOME PROCESSING ------------------------------------ */

    /**
     * Applies outcomes from a backend or a human scorer, in the shape `qc-item-outcomes-changed`
     * sends. Without `itemId` they are the test's own outcomes; one the test does not declare is
     * skipped with a warning. With `itemId` (an item-ref, or a clone's instance such as `item-3#2`)
     * they are that item's: the item on screen takes them as `qti-item.setOutcomes` does, and an item
     * that is not on screen gets them in the test state, which it shows when it opens.
     */
    public setOutcomes(outcomes: readonly OutcomeValue[], itemId?: string): void {
      if (itemId) {
        const rendered = this._testElement?.querySelector<HTMLElement & { assessmentItem?: ItemWithOutcomes }>(
          `qti-assessment-item-ref[identifier="${CSS.escape(itemId)}"]`
        )?.assessmentItem;
        if (rendered) rendered.setOutcomes(outcomes);
        else if (!this.testContext.items.some(i => i.identifier === itemId)) {
          console.warn(`[qti-test] setOutcomes: the test has no item "${itemId}".`);
        } else {
          this.updateItemVariables(
            itemId,
            outcomes.map(({ identifier, value }) => ({ identifier, value: value ?? null, type: 'outcome' as const }))
          );
        }
        return;
      }
      const values: { identifier: string; value: unknown }[] = [];
      for (const { identifier, value } of outcomes) {
        const declared = this.getOutcome(identifier);
        if (!declared) {
          console.warn(`[qti-test] setOutcomes: the test declares no outcome "${identifier}"; skipped.`);
          continue;
        }
        values.push({
          identifier,
          value: declared.cardinality === 'single' || value == null || Array.isArray(value) ? value : [value]
        });
      }
      if (values.length) this.setTestOutcomeValues(values);
    }

    /** @deprecated Use `setOutcomes([{ identifier, value }])`. Warns once; removed in 11. */
    public updateOutcomeVariable(identifier: string, value: string | string[] | undefined) {
      if (!this.#warnedUpdateOutcomeVariable) {
        this.#warnedUpdateOutcomeVariable = true;
        console.warn(
          '[qti-components] `qti-test.updateOutcomeVariable` is deprecated and will be removed in 11. ' +
            'Use `setOutcomes([{ identifier, value }])` instead.'
        );
      }
      const outcomeVariable = this.getOutcome(identifier);
      if (!outcomeVariable) {
        console.warn(`Can not set qti-outcome-identifier: ${identifier}, it is not available`);
        return;
      }
      // Kept as it was: a multiple outcome gets the value appended.
      this.setTestOutcomeValues([
        {
          identifier,
          value: outcomeVariable.cardinality === 'single' ? value : [...(outcomeVariable.value ?? []), value as string]
        }
      ]);
    }

    #warnedUpdateOutcomeVariable = false;

    /**
     * What a test's `qti-set-outcome-value` asks (QTI 3 info model, setValue): the outcome gets the
     * value. A container outcome takes the container (a single value wrapped); NULL leaves it NULL.
     */
    #setTestOutcome(identifier: string, value: string | string[] | null | undefined) {
      const outcomeVariable = this.getOutcome(identifier);
      if (!outcomeVariable) {
        console.warn(`Can not set qti-outcome-identifier: ${identifier}, it is not available`);
        return;
      }
      this.setTestOutcomeValues([
        {
          identifier,
          value:
            outcomeVariable.cardinality === 'single' || Array.isArray(value) ? value : value == null ? null : [value]
        }
      ]);
    }

    public getOutcome(identifier: string): Readonly<OutcomeVariable> {
      return this.getVariable(identifier) as OutcomeVariable;
    }
    /** @internal Read a test variable; hosts read `state` or `item(id)`, and `getOutcome()` for outcomes. */
    public getVariable(identifier: string): Readonly<VariableDeclaration<string | string[] | null>> {
      return this.testContext.testOutcomeVariables?.find(v => v.identifier === identifier) || null;
    }
    /* --------------------------- ENABLED WHEN UNIT TESTING OUTCOME PROCESSING ------------------------------------ */
  }

  return TestProcessingElement as Constructor<TestProcessingInterface> & T;
};
