import { consume } from '@lit/context';
import { html, LitElement } from 'lit';
import { property } from 'lit/decorators.js';

import { testContext } from '@qti-components/base';

import { dispatchPublic } from '../../public-events';

import type { TestContext } from '@qti-components/base';

/**
 * @attr {string} tool-name - Not read: the authoring tool that wrote the test, as metadata.
 * @attr {string} tool-version - Not read: the version of that tool, as metadata.
 *
 * @public
 */
export class QtiAssessmentTest extends LitElement {
  @property({ type: String }) identifier: string;
  @property({ type: String })
  override get title(): string {
    return this.#title;
  }
  override set title(value: string) {
    this.#title = value;
    this.removeAttribute('title');
    this.setAttribute('data-title', value);
  }

  @consume({ context: testContext, subscribe: true })
  public _testContext?: TestContext;
  #title = '';

  override async connectedCallback(): Promise<void> {
    super.connectedCallback();
    await this.updateComplete;
    dispatchPublic(this, 'qc-test-loaded', this);
  }

  override render() {
    return html` <slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-assessment-test': QtiAssessmentTest;
  }
}

declare module '../../public-events' {
  interface PublicEventMap {
    'qc-test-loaded': CustomEvent<QtiAssessmentTest>;
  }
}
