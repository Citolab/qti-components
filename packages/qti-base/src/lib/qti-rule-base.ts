import { LitElement } from 'lit';

/**
 * Interface for any object that can process QTI rules
 *
 * @internal
 */
export interface QtiRuleBase {
  process(): any;
}

/**
 * Abstract base class for QTI rule DOM elements
 *
 * @internal
 */
export abstract class QtiRuleElement extends LitElement implements QtiRuleBase {
  abstract process(): any;
}

/**
 * Thrown by `qti-exit-response` to end the response processing of an attempt.
 *
 * An exit can sit at any depth — inside a `qti-response-condition` branch, or
 * inside a `qti-response-processing-fragment` — and has to stop every rule
 * after it, not just its own siblings. Unwinding the stack is what reaches
 * every one of those loops without each of them having to report upwards.
 *
 * `qti-response-processing` catches it at the top of the run. The outcomes set
 * before the exit are kept: they are already on the run's working copy, which
 * the item applies once the run ends.
 *
 * @internal
 */
export class QtiExitResponseSignal extends Error {
  constructor() {
    super('qti-exit-response');
    this.name = 'QtiExitResponseSignal';
  }
}

/**
 * Thrown by `qti-exit-test` to end the outcome processing of a test.
 *
 * The test-level twin of {@link QtiExitResponseSignal}, and unwinds the stack
 * for the same reason: an exit inside a `qti-outcome-condition` branch has to
 * stop the rules after the condition, not just its own siblings.
 *
 * @internal
 */
export class QtiExitTestSignal extends Error {
  constructor() {
    super('qti-exit-test');
    this.name = 'QtiExitTestSignal';
  }
}
