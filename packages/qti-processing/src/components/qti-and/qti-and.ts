import { QtiConditionExpression } from '@qti-components/base';

import { booleanOperand } from '../../boolean-operand';

import type { QtiExpression } from '@qti-components/base';

type Constructor<T> = new (...args: any[]) => T;

/**
 * @summary The qti-and operator evaluates multiple boolean expressions.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#and
 *
 * Takes 1 or more sub-expressions with base-type boolean and single cardinality.
 * Returns true if all sub-expressions are true, false if any are false.
 * Special cases: Returns NULL if any sub-expression is NULL and all others are true.
 */

/** @public */
export class QtiAnd extends qtiAndMixin(QtiConditionExpression as unknown as Constructor<QtiConditionExpression>) {
  public override getResult(): boolean | null {
    return this.calculateChildren(Array.from(this.children as unknown as QtiExpression<any>[]));
  }
}

type MockQtiExpression<T> = { calculate: () => T };
type MockConstructor = new (...args: any[]) => {};
/** @internal */
export function qtiAndMixin<TBase extends MockConstructor>(Base: TBase) {
  return class MockQtiAnd extends Base {
    public calculateChildren(children: Array<MockQtiExpression<any>>): boolean | null {
      const values = children.map(child => booleanOperand(child, 'qti-and'));
      if (values.includes(false)) return false;
      return values.includes(null) ? null : true;
    }
  };
}
