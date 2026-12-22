import '@citolab/qti-components';

import { html, render } from 'lit';

import type { QtiAssessmentItem } from '@qti-components/elements';

/**
 * `qti-set-outcome-value` sets the outcome to the expression's value (QTI 3 info model, setValue).
 * A `qti-multiple` that adds to the outcome it sets (`QUESTIONED = multiple(QUESTIONED, …)`, as the
 * 1EdTech `adaptive_mh1` item does) gives a flat container, and a NULL value leaves the outcome NULL,
 * not a container holding NULL. Issue #393. Each case runs the item's response processing, so the
 * item's own update applies the value too.
 */
describe('qti-set-outcome-value on a container outcome', () => {
  let testContainer: HTMLElement;

  beforeEach(() => {
    testContainer = document.createElement('div');
    document.body.appendChild(testContainer);
  });

  afterEach(() => testContainer.remove());

  const valueOf = (item: QtiAssessmentItem, identifier: string) =>
    item.variables.find(v => v.identifier === identifier)?.value;

  const item = (cardinality: 'multiple' | 'ordered', rules: unknown) => {
    render(
      html`
        <qti-assessment-item identifier="ITEM">
          <qti-outcome-declaration identifier="QUESTIONED" cardinality=${cardinality} base-type="identifier">
            <qti-default-value><qti-value>TESS</qti-value><qti-value>TOM</qti-value></qti-default-value>
          </qti-outcome-declaration>
          <qti-outcome-declaration identifier="EMPTY" cardinality=${cardinality} base-type="identifier">
          </qti-outcome-declaration>
          <qti-outcome-declaration identifier="COUNT" cardinality="single" base-type="integer">
          </qti-outcome-declaration>
          <qti-response-processing>${rules}</qti-response-processing>
        </qti-assessment-item>
      `,
      testContainer
    );
    const assessmentItem = testContainer.querySelector('qti-assessment-item') as QtiAssessmentItem;
    assessmentItem.processResponse();
    return assessmentItem;
  };

  it('adds a value to the multiple outcome it reads', () => {
    const assessmentItem = item(
      'multiple',
      html`
        <qti-set-outcome-value identifier="QUESTIONED">
          <qti-multiple>
            <qti-variable identifier="QUESTIONED"></qti-variable>
            <qti-base-value base-type="identifier">BAKER</qti-base-value>
          </qti-multiple>
        </qti-set-outcome-value>
        <qti-set-outcome-value identifier="COUNT">
          <qti-container-size><qti-variable identifier="QUESTIONED"></qti-variable></qti-container-size>
        </qti-set-outcome-value>
      `
    );

    expect(valueOf(assessmentItem, 'QUESTIONED')).toEqual(['TESS', 'TOM', 'BAKER']);
    expect(valueOf(assessmentItem, 'COUNT')).toBe('3');
  });

  it('adds a value to the ordered outcome it reads, in order', () => {
    const assessmentItem = item(
      'ordered',
      html`
        <qti-set-outcome-value identifier="QUESTIONED">
          <qti-ordered>
            <qti-base-value base-type="identifier">BAKER</qti-base-value>
            <qti-variable identifier="QUESTIONED"></qti-variable>
          </qti-ordered>
        </qti-set-outcome-value>
      `
    );

    expect(valueOf(assessmentItem, 'QUESTIONED')).toEqual(['BAKER', 'TESS', 'TOM']);
  });

  it('ignores a NULL outcome among the arguments', () => {
    const assessmentItem = item(
      'multiple',
      html`
        <qti-set-outcome-value identifier="QUESTIONED">
          <qti-multiple>
            <qti-variable identifier="EMPTY"></qti-variable>
            <qti-variable identifier="QUESTIONED"></qti-variable>
          </qti-multiple>
        </qti-set-outcome-value>
      `
    );

    expect(valueOf(assessmentItem, 'QUESTIONED')).toEqual(['TESS', 'TOM']);
  });

  it('leaves the outcome NULL when every argument is NULL', () => {
    const assessmentItem = item(
      'multiple',
      html`
        <qti-set-outcome-value identifier="QUESTIONED">
          <qti-multiple>
            <qti-variable identifier="EMPTY"></qti-variable>
            <qti-null></qti-null>
          </qti-multiple>
        </qti-set-outcome-value>
        <qti-set-outcome-value identifier="COUNT">
          <qti-container-size><qti-variable identifier="QUESTIONED"></qti-variable></qti-container-size>
        </qti-set-outcome-value>
      `
    );

    expect(valueOf(assessmentItem, 'QUESTIONED')).toBeNull();
    expect(valueOf(assessmentItem, 'COUNT')).toBe('0');
  });

  it('leaves an ordered outcome NULL when it is set to NULL', () => {
    const assessmentItem = item(
      'ordered',
      html`
        <qti-set-outcome-value identifier="QUESTIONED">
          <qti-null></qti-null>
        </qti-set-outcome-value>
      `
    );

    expect(valueOf(assessmentItem, 'QUESTIONED')).toBeNull();
  });
});
