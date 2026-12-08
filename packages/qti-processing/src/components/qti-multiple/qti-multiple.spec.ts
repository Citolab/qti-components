import '@citolab/qti-components';

import { html, render } from 'lit';

import type { QtiMultiple } from './qti-multiple';
describe('qti-multiple', () => {
  it('should return an array with the calculated results of its children, single child', () => {
    const template = () => html`
      <qti-multiple>
        <qti-base-value base-type="directedPair">GT1 G1</qti-base-value>
      </qti-multiple>
    `;
    render(template(), document.body);

    const qtiMultiple = document.body.querySelector('qti-multiple') as QtiMultiple;
    const calculated = qtiMultiple.calculate();
    expect(calculated[0].value).toMatch('GT1 G1');
  });

  it('should return an array with the calculated results of its children, 3 children', () => {
    const template = () => html`
      <qti-multiple>
        <qti-base-value base-type="directedPair">GT1 G1</qti-base-value>
        <qti-base-value base-type="float">1.23</qti-base-value>
        <qti-base-value base-type="string">Hoi</qti-base-value>
      </qti-multiple>
    `;
    render(template(), document.body);

    const qtiMultiple = document.body.querySelector('qti-multiple') as QtiMultiple;
    expect(qtiMultiple.calculate()[2].value).toMatch('Hoi');
  });
});

/**
 * QTI 3 info model, `multiple`: a sub-expression with multiple cardinality adds its values one by
 * one (containers cannot contain containers), NULL sub-expressions are ignored, and with no
 * sub-expressions (or all NULL) the result is NULL. Issue #393.
 */
describe('qti-multiple, containers and NULL', () => {
  let testContainer: HTMLElement;

  beforeEach(() => {
    testContainer = document.createElement('div');
    document.body.appendChild(testContainer);
  });

  afterEach(() => testContainer.remove());

  const valuesOf = (template: unknown) => {
    render(template, testContainer);
    const result = (testContainer.querySelector('qti-multiple') as QtiMultiple).calculate();
    return result === null ? null : result.map(v => v.value);
  };

  it('adds the values of a container argument one by one', () => {
    expect(
      valuesOf(html`
        <qti-multiple>
          <qti-multiple>
            <qti-base-value base-type="identifier">TESS</qti-base-value>
            <qti-base-value base-type="identifier">TOM</qti-base-value>
          </qti-multiple>
          <qti-base-value base-type="identifier">BAKER</qti-base-value>
        </qti-multiple>
      `)
    ).toEqual(['TESS', 'TOM', 'BAKER']);
  });

  it('mixes single values and containers in their order', () => {
    expect(
      valuesOf(html`
        <qti-multiple>
          <qti-base-value base-type="identifier">A</qti-base-value>
          <qti-multiple>
            <qti-base-value base-type="identifier">B</qti-base-value>
            <qti-base-value base-type="identifier">C</qti-base-value>
          </qti-multiple>
          <qti-base-value base-type="identifier">D</qti-base-value>
        </qti-multiple>
      `)
    ).toEqual(['A', 'B', 'C', 'D']);
  });

  it('ignores NULL arguments, single and container', () => {
    expect(
      valuesOf(html`
        <qti-multiple>
          <qti-null></qti-null>
          <qti-base-value base-type="identifier">A</qti-base-value>
          <qti-multiple><qti-null></qti-null></qti-multiple>
        </qti-multiple>
      `)
    ).toEqual(['A']);
  });

  it('is NULL when every argument is NULL', () => {
    expect(
      valuesOf(html`
        <qti-multiple>
          <qti-null></qti-null>
          <qti-multiple><qti-null></qti-null></qti-multiple>
        </qti-multiple>
      `)
    ).toBeNull();
  });

  it('is NULL without arguments', () => {
    expect(valuesOf(html`<qti-multiple></qti-multiple>`)).toBeNull();
  });

  it('is a NULL operand, not a missing one, to the operator around it', () => {
    render(
      html`
        <qti-is-null>
          <qti-multiple><qti-null></qti-null></qti-multiple>
        </qti-is-null>
        <qti-container-size>
          <qti-multiple><qti-null></qti-null></qti-multiple>
        </qti-container-size>
        <qti-container-size>
          <qti-multiple>
            <qti-multiple>
              <qti-base-value base-type="identifier">TESS</qti-base-value>
              <qti-base-value base-type="identifier">TOM</qti-base-value>
            </qti-multiple>
            <qti-base-value base-type="identifier">BAKER</qti-base-value>
          </qti-multiple>
        </qti-container-size>
      `,
      testContainer
    );
    const [empty, full] = testContainer.querySelectorAll('qti-container-size') as unknown as {
      calculate(): number;
    }[];
    expect((testContainer.querySelector('qti-is-null') as unknown as { calculate(): boolean }).calculate()).toBe(true);
    expect(empty.calculate()).toBe(0);
    expect(full.calculate()).toBe(3);
  });
});
