import { ScoringHelper } from '@qti-components/base/internal';
import { QtiExpression } from '@qti-components/base';

import { isNullValue } from '../../is-null-value';

import type { ResponseVariable } from '@qti-components/base';

/**
 * @summary The qti-match operator compares two expressions for exact value equality.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#match
 *
 * Takes 2 sub-expressions which must have the same base-type and cardinality.
 * Returns true if they represent the same value, false otherwise.
 * Special cases: Must not be used for float or duration types; returns NULL if any argument is NULL.
 *
 * @public
 */
export class QtiMatch extends QtiExpression<boolean | null> {
  //PK : FIXME.
  // This was a little experiment if we could call the match function as a static function,
  // This can be used for all kind of things, but now especially for use in
  // qti-response-condition-script
  // in which we pass the expressions as pure functions, and hope for the best.
  // SADLY, the getVariables throws roet in de eten.. weet nog niet precies hoe deze werkt.
  // Maar ik ga erin duiken.
  public override getResult(): boolean | null {
    if (this.children.length === 2) {
      const values = this.getVariables() as ResponseVariable[];
      const valueToMap = values[0];
      const correctValueInfo = values[1];
      return QtiMatch.match(valueToMap, correctValueInfo);
    }

    console.error('unexpected number of children in match');
    return null;
  }

  public static match(valueToMap: ResponseVariable, correctValueInfo: ResponseVariable): boolean | null {
    // Before the cardinality: a NULL has none. An operand that did not resolve is missing, so NULL too.
    if (isNullValue(valueToMap?.value) || isNullValue(correctValueInfo?.value)) return null;
    switch (correctValueInfo.cardinality) {
      case 'single': {
        if (Array.isArray(valueToMap.value) || Array.isArray(correctValueInfo.value)) {
          console.error('unexpected cardinality in qti match');
          return false;
        }
        return ScoringHelper.compareSingleValues(
          valueToMap.value.toString(),
          correctValueInfo.value.toString(),
          correctValueInfo.baseType
        );
      }

      case 'ordered': {
        if (!Array.isArray(valueToMap.value) || !Array.isArray(correctValueInfo.value)) {
          console.error('unexpected cardinality in qti match');
          return false;
        }
        if (valueToMap.value.length !== correctValueInfo.value.length) {
          return false;
        }
        for (let i = 0; i < valueToMap.value.length; i++) {
          const result = ScoringHelper.compareSingleValues(
            correctValueInfo.value[i],
            valueToMap.value[i],
            correctValueInfo.baseType
          );
          if (!result) {
            return false;
          }
        }
        return true;
      }

      case 'multiple': {
        if (!Array.isArray(valueToMap.value) || !Array.isArray(correctValueInfo.value)) {
          console.error('unexpected cardinality in qti match');
          return false;
        }
        if (valueToMap.value.length !== correctValueInfo.value.length) {
          return false;
        }
        // Each value is used up by its match, so a value counts as often as it occurs.
        const remaining = [...valueToMap.value];
        for (const correctAnswer of correctValueInfo.value) {
          const index = remaining.findIndex(value =>
            ScoringHelper.compareSingleValues(correctAnswer, value, correctValueInfo.baseType)
          );
          if (index === -1) return false;
          remaining.splice(index, 1);
        }
        return true;
      }

      default:
        console.error('unexpected cardinality in qti match');
        return false;
    }
  }
}
