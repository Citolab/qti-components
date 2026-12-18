import { itemResult, itemSessionStatus, outcomeVariableResult } from '@qti-components/delivery';

import { itemsInOrder } from '../computed-tree';

import type { ComputedContext, VariableDeclaration } from '@qti-components/base';
import type {
  AssessmentResult,
  DeliveryState,
  ItemResult,
  ResultContext,
  ResultVariableInput
} from '@qti-components/delivery';

/** What `qti-test` reports a candidate's results from. */
export interface AssessmentResultInputs {
  /** The test's `computedContext`: every item instance in order, with its lifecycle and declared variables. */
  computedContext?: ComputedContext;
  /** The live values, for an item's held outcomes and, without a `computedContext`, its variables. */
  delivery: Readonly<DeliveryState>;
  /** The `qti-assessment-test` identifier. */
  testIdentifier: string;
  /** The test's outcome declarations with their values. */
  testOutcomes: readonly VariableDeclaration<string | string[] | null>[];
  context: ResultContext;
  /** When the values were taken, as an `xs:dateTime`. */
  datestamp: string;
}

const asInput = (variable: VariableDeclaration<string | string[] | null>): ResultVariableInput =>
  variable as unknown as ResultVariableInput;

/**
 * The candidate's `assessmentResult` (QTI 3 Results Reporting): the test outcomes, and one
 * `itemResult` per item instance in the order the candidate meets them, its `sequenceIndex` its
 * position from 1. A session's `sessionStatus` follows its lifecycle state; an item whose outcomes
 * wait for its simultaneous part is pending response processing once it is closed.
 *
 * Without a `computedContext` (no `test-navigation`) the lifecycle is not known: an item is `initial`
 * until it is presented and `pendingSubmission` after.
 *
 * @internal
 */
export function assessmentResult(inputs: AssessmentResultInputs): AssessmentResult {
  const { computedContext, delivery, datestamp } = inputs;
  const held = (instance: string) => (delivery.items[instance]?.pendingOutcomes?.length ?? 0) > 0;

  const items: ItemResult[] = computedContext
    ? computedContext.testParts.flatMap(itemsInOrder).map((item, index) =>
        itemResult({
          identifier: item.identifier,
          sequenceIndex: index + 1,
          datestamp,
          sessionStatus: itemSessionStatus(item.lifecycle ?? 'initial', held(item.instance)),
          variables: item.variables.map(asInput),
          ...(item.comment !== undefined ? { comment: item.comment } : {})
        })
      )
    : delivery.order.map((instance, index) => {
        const session = delivery.items[instance];
        const presented = session.variables.some(
          v => v.identifier === 'completionStatus' && v.value !== null && v.value !== 'not_attempted'
        );
        return itemResult({
          identifier: session.itemRefIdentifier,
          sequenceIndex: index + 1,
          datestamp,
          sessionStatus: presented ? 'pendingSubmission' : 'initial',
          variables: session.variables,
          ...(session.comment !== undefined ? { comment: session.comment } : {})
        });
      });

  const outcomeVariables = inputs.testOutcomes
    .filter(variable => variable.type === undefined || variable.type === 'outcome')
    .map(variable => outcomeVariableResult(asInput(variable)));
  return {
    context: inputs.context,
    ...(inputs.testIdentifier
      ? {
          testResult: {
            identifier: inputs.testIdentifier,
            datestamp,
            ...(outcomeVariables.length ? { outcomeVariables } : {})
          }
        }
      : {}),
    ...(items.length ? { itemResult: items } : {})
  };
}
