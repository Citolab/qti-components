import { property } from 'lit/decorators.js';

import { ScoringHelper } from '@qti-components/base/internal';
import { QtiExpression } from '@qti-components/base';

import { isNullValue } from '../../is-null-value';

import type { ResponseVariable } from '@qti-components/base';

/**
 * @attr {boolean} [substring=false] - Not implemented. QTI, deprecated: match a substring;
 *   `qti-substring` does that.
 *
 * @public
 */
export class QtiStringMatch extends QtiExpression<boolean> {
  @property({ type: String, attribute: 'case-sensitive' }) caseSensitive = 'true';

  public override getResult() {
    if (this.children.length === 2) {
      const values = this.getVariables() as ResponseVariable[];
      const value1 = values[0];
      const value2 = values[1];
      // Before the cardinality: a NULL has none.
      if (isNullValue(value1?.value) || isNullValue(value2?.value)) return null;
      if (
        value1.cardinality !== 'single' ||
        value2.cardinality !== 'single' ||
        Array.isArray(value1.value) ||
        Array.isArray(value2.value)
      ) {
        console.error('unexpected cardinality in qti string-match');
        return false;
      }
      const v1 = this.caseSensitive === 'true' ? value1.value : (value1.value as string).toLowerCase();
      const v2 = this.caseSensitive === 'true' ? value2.value : (value2.value as string).toLowerCase();
      return ScoringHelper.compareSingleValues(v1 as string, v2 as string, value1.baseType);
    }
    console.error('unexpected number of children in qti-string-match');
    return null;
  }
}
