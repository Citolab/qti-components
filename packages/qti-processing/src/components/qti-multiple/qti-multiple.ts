import { QtiExpression } from '@qti-components/base';

import { containerValues } from '../../container-values';

import type { ResponseVariable, VariableDeclaration } from '@qti-components/base';

/**
 * A container of multiple cardinality with the values of its arguments: a container argument adds
 * its values one by one, NULL arguments are ignored, and with none left the result is NULL
 * (QTI 3 info model, `multiple`).
 *
 * @public
 */
export class QtiMultiple extends QtiExpression<VariableDeclaration<string | string[]>[]> {
  public override getResult(): ResponseVariable[] | null {
    const variables = this.getVariables() as ResponseVariable[];
    for (const variable of variables) {
      if (variable.cardinality !== 'multiple' && variable.cardinality !== 'single') {
        console.error('unexpected cardinality in qti multiple');
        return [];
      }
    }
    return containerValues(variables);
  }
}
