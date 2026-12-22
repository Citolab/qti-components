import { property } from 'lit/decorators.js';

import { QtiExpression } from '@qti-components/base';
import { ScoringHelper } from '@qti-components/base/internal';

import { distinctValues } from '../../distinct-values';
import { isNullValue } from '../../is-null-value';

import type { ResponseVariable } from '@qti-components/base';

/**
 * @summary The qti-map-response operator applies a mapping to a candidate's response.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#mapResponse
 *
 * Transforms the bound response variable using the declaration's qti-mapping.
 * Returns a single float representing the mapped score (or sum of mapped values).
 * Special cases: Returns 0.0 if response is NULL (no answer, an empty string or an empty container),
 * without the mapping's default value or bounds; counts identical values in containers once.
 *
 * @public
 */
export class QtiMapResponse extends QtiExpression<number> {
  @property({ type: String }) identifier: string;

  public override getResult(): number {
    const response: ResponseVariable = this.context.variables.find(r => r.identifier === this.identifier);
    if (!response || !response.mapping) {
      console.error(`Response ${this.identifier} can not be found`);
      return null;
    }
    const mapping = response.mapping;
    const candidateResponses = (Array.isArray(response.value) ? response.value : [response.value]).filter(
      value => !isNullValue(value)
    );
    // NULL is not a value to map: 0.0, without the default value or the bounds (qti-decisions.md Q-73).
    if (candidateResponses.length === 0) return 0;

    let result = 0;
    for (const candidateResponse of distinctValues(candidateResponses, response.baseType)) {
      const mappedValues = mapping.mapEntries.filter(entry => {
        if (response.baseType === 'string' && !entry.caseSensitive) {
          return ScoringHelper.compareSingleValues(
            entry.mapKey.toLowerCase(),
            candidateResponse.toLowerCase(),
            response.baseType
          );
        } else {
          return ScoringHelper.compareSingleValues(entry.mapKey, candidateResponse, response.baseType);
        }
      });
      // now find the mapped value with the highest value (if there are multiple)
      const mappedValue = mappedValues.reduce(
        (prev, current) => (prev.mappedValue > current.mappedValue ? prev : current),
        mappedValues.length > 0 ? mappedValues[0] : { mapKey: null, mappedValue: null } // Use the first element instead of a manual initial value
      );
      if (!(mappedValue === null || mappedValue.mappedValue == undefined)) {
        result += mappedValue.mappedValue;
      } else {
        result += mapping.defaultValue;
      }
    }
    if (mapping?.lowerBound !== null && mapping?.lowerBound !== undefined) {
      result = Math.max(mapping.lowerBound, result);
    }
    if (mapping?.upperBound !== null && mapping?.upperBound !== undefined) {
      result = Math.min(mapping.upperBound, result);
    }
    return result;
  }
}
