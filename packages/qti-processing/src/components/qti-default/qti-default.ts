import { property, state } from 'lit/decorators.js';
import { consume } from '@lit/context';

import { findItemVariable, QtiExpression } from '@qti-components/base';
import { itemContext } from '@qti-components/base';
import { testContext } from '@qti-components/base';

import type { ItemContext } from '@qti-components/base';
import type { TestContext } from '@qti-components/base';

/**
 * @summary The qti-default operator retrieves the defined default value for a variable.
 * @documentation https://www.imsglobal.org/spec/qti/v3p0/info/index.html#default
 *
 * Looks up the declaration for the identified item variable.
 * Returns the associated defaultValue.
 * Special cases: Returns NULL if no default value was declared.
 */
export class QtiDefault extends QtiExpression<any> {
  @property({ type: String }) identifier: string = '';

  @consume({ context: itemContext, subscribe: true })
  @state()
  protected override context?: ItemContext;

  @state()
  @consume({ context: testContext, subscribe: true })
  protected _testContext?: TestContext;

  public override getResult(): any {
    if (!this.identifier) {
      console.error('qti-default requires an identifier attribute');
      return null;
    }

    // A variable of the item this expression is in, else one of an item session in the test:
    // `Q01.SCORE`, or `Q01.2.SCORE` for its second instance (QTI 3 info model §7.47).
    const variable =
      this.context?.variables?.find(v => v.identifier === this.identifier) ??
      (this.identifier.includes('.') ? findItemVariable(this._testContext?.items ?? [], this.identifier) : null);
    if (!variable) {
      console.warn(`qti-default: variable "${this.identifier}" not found`);
      return null;
    }
    return variable.defaultValue || null;
  }
}
