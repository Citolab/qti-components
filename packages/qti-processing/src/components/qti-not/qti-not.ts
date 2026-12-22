import { html } from 'lit';

import { QtiExpression } from '@qti-components/base';

import { booleanOperand } from '../../boolean-operand';

/**
 * @summary The qti-not operator performs logical negation.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#not
 *
 * Takes exactly 1 sub-expression with base-type boolean and single cardinality.
 * Returns true if sub-expression is false, and false if sub-expression is true.
 * Special cases: Returns NULL if sub-expression is NULL.
 *
 * @public
 */
export class QtiNot extends QtiExpression<boolean | null> {
  override render() {
    return html`${super.render()}`;
  }

  public override getResult(): boolean | null {
    const value = booleanOperand(this.firstElementChild as QtiExpression<unknown> | null, 'qti-not');
    return value === null ? null : !value;
  }
}
