import { isNullValue } from './is-null-value';

import type { ResponseVariable } from '@qti-components/base';

/**
 * The values `qti-multiple` and `qti-ordered` put in their container (QTI 3 info model, `multiple`
 * and `ordered`): a container argument adds its values one by one, in order, because containers
 * cannot contain containers; a NULL argument (no value, an empty string or an empty container) is
 * ignored. Each value is a single-cardinality variable with its argument's base type. Null when
 * nothing is left: no arguments, or all of them NULL.
 */
export const containerValues = (variables: readonly ResponseVariable[]): ResponseVariable[] | null => {
  const values = variables.flatMap(variable => {
    if (!variable) return [];
    const entries = Array.isArray(variable.value) ? variable.value : [variable.value];
    return entries
      .filter(value => !isNullValue(value))
      .map(value => ({ ...variable, value, cardinality: 'single' }) as ResponseVariable);
  });
  return values.length > 0 ? values : null;
};
