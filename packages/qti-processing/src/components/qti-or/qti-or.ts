import { QtiConditionExpression } from '@qti-components/base';

import { booleanOperand } from '../../boolean-operand';

import type { QtiExpression } from '@qti-components/base';

/**
 * @summary The qti-or operator evaluates if any provided boolean expressions are true.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#or
 *
 * Takes 1 or more sub-expressions with base-type boolean and single cardinality.
 * Returns true if at least one sub-expression is true, false if all are false.
 * Special cases: Returns NULL if any sub-expression is NULL and all others are false.
 *
 * @public
 */
export class QtiOr extends QtiConditionExpression {
  public override getResult(): boolean | null {
    const values = Array.from(this.children).map(child => booleanOperand(child as QtiExpression<unknown>, 'qti-or'));
    if (values.includes(true)) return true;
    return values.includes(null) ? null : false;
  }
}
