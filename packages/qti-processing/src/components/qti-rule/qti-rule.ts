import { html, LitElement } from 'lit';

import type { QtiRuleBase } from '@qti-components/base';

/**
 * The base class of the response and outcome rules.
 *
 * @public
 */
export class QtiRule extends LitElement implements QtiRuleBase {
  override render() {
    return html`<slot></slot>`;
  }

  public process() {
    throw new Error('Not implemented');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-rule': QtiRule;
  }
}
