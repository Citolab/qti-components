import { QtiExpression } from '@qti-components/base';

import { containerValues } from '../../container-values';

import type { ResponseVariable } from '@qti-components/base';

/**
 * A container of ordered cardinality with the values of its arguments: a container argument adds
 * its values one by one, in order, NULL arguments are ignored, and with none left the result is NULL;
 * it is never an empty container (QTI 3 info model, `ordered`).
 *
 * @public
 */
export class QtiOrdered extends QtiExpression<ResponseVariable[]> {
  public override getResult(): ResponseVariable[] | null {
    const variables = this.getVariables() as ResponseVariable[];
    for (const variable of variables) {
      if (variable.cardinality !== 'ordered' && variable.cardinality !== 'single') {
        console.error('unexpected cardinality in qti ordered');
        return [];
      }
    }
    return containerValues(variables);
  }
}
