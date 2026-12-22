import { QtiExpression } from '@qti-components/base';

import { isNullValue } from '../../is-null-value';

import type { BaseType, ResponseVariable } from '@qti-components/base';

/**
 * @summary The qti-divide operator performs numerical division.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#divide
 *
 * Takes exactly 2 sub-expressions with numerical base-types and single cardinality.
 * Returns a single float representing (first / second).
 * Special cases: Returns NULL if either sub-expression is NULL or if divisor is 0.
 *
 * @public
 */
export class QtiDivide extends QtiExpression<number | null> {
  /** Always a float, even dividing two integers exactly. */
  public override get resultBaseType(): BaseType {
    return 'float';
  }

  public override getResult(): number | null {
    const values = this.#collectNumericValues(this.getVariables() as ResponseVariable[]);
    if (values.length !== 2) {
      console.warn('qti-divide: expected exactly 2 numeric values');
      return null;
    }

    if (values[1] === 0) {
      console.warn('qti-divide: division by zero');
      return null;
    }

    return values[0] / values[1];
  }

  #collectNumericValues(variables: ResponseVariable[]): number[] {
    const values: number[] = [];

    for (const variable of variables) {
      if (!variable) {
        continue;
      }

      const pushValue = (raw: unknown) => {
        if (isNullValue(raw)) {
          return;
        }
        const numValue = parseFloat(raw.toString());
        if (Number.isNaN(numValue)) {
          console.warn('qti-divide: non-numeric value encountered');
          return;
        }
        values.push(numValue);
      };

      if (Array.isArray(variable.value)) {
        variable.value.forEach(item => pushValue(item));
        continue;
      }

      pushValue(variable.value);
    }

    return values;
  }
}
