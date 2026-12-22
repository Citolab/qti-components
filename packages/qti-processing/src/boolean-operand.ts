import { isNullValue } from './is-null-value';

import type { QtiExpression } from '@qti-components/base';

/**
 * The value of a boolean operand: true, false or NULL. Variables and base values hold a boolean as the
 * string `'true'` or `'false'`. A value that is no boolean cannot be determined, so it is NULL.
 */
export const booleanOperand = (
  expression: Pick<QtiExpression<unknown>, 'calculate'> | null,
  operator: string
): boolean | null => {
  if (typeof expression?.calculate !== 'function') {
    console.error(`${operator}: an operand is not an expression`);
    return null;
  }
  const value = expression.calculate();
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  if (!isNullValue(value)) console.error(`unexpected value in ${operator}, expected boolean`);
  return null;
};
