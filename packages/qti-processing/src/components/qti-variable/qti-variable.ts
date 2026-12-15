import { QtiExpression } from '@qti-components/base';

/**
 * The value of an item, outcome, response or template variable.
 *
 * @attr {string} identifier - Required. The variable whose value it returns.
 * @attr {string} weight-identifier - Not implemented. QTI: in a test, the weight of the item
 *   reference to multiply the value by.
 *
 * @public
 */
export class QtiVariable extends QtiExpression<string | string[]> {
  public override getResult() {
    const identifier = this.getAttribute('identifier') || '';
    // Resolve item-scope first, then test-level outcomes (e.g. when used in an
    // assessmentTest's outcome processing), and tolerate an unknown identifier
    // instead of throwing.
    return (this.resolveVariable(identifier)?.value ?? null) as string | string[];
  }
}
