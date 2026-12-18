import '@citolab/qti-components';

import { html, render } from 'lit';
import { provide } from '@lit/context';
import { LitElement } from 'lit';

import { qtiContext } from '@qti-components/base';

import type { QtiContext } from '@qti-components/base';
import type { QtiFieldValue } from './qti-field-value';

describe('qti-field-value with QTI_CONTEXT', () => {
  let testContainer: HTMLElement;

  beforeEach(() => {
    // Create a fresh container for each test
    testContainer = document.createElement('div');
    document.body.appendChild(testContainer);
  });

  afterEach(() => {
    // Clean up after each test
    if (testContainer && testContainer.parentNode) {
      testContainer.parentNode.removeChild(testContainer);
    }
  });

  it('should extract testIdentifier from QTI_CONTEXT', async () => {
    // Create a unique provider for this test
    class TestProvider1 extends LitElement {
      @provide({ context: qtiContext })
      qtiContext: QtiContext = {
        QTI_CONTEXT: {
          testIdentifier: 'TEST_001',
          candidateIdentifier: 'CANDIDATE_123',
          environmentIdentifier: 'production'
        }
      };

      render() {
        return html`<slot></slot>`;
      }
    }
    customElements.define('test-provider-1', TestProvider1);

    const template = () => html`
      <test-provider-1>
        <qti-field-value field-identifier="testIdentifier">
          <qti-variable identifier="QTI_CONTEXT"></qti-variable>
        </qti-field-value>
      </test-provider-1>
    `;

    render(template(), testContainer);

    // Wait for elements to be fully rendered
    await new Promise(resolve => setTimeout(resolve, 0));

    const qtiFieldValue = testContainer.querySelector('qti-field-value') as QtiFieldValue;
    expect(qtiFieldValue.calculate()).toBe('TEST_001');
  });

  it('should extract candidateIdentifier from QTI_CONTEXT', async () => {
    class TestProvider2 extends LitElement {
      @provide({ context: qtiContext })
      qtiContext: QtiContext = {
        QTI_CONTEXT: {
          testIdentifier: 'TEST_001',
          candidateIdentifier: 'CANDIDATE_123',
          environmentIdentifier: 'production'
        }
      };

      render() {
        return html`<slot></slot>`;
      }
    }
    customElements.define('test-provider-2', TestProvider2);

    const template = () => html`
      <test-provider-2>
        <qti-field-value field-identifier="candidateIdentifier">
          <qti-variable identifier="QTI_CONTEXT"></qti-variable>
        </qti-field-value>
      </test-provider-2>
    `;

    render(template(), testContainer);
    await new Promise(resolve => setTimeout(resolve, 0));

    const qtiFieldValue = testContainer.querySelector('qti-field-value') as QtiFieldValue;
    expect(qtiFieldValue.calculate()).toBe('CANDIDATE_123');
  });

  it('should extract environmentIdentifier from QTI_CONTEXT', async () => {
    class TestProvider3 extends LitElement {
      @provide({ context: qtiContext })
      qtiContext: QtiContext = {
        QTI_CONTEXT: {
          testIdentifier: 'TEST_001',
          candidateIdentifier: 'CANDIDATE_123',
          environmentIdentifier: 'production'
        }
      };

      render() {
        return html`<slot></slot>`;
      }
    }
    customElements.define('test-provider-3', TestProvider3);

    const template = () => html`
      <test-provider-3>
        <qti-field-value field-identifier="environmentIdentifier">
          <qti-variable identifier="QTI_CONTEXT"></qti-variable>
        </qti-field-value>
      </test-provider-3>
    `;

    render(template(), testContainer);
    await new Promise(resolve => setTimeout(resolve, 0));

    const qtiFieldValue = testContainer.querySelector('qti-field-value') as QtiFieldValue;
    expect(qtiFieldValue.calculate()).toBe('production');
  });

  // Continue with the same pattern for other tests...
  it('should work with custom context variables in QTI_CONTEXT', async () => {
    class TestProvider4 extends LitElement {
      @provide({ context: qtiContext })
      qtiContext: QtiContext = {
        QTI_CONTEXT: {
          testIdentifier: 'TEST_002',
          candidateIdentifier: 'CANDIDATE_456',
          environmentIdentifier: 'development',
          customField: 'customValue',
          scalingFactor: '1.5'
        }
      };

      render() {
        return html`<slot></slot>`;
      }
    }
    customElements.define('test-provider-4', TestProvider4);

    const template = () => html`
      <test-provider-4>
        <qti-field-value field-identifier="customField">
          <qti-variable identifier="QTI_CONTEXT"></qti-variable>
        </qti-field-value>
      </test-provider-4>
    `;

    render(template(), testContainer);
    await new Promise(resolve => setTimeout(resolve, 0));

    const qtiFieldValue = testContainer.querySelector('qti-field-value') as QtiFieldValue;
    expect(qtiFieldValue.calculate()).toBe('customValue');
  });
  it('returns null for a field the record does not carry, so qti-is-null can test for it', async () => {
    class TestProvider5 extends LitElement {
      @provide({ context: qtiContext })
      qtiContext: QtiContext = {
        QTI_CONTEXT: {
          testIdentifier: 'TEST_003',
          candidateIdentifier: 'CANDIDATE_789',
          environmentIdentifier: 'production'
        }
      };

      render() {
        return html`<slot></slot>`;
      }
    }
    customElements.define('test-provider-5', TestProvider5);

    const template = () => html`
      <test-provider-5>
        <qti-field-value field-identifier="noSuchField">
          <qti-variable identifier="QTI_CONTEXT"></qti-variable>
        </qti-field-value>
      </test-provider-5>
    `;

    render(template(), testContainer);
    await new Promise(resolve => setTimeout(resolve, 0));

    const qtiFieldValue = testContainer.querySelector('qti-field-value') as QtiFieldValue;
    expect(() => qtiFieldValue.calculate()).not.toThrow();
    expect(qtiFieldValue.calculate()).toBeNull();
  });

  it('returns null instead of throwing when the child is not a record', async () => {
    const template = () => html`
      <qti-field-value field-identifier="anything">
        <qti-base-value base-type="string">not a record</qti-base-value>
      </qti-field-value>
    `;

    render(template(), testContainer);
    await new Promise(resolve => setTimeout(resolve, 0));

    const qtiFieldValue = testContainer.querySelector('qti-field-value') as QtiFieldValue;
    expect(qtiFieldValue.calculate()).toBeNull();
  });
});
