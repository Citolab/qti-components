import '@citolab/qti-components';
import { html, render } from 'lit';

import type { QtiLookupOutcomeValue } from './qti-lookup-outcome-value';

describe('qti-lookup-outcome-value', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (container) {
      document.body.removeChild(container);
      container = null;
    }
  });

  function setupQtiAssessmentItem2() {
    const container = document.createElement('div'); // Create a new container for each test
    document.body.appendChild(container);
    const template = html`<qti-assessment-item
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
      xsi:schemaLocation="http://www.imsglobal.org/xsd/imsqtiasi_v3p0 https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/imsqti_asiv3p0_v1p0.xsd
                        http://www.w3.org/1998/Math/MathML https://purl.imsglobal.org/spec/mathml/v3p0/schema/xsd/mathml3.xsd
                        http://www.w3.org/2001/10/synthesis https://purl.imsglobal.org/spec/ssml/v1p1/schema/xsd/ssmlv1p1-core.xsd"
      title="Ik heb een stomme naam 3"
      time-dependent="false"
      adaptive="false"
      identifier="_eb6b2d2b-5548-49fa-b73a-217b8e62ed35"
      label="20011 D "
      xml:lang="nl-NL"
      xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"
    >
      <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
        <qti-correct-response interpretation="B">
          <qti-value>B</qti-value>
        </qti-correct-response>
      </qti-response-declaration>
      <qti-outcome-declaration identifier="RAWSCORE" cardinality="single" base-type="float"></qti-outcome-declaration>
      <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float">
        <qti-interpolation-table>
          <qti-interpolation-table-entry target-value="1" source-value="1"></qti-interpolation-table-entry>
          <qti-interpolation-table-entry target-value="0" source-value="0"></qti-interpolation-table-entry>
        </qti-interpolation-table>
      </qti-outcome-declaration>
      <qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float">
        <qti-default-value>
          <qti-value>1</qti-value>
        </qti-default-value>
      </qti-outcome-declaration>
      <qti-item-body>
        <div class="question">
          <p>Lees: De jongen &#x2026; boos aan. (r. 2 en 3)</p>
          <p>Wat hoort op de puntjes (&#x2026;) te staan?</p>
        </div>
        <qti-choice-interaction max-choices="1" min-choices="0" shuffle="false" response-identifier="RESPONSE">
          <qti-simple-choice identifier="A"
            ><p xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0">Ik ben ontspannen</p></qti-simple-choice
          >
          <qti-simple-choice identifier="B"
            ><p xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0">Ik moet &#x2018;m niet</p></qti-simple-choice
          >
          <qti-simple-choice identifier="C"
            ><p xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0">Ik vind &#x2018;m leuk</p></qti-simple-choice
          >
          <qti-simple-choice identifier="D"
            ><p xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0">Ik kwispel blij</p></qti-simple-choice
          >
        </qti-choice-interaction>
      </qti-item-body>
      <qti-response-processing>
        <qti-response-condition>
          <qti-response-if>
            <qti-member>
              <qti-base-value base-type="identifier">B</qti-base-value>
              <qti-multiple>
                <qti-variable identifier="RESPONSE"></qti-variable>
              </qti-multiple>
            </qti-member>
            <qti-set-outcome-value identifier="RAWSCORE">
              <qti-sum>
                <qti-variable identifier="RAWSCORE"></qti-variable>
                <qti-base-value base-type="float">1</qti-base-value>
              </qti-sum>
            </qti-set-outcome-value>
          </qti-response-if>
        </qti-response-condition>
        <qti-lookup-outcome-value identifier="SCORE">
          <qti-variable identifier="RAWSCORE"></qti-variable>
        </qti-lookup-outcome-value>
      </qti-response-processing>
    </qti-assessment-item>`;

    render(template, container); // Render into the new container
    return container.querySelector('qti-assessment-item');
  }

  function setupQtiAssessmentItem() {
    try {
      document.body.appendChild(container);
      const template = html`
        <qti-assessment-item>
          <qti-outcome-declaration identifier="RAW_SCORE" cardinality="single" base-type="integer">
            <qti-default-value>
              <qti-value>0</qti-value>
            </qti-default-value>
          </qti-outcome-declaration>
          <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float">
            <qti-interpolation-table>
              <qti-interpolation-table-entry
                include-boundary="false"
                source-value="3"
                target-value="2"
              ></qti-interpolation-table-entry>
              <qti-interpolation-table-entry
                include-boundary="false"
                source-value="2"
                target-value="1"
              ></qti-interpolation-table-entry>
              <qti-interpolation-table-entry
                include-boundary="false"
                source-value="1"
                target-value="0"
              ></qti-interpolation-table-entry>
              <qti-interpolation-table-entry
                include-boundary="false"
                source-value="0"
                target-value="0"
              ></qti-interpolation-table-entry>
            </qti-interpolation-table>
          </qti-outcome-declaration>

          <qti-response-processing>
            <qti-lookup-outcome-value identifier="SCORE">
              <qti-variable identifier="RAW_SCORE"></qti-variable>
            </qti-lookup-outcome-value>
          </qti-response-processing>
        </qti-assessment-item>
      `;
      render(template, container); // Render into the new container
      return container.querySelector('qti-assessment-item');
    } catch (error) {
      console.error('Setup failed:', error);
      throw error;
    }
  }

  /*
   * This fixture's entries are `3 -> 2`, `2 -> 1`, `1 -> 0`, `0 -> 0`, every one
   * of them `include-boundary="false"`. Each source-value is the lower bound of
   * a range and the first entry the value clears wins, so a raw score of 2
   * clears only the `1` bound and scores 0 — it does not match the `2` entry,
   * which needs a value strictly above 2.
   */
  it.each([
    [4, 2],
    [3, 1],
    [2, 0],
    [1, 0]
  ])('interpolates a raw score of %i to %i', (rawScore, expected) => {
    const assessmentItem = setupQtiAssessmentItem();
    assessmentItem.setOutcomes([{ identifier: 'RAW_SCORE', value: String(rawScore) }]);
    const lookupOutcomeValue = assessmentItem!.querySelector('qti-lookup-outcome-value') as QtiLookupOutcomeValue;

    expect(lookupOutcomeValue.process()).toBe(expected);
  });

  it('returns null when the value clears no lower bound', () => {
    const assessmentItem = setupQtiAssessmentItem();
    // The lowest bound is 0 and excludes its boundary, so 0 itself is below the
    // whole table.
    assessmentItem.setOutcomes([{ identifier: 'RAW_SCORE', value: '0' }]);
    const lookupOutcomeValue = assessmentItem!.querySelector('qti-lookup-outcome-value') as QtiLookupOutcomeValue;

    expect(lookupOutcomeValue.process()).toBeNull();
  });

  it('leaves the outcome at its default when nothing matches', () => {
    const assessmentItem = setupQtiAssessmentItem();
    assessmentItem.setOutcomes([{ identifier: 'RAW_SCORE', value: '0' }]);
    const lookupOutcomeValue = assessmentItem!.querySelector('qti-lookup-outcome-value') as QtiLookupOutcomeValue;
    lookupOutcomeValue.process();

    expect(assessmentItem.variables.find(v => v.identifier === 'SCORE').value).toBe('0');
  });

  describe('include-boundary', () => {
    const setupBoundaryItem = (includeBoundary: string) => {
      const boundaryContainer = document.createElement('div');
      document.body.appendChild(boundaryContainer);
      render(
        html`
          <qti-assessment-item>
            <qti-outcome-declaration identifier="RAW_SCORE" cardinality="single" base-type="integer">
              <qti-default-value><qti-value>0</qti-value></qti-default-value>
            </qti-outcome-declaration>
            <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float">
              <qti-interpolation-table>
                <qti-interpolation-table-entry
                  include-boundary="${includeBoundary}"
                  source-value="5"
                  target-value="1"
                ></qti-interpolation-table-entry>
              </qti-interpolation-table>
            </qti-outcome-declaration>
            <qti-response-processing>
              <qti-lookup-outcome-value identifier="SCORE">
                <qti-variable identifier="RAW_SCORE"></qti-variable>
              </qti-lookup-outcome-value>
            </qti-response-processing>
          </qti-assessment-item>
        `,
        boundaryContainer
      );
      return boundaryContainer.querySelector('qti-assessment-item');
    };

    const lookup = (assessmentItem, rawScore: number) => {
      assessmentItem.setOutcomes([{ identifier: 'RAW_SCORE', value: String(rawScore) }]);
      return (assessmentItem.querySelector('qti-lookup-outcome-value') as QtiLookupOutcomeValue).process();
    };

    it('includes the bound itself when true', () => {
      expect(lookup(setupBoundaryItem('true'), 5)).toBe(1);
    });

    it('excludes the bound itself when false', () => {
      expect(lookup(setupBoundaryItem('false'), 5)).toBeNull();
    });

    it('includes the bound by default, as the spec specifies', () => {
      const boundaryContainer = document.createElement('div');
      document.body.appendChild(boundaryContainer);
      render(
        html`
          <qti-assessment-item>
            <qti-outcome-declaration identifier="RAW_SCORE" cardinality="single" base-type="integer">
              <qti-default-value><qti-value>0</qti-value></qti-default-value>
            </qti-outcome-declaration>
            <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float">
              <qti-interpolation-table>
                <qti-interpolation-table-entry source-value="5" target-value="1"></qti-interpolation-table-entry>
              </qti-interpolation-table>
            </qti-outcome-declaration>
            <qti-response-processing>
              <qti-lookup-outcome-value identifier="SCORE">
                <qti-variable identifier="RAW_SCORE"></qti-variable>
              </qti-lookup-outcome-value>
            </qti-response-processing>
          </qti-assessment-item>
        `,
        boundaryContainer
      );
      expect(lookup(boundaryContainer.querySelector('qti-assessment-item'), 5)).toBe(1);
    });

    it('takes the first matching entry in document order, not the closest', () => {
      const boundaryContainer = document.createElement('div');
      document.body.appendChild(boundaryContainer);
      render(
        html`
          <qti-assessment-item>
            <qti-outcome-declaration identifier="RAW_SCORE" cardinality="single" base-type="integer">
              <qti-default-value><qti-value>0</qti-value></qti-default-value>
            </qti-outcome-declaration>
            <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float">
              <qti-interpolation-table>
                <qti-interpolation-table-entry source-value="0" target-value="99"></qti-interpolation-table-entry>
                <qti-interpolation-table-entry source-value="10" target-value="1"></qti-interpolation-table-entry>
              </qti-interpolation-table>
            </qti-outcome-declaration>
            <qti-response-processing>
              <qti-lookup-outcome-value identifier="SCORE">
                <qti-variable identifier="RAW_SCORE"></qti-variable>
              </qti-lookup-outcome-value>
            </qti-response-processing>
          </qti-assessment-item>
        `,
        boundaryContainer
      );
      // 20 clears both bounds; the entry written first wins.
      expect(lookup(boundaryContainer.querySelector('qti-assessment-item'), 20)).toBe(99);
    });
  });

  it('score correct with RESPONSE B', () => {
    const assessmentItem = setupQtiAssessmentItem2();

    const lookupOutcomeValue = assessmentItem!.querySelector('qti-lookup-outcome-value');
    console.debug('lookupOutcomeValue', lookupOutcomeValue);
    assessmentItem.updateResponseVariable('RESPONSE', 'B');
    assessmentItem.processResponse();

    const result = lookupOutcomeValue.process();
    expect(result).toBe(1);
  });

  it('score correct with RESPONSE A', () => {
    const assessmentItem = setupQtiAssessmentItem2();

    const lookupOutcomeValue = assessmentItem!.querySelector('qti-lookup-outcome-value');

    assessmentItem.updateResponseVariable('RESPONSE', 'A');
    assessmentItem.processResponse();

    const result = lookupOutcomeValue.process();
    expect(result).toBe(0);
  });
  // qti-match-table: an exact source -> target mapping, and unlike an
  // interpolation table its targets need not be numeric.
  function setupMatchTableItem() {
    const matchContainer = document.createElement('div');
    document.body.appendChild(matchContainer);
    const template = html`
      <qti-assessment-item>
        <qti-outcome-declaration identifier="RAW_SCORE" cardinality="single" base-type="integer">
          <qti-default-value>
            <qti-value>0</qti-value>
          </qti-default-value>
        </qti-outcome-declaration>
        <qti-outcome-declaration identifier="GRADE" cardinality="single" base-type="identifier">
          <qti-match-table>
            <qti-match-table-entry source-value="0" target-value="FAIL"></qti-match-table-entry>
            <qti-match-table-entry source-value="1" target-value="PASS"></qti-match-table-entry>
            <qti-match-table-entry source-value="2" target-value="MERIT"></qti-match-table-entry>
          </qti-match-table>
        </qti-outcome-declaration>
        <qti-response-processing>
          <qti-lookup-outcome-value identifier="GRADE">
            <qti-variable identifier="RAW_SCORE"></qti-variable>
          </qti-lookup-outcome-value>
        </qti-response-processing>
      </qti-assessment-item>
    `;
    render(template, matchContainer);
    return matchContainer.querySelector('qti-assessment-item');
  }

  it('maps a raw score onto a match table target', () => {
    const assessmentItem = setupMatchTableItem();
    assessmentItem.setOutcomes([{ identifier: 'RAW_SCORE', value: '2' }]);
    const lookupOutcomeValue = assessmentItem!.querySelector('qti-lookup-outcome-value') as QtiLookupOutcomeValue;

    expect(lookupOutcomeValue.process()).toBe('MERIT');
  });

  it('writes the match table target onto the outcome variable', () => {
    const assessmentItem = setupMatchTableItem();
    // Adaptive, so the run keeps RAW_SCORE instead of resetting it to its default first.
    assessmentItem.setAttribute('adaptive', 'true');
    assessmentItem.setOutcomes([{ identifier: 'RAW_SCORE', value: '1' }]);
    // A rule's write lands only during a processing run.
    assessmentItem.processResponse(false);

    expect(assessmentItem.variables.find(v => v.identifier === 'GRADE').value).toBe('PASS');
  });

  it('returns null for a source value the match table has no entry for', () => {
    const assessmentItem = setupMatchTableItem();
    assessmentItem.setOutcomes([{ identifier: 'RAW_SCORE', value: '9' }]);
    const lookupOutcomeValue = assessmentItem!.querySelector('qti-lookup-outcome-value') as QtiLookupOutcomeValue;

    expect(lookupOutcomeValue.process()).toBeNull();
  });
});
