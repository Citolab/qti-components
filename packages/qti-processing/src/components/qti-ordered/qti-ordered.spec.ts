import '@citolab/qti-components';

import { html, render } from 'lit';

import type { QtiOrdered } from './qti-ordered';
describe('qti-ordered', () => {
  it('should return an array with the calculated results of its children, single child', () => {
    const template = () => html`
      <qti-ordered>
        <qti-base-value base-type="identifier">DriverC</qti-base-value>
        <qti-base-value base-type="identifier">DriverB</qti-base-value>
        <qti-base-value base-type="identifier">DriverA</qti-base-value>
      </qti-ordered>
    `;
    render(template(), document.body);

    const qtiOrdered = document.body.querySelector('qti-ordered') as QtiOrdered;
    const calculated = qtiOrdered.calculate();
    expect(calculated[0].value).toMatch('DriverC');
  });

  it('should return an array with the calculated results of its children, 3 children', () => {
    const template = () => html`
      <qti-ordered>
        <qti-base-value base-type="identifier">DriverC</qti-base-value>
        <qti-base-value base-type="identifier">DriverB</qti-base-value>
        <qti-base-value base-type="identifier">DriverA</qti-base-value>
      </qti-ordered>
    `;
    render(template(), document.body);

    const qtiOrdered = document.body.querySelector('qti-ordered') as QtiOrdered;
    const calculated = qtiOrdered.calculate();
    expect(calculated[2].value).toMatch('DriverA');
  });
});

/**
 * QTI 3 info model, `ordered`: a sub-expression with ordered cardinality adds its values one by one,
 * in order (containers cannot contain containers), NULL sub-expressions are ignored, and with no
 * sub-expressions (or all NULL) the result is NULL; it never is an empty container.
 */
describe('qti-ordered, containers and NULL', () => {
  let testContainer: HTMLElement;

  beforeEach(() => {
    testContainer = document.createElement('div');
    document.body.appendChild(testContainer);
  });

  afterEach(() => testContainer.remove());

  const valuesOf = (template: unknown) => {
    render(template, testContainer);
    const result = (testContainer.querySelector('qti-ordered') as QtiOrdered).calculate();
    return result === null ? null : result.map(v => v.value);
  };

  it('adds the values of a container argument one by one, in order', () => {
    expect(
      valuesOf(html`
        <qti-ordered>
          <qti-ordered>
            <qti-base-value base-type="identifier">C</qti-base-value>
            <qti-base-value base-type="identifier">A</qti-base-value>
          </qti-ordered>
          <qti-base-value base-type="identifier">B</qti-base-value>
        </qti-ordered>
      `)
    ).toEqual(['C', 'A', 'B']);
  });

  it('mixes single values and containers in their order', () => {
    expect(
      valuesOf(html`
        <qti-ordered>
          <qti-base-value base-type="identifier">D</qti-base-value>
          <qti-ordered>
            <qti-base-value base-type="identifier">B</qti-base-value>
            <qti-base-value base-type="identifier">C</qti-base-value>
          </qti-ordered>
          <qti-base-value base-type="identifier">A</qti-base-value>
        </qti-ordered>
      `)
    ).toEqual(['D', 'B', 'C', 'A']);
  });

  it('ignores NULL arguments, single and container', () => {
    expect(
      valuesOf(html`
        <qti-ordered>
          <qti-null></qti-null>
          <qti-base-value base-type="identifier">A</qti-base-value>
          <qti-ordered><qti-null></qti-null></qti-ordered>
        </qti-ordered>
      `)
    ).toEqual(['A']);
  });

  it('is NULL when every argument is NULL', () => {
    expect(
      valuesOf(html`
        <qti-ordered>
          <qti-null></qti-null>
          <qti-ordered><qti-null></qti-null></qti-ordered>
        </qti-ordered>
      `)
    ).toBeNull();
  });

  it('is NULL without arguments', () => {
    expect(valuesOf(html`<qti-ordered></qti-ordered>`)).toBeNull();
  });

  it('is a NULL operand, not a missing one, to the operator around it', () => {
    render(
      html`
        <qti-is-null>
          <qti-ordered><qti-null></qti-null></qti-ordered>
        </qti-is-null>
      `,
      testContainer
    );
    expect((testContainer.querySelector('qti-is-null') as unknown as { calculate(): boolean }).calculate()).toBe(true);
  });
});
