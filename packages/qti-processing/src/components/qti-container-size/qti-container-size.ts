import { QtiExpression } from '@qti-components/base';

import { isNullValue } from '../../is-null-value';

import type { BaseType, ResponseVariable } from '@qti-components/base';

/**
 * @summary The qti-container-size operator returns the count of items in a container.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#containerSize
 *
 * Takes 1 sub-expression with multiple or ordered cardinality.
 * Returns a single integer representing the number of items.
 * Special cases: Returns 0 if the sub-expression is NULL.
 *
 * @public
 */
export class QtiContainerSize extends QtiExpression<number> {
  public override get resultBaseType(): BaseType {
    return 'integer';
  }

  public override getResult(): number {
    if (this.children?.length !== 1) {
      console.error('qti-container-size must have exactly one child expression');
      return 0;
    }

    const variables = this.getVariables() as ResponseVariable[];

    if (!variables || variables?.length === 0) {
      return 0;
    }

    const variable = variables[0];

    // Handle null values - return 0 as per spec
    if (isNullValue(variable.value)) {
      return 0;
    }

    // Check cardinality - must be multiple or ordered
    if (variable.cardinality !== 'multiple' && variable.cardinality !== 'ordered') {
      console.error('qti-container-size requires multiple or ordered cardinality');
      return 0;
    }

    // The value should be an array for multiple/ordered cardinality
    if (!Array.isArray(variable.value)) {
      console.error('qti-container-size: expected array value for multiple/ordered cardinality');
      return 0;
    }

    // Return the size of the container
    return variable.value.length;
  }
}
