import '@citolab/qti-components';

import { html, render } from 'lit';

import type { QtiTest } from '../components/qti-test/qti-test';

/**
 * A test's `qti-set-outcome-value` sets the outcome to the expression's value (QTI 3 info model,
 * setValue), also a `multiple` or `ordered` one: the value replaces the container instead of being
 * appended to it, so `LIST = multiple(LIST, C)` gives a flat container, and NULL leaves the outcome
 * NULL. Outcome processing starts every run from the defaults, so the rules read the default.
 */
const assessmentTest = (rules: unknown) => html`
  <qti-test navigate="item">
    <test-container>
      <qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T1" title="Set outcome">
        <qti-outcome-declaration identifier="LIST" cardinality="multiple" base-type="identifier">
          <qti-default-value><qti-value>A</qti-value><qti-value>B</qti-value></qti-default-value>
        </qti-outcome-declaration>
        <qti-outcome-declaration identifier="SEQUENCE" cardinality="ordered" base-type="identifier">
          <qti-default-value><qti-value>A</qti-value><qti-value>B</qti-value></qti-default-value>
        </qti-outcome-declaration>
        <qti-outcome-declaration identifier="EMPTY" cardinality="multiple" base-type="identifier">
        </qti-outcome-declaration>
        <qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode="simultaneous">
          <qti-assessment-section identifier="S1" title="S1" visible="true"> </qti-assessment-section>
        </qti-test-part>
        <qti-outcome-processing>${rules}</qti-outcome-processing>
      </qti-assessment-test>
    </test-container>
  </qti-test>
`;

describe('test qti-set-outcome-value on a container outcome', () => {
  const run = async (rules: unknown) => {
    render(assessmentTest(rules), document.body);
    const qtiTest = document.body.querySelector('qti-test') as QtiTest;
    await qtiTest.updateComplete;
    qtiTest.outcomeProcessing();
    return qtiTest;
  };

  it('sets a multiple outcome to the container, flat', async () => {
    const qtiTest = await run(html`
      <qti-set-outcome-value identifier="LIST">
        <qti-multiple>
          <qti-variable identifier="LIST"></qti-variable>
          <qti-base-value base-type="identifier">C</qti-base-value>
        </qti-multiple>
      </qti-set-outcome-value>
    `);

    expect(qtiTest.getOutcome('LIST').value).toEqual(['A', 'B', 'C']);
  });

  it('sets an ordered outcome to the container, in order', async () => {
    const qtiTest = await run(html`
      <qti-set-outcome-value identifier="SEQUENCE">
        <qti-ordered>
          <qti-base-value base-type="identifier">C</qti-base-value>
          <qti-variable identifier="SEQUENCE"></qti-variable>
        </qti-ordered>
      </qti-set-outcome-value>
    `);

    expect(qtiTest.getOutcome('SEQUENCE').value).toEqual(['C', 'A', 'B']);
  });

  it('sets a NULL outcome without a default', async () => {
    const qtiTest = await run(html`
      <qti-set-outcome-value identifier="EMPTY">
        <qti-multiple>
          <qti-base-value base-type="identifier">A</qti-base-value>
        </qti-multiple>
      </qti-set-outcome-value>
    `);

    expect(qtiTest.getOutcome('EMPTY').value).toEqual(['A']);
  });

  it('leaves the outcome NULL when the value is NULL', async () => {
    const qtiTest = await run(html`
      <qti-set-outcome-value identifier="LIST">
        <qti-multiple>
          <qti-variable identifier="EMPTY"></qti-variable>
          <qti-null></qti-null>
        </qti-multiple>
      </qti-set-outcome-value>
    `);

    expect(qtiTest.getOutcome('LIST').value).toBeNull();
  });
});
