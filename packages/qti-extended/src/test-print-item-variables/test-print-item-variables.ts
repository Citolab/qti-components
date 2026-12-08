import { html, css, LitElement } from 'lit';
import { consume } from '@lit/context';
import { computedContext } from '@citolab/qti-components/qti-base';
import { activeItem as activeItemOf } from '@citolab/qti-components/qti-test/plugin-api';

import type { ResponseVariable } from '@citolab/qti-components/qti-base';
import type { ComputedContext } from '@citolab/qti-components/qti-base';

/**
 * A variable value as text: a list as `a, b`, a record (e.g. the response of a PCI) as `time: 3.6, point: 455 250`.
 * Without this a record printed as "[object Object]".
 *
 * @internal
 */
export const formatVariableValue = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(formatVariableValue).join(', ');
  if (typeof value === 'object') {
    return Object.entries(value)
      .map(([field, fieldValue]) => `${field}: ${formatVariableValue(fieldValue)}`)
      .join(', ');
  }
  return String(value);
};

/**
 * @customElement test-print-item-variables
 * @public
 */
export class TestPrintVariables extends LitElement {
  /** @internal */
  @consume({ context: computedContext, subscribe: true })
  public computedContext?: ComputedContext;

  static override styles = css`
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      font-size: 14px;
      text-align: left;
    }
    th,
    td {
      border: 1px solid #ddd;
      padding: 8px;
    }
    th {
      background-color: #f4f4f4;
      font-weight: bold;
    }
    h3 {
      margin-top: 20px;
      font-size: 16px;
    }
  `;

  override render() {
    const activeItem = activeItemOf(this.computedContext);

    if (!activeItem || !activeItem.variables) return html``;

    const responseVariables: ResponseVariable[] = activeItem.variables.filter(v => v.type === 'response');
    const outcomeVariables = activeItem.variables.filter(v => v.type === 'outcome');

    const renderTable = (variables: ResponseVariable[], title: string) => html`
      <h3>${title}</h3>
      <table>
        <thead>
          <tr>
            <th>Identifier</th>
            <th>Value</th>
            <th>Cardinality</th>
            <th>Base Type</th>
            <th>Correct Response / Mappings</th>
          </tr>
        </thead>
        <tbody>
          ${variables.map(v => {
            const correctResponse = formatVariableValue(v.correctResponse);

            const mapEntries = v.mapping?.mapEntries?.map(m => `${m.mapKey}=${m.mappedValue}pt`).join(', ') || '';

            const areaMapEntries =
              v.areaMapping?.areaMapEntries?.map(m => `${m.shape}(${m.coords})=${m.mappedValue}pt`).join(', ') || '';

            return html`
              <tr>
                <td>${v.identifier}</td>
                <td>${formatVariableValue(v.value)}</td>
                <td>${v.cardinality}</td>
                <td>${v.baseType}</td>
                <td>${correctResponse || mapEntries || areaMapEntries}</td>
              </tr>
            `;
          })}
        </tbody>
      </table>
    `;

    return html`
      ${renderTable(responseVariables, 'Response Variables')} ${renderTable(outcomeVariables, 'Outcome Variables')}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'test-print-item-variables': TestPrintVariables;
  }
}
