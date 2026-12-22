import '@citolab/qti-components';

import { describe, it, expect } from 'vitest';
import { html, render } from 'lit';

import type { TemplateResult } from 'lit';
import type { QtiAssessmentItem } from '@qti-components/elements';
import type { QtiMapResponse } from './qti-map-response';
describe('qti-map-response', () => {
  it('should the value of the mapping by response value', () => {
    const template = () => html`
      <qti-assessment-item>
        <qti-response-declaration identifier="interaction_1" cardinality="single" base-type="string">
          <qti-correct-response>
            <qti-value>a</qti-value>
          </qti-correct-response>
          <qti-mapping default-value="0">
            <qti-map-entry map-key="a" mapped-value="0"></qti-map-entry>
            <qti-map-entry map-key="b" mapped-value="1"></qti-map-entry>
          </qti-mapping>
        </qti-response-declaration>

        <qti-map-response identifier="interaction_1"></qti-map-response>
      </qti-assessment-item>
    `;
    render(template(), document.body);

    const assessmentItem = document.body.querySelector('qti-assessment-item') as QtiAssessmentItem;
    // (assessmentItem.variables.find(vr => vr.identifier === 'interaction_1') as ResponseVariable).value = 'b';
    // assessmentItem.getVariable('interaction_1').value = 'b';
    assessmentItem.updateResponseVariable('interaction_1', 'b');

    const qtiMapResponse = document.body.querySelector('qti-map-response') as QtiMapResponse;
    expect(qtiMapResponse.calculate()).toEqual(1);
  });
});

describe('qti-map-response', () => {
  it('should map the value correctly when case-sensitive is true', () => {
    const template = () => html`
      <qti-assessment-item>
        <qti-response-declaration identifier="interaction_1" cardinality="single" base-type="string">
          <qti-correct-response>
            <qti-value>a</qti-value>
          </qti-correct-response>
          <qti-mapping default-value="0">
            <qti-map-entry map-key="A" mapped-value="2" case-sensitive="true"></qti-map-entry>
            <qti-map-entry map-key="a" mapped-value="1" case-sensitive="true"></qti-map-entry>
          </qti-mapping>
        </qti-response-declaration>

        <qti-map-response identifier="interaction_1"></qti-map-response>
      </qti-assessment-item>
    `;
    render(template(), document.body);

    const assessmentItem = document.body.querySelector('qti-assessment-item') as QtiAssessmentItem;
    assessmentItem.updateResponseVariable('interaction_1', 'a');

    const qtiMapResponse = document.body.querySelector('qti-map-response') as QtiMapResponse;
    expect(qtiMapResponse.getResult()).toEqual(1);
  });

  it('should map the value correctly when case-sensitive is default', () => {
    const template = () => html`
      <qti-assessment-item>
        <qti-response-declaration identifier="interaction_1" cardinality="single" base-type="string">
          <qti-correct-response>
            <qti-value>a</qti-value>
          </qti-correct-response>
          <qti-mapping default-value="0">
            <qti-map-entry map-key="A" mapped-value="2"></qti-map-entry>
          </qti-mapping>
        </qti-response-declaration>

        <qti-map-response identifier="interaction_1"></qti-map-response>
      </qti-assessment-item>
    `;
    render(template(), document.body);

    const assessmentItem = document.body.querySelector('qti-assessment-item') as QtiAssessmentItem;
    assessmentItem.updateResponseVariable('interaction_1', 'a');

    const qtiMapResponse = document.body.querySelector('qti-map-response') as QtiMapResponse;
    expect(qtiMapResponse.getResult()).toEqual(2);
  });

  describe('qti-map-response', () => {
    it('should map the value 2 correctly when case-sensitive is true', () => {
      const template = () => html`
        <qti-assessment-item>
          <qti-response-declaration identifier="interaction_1" cardinality="single" base-type="string">
            <qti-correct-response>
              <qti-value>a</qti-value>
            </qti-correct-response>
            <qti-mapping default-value="0" case-sensitive="true">
              <qti-map-entry map-key="A" mapped-value="2" case-sensitive="true"></qti-map-entry>
              <qti-map-entry map-key="a" mapped-value="1" case-sensitive="true"></qti-map-entry>
            </qti-mapping>
          </qti-response-declaration>

          <qti-map-response identifier="interaction_1"></qti-map-response>
        </qti-assessment-item>
      `;
      render(template(), document.body);

      const assessmentItem = document.body.querySelector('qti-assessment-item') as QtiAssessmentItem;
      assessmentItem.updateResponseVariable('interaction_1', 'A');

      const qtiMapResponse = document.body.querySelector('qti-map-response') as QtiMapResponse;
      expect(qtiMapResponse.getResult()).toEqual(2);
    });
  });

  it('should map the value correctly when case-sensitive is false', () => {
    const template = () => html`
      <qti-assessment-item>
        <qti-response-declaration identifier="interaction_1" cardinality="single" base-type="string">
          <qti-correct-response>
            <qti-value>a</qti-value>
          </qti-correct-response>
          <qti-mapping default-value="0">
            <qti-map-entry map-key="A" mapped-value="2" case-sensitive="false"></qti-map-entry>
            <qti-map-entry map-key="a" mapped-value="1" case-sensitive="false"></qti-map-entry>
          </qti-mapping>
        </qti-response-declaration>

        <qti-map-response identifier="interaction_1"></qti-map-response>
      </qti-assessment-item>
    `;
    render(template(), document.body);

    const assessmentItem = document.body.querySelector('qti-assessment-item') as QtiAssessmentItem;
    assessmentItem.updateResponseVariable('interaction_1', 'a');

    const qtiMapResponse = document.body.querySelector('qti-map-response') as QtiMapResponse;
    expect(qtiMapResponse.getResult()).toEqual(2);
  });

  it('should map not the value correctly when case-sensitive is true', () => {
    const template = () => html`
      <qti-assessment-item>
        <qti-response-declaration identifier="interaction_1" cardinality="single" base-type="string">
          <qti-correct-response>
            <qti-value>a</qti-value>
          </qti-correct-response>
          <qti-mapping default-value="0">
            <qti-map-entry map-key="A" mapped-value="2" case-sensitive="true"></qti-map-entry>
            <qti-map-entry map-key="a" mapped-value="1" case-sensitive="true"></qti-map-entry>
          </qti-mapping>
        </qti-response-declaration>

        <qti-map-response identifier="interaction_1"></qti-map-response>
      </qti-assessment-item>
    `;
    render(template(), document.body);

    const assessmentItem = document.body.querySelector('qti-assessment-item') as QtiAssessmentItem;
    assessmentItem.updateResponseVariable('interaction_1', 'b');

    const qtiMapResponse = document.body.querySelector('qti-map-response') as QtiMapResponse;
    expect(qtiMapResponse.getResult()).toEqual(0);
  });
});

/**
 * No answer scores 0.0, as in QTI's `map_response` template (`plans/qti-decisions.md` Q-73). The
 * mappings have a default value or a lower bound other than 0, so a NULL that is mapped shows.
 */
describe('qti-map-response: no answer, and repeated values', () => {
  const mount = (cardinality: string, baseType: string, mapping: TemplateResult) => {
    const container = document.createElement('div');
    document.body.replaceChildren(container);
    render(
      html`
        <qti-assessment-item>
          <qti-response-declaration identifier="RESPONSE" cardinality=${cardinality} base-type=${baseType}>
            ${mapping}
          </qti-response-declaration>
          <qti-map-response identifier="RESPONSE"></qti-map-response>
        </qti-assessment-item>
      `,
      container
    );
    const item = container.querySelector('qti-assessment-item') as QtiAssessmentItem;
    const mapResponse = container.querySelector('qti-map-response') as QtiMapResponse;
    return {
      unanswered: () => mapResponse.getResult(),
      score: (response: string | string[]) => {
        item.updateResponseVariable('RESPONSE', response);
        return mapResponse.getResult();
      }
    };
  };

  const letters = html`
    <qti-mapping default-value="-1">
      <qti-map-entry map-key="A" mapped-value="1"></qti-map-entry>
    </qti-mapping>
  `;
  const pairs = html`
    <qti-mapping default-value="-1">
      <qti-map-entry map-key="A B" mapped-value="1"></qti-map-entry>
    </qti-mapping>
  `;
  const bounded = html`
    <qti-mapping default-value="-1" lower-bound="1" upper-bound="2">
      <qti-map-entry map-key="A" mapped-value="3"></qti-map-entry>
    </qti-mapping>
  `;

  it('scores 0 for a single string', () => {
    expect(mount('single', 'string', letters).unanswered()).toBe(0);
  });

  it('scores 0 for a single identifier, not the default value', () => {
    expect(mount('single', 'identifier', letters).unanswered()).toBe(0);
  });

  it('scores 0 for multiple directed pairs', () => {
    expect(mount('multiple', 'directedPair', pairs).unanswered()).toBe(0);
  });

  it('scores 0 for an emptied text field: an empty string is NULL', () => {
    expect(mount('single', 'string', letters).score('')).toBe(0);
  });

  it('scores 0 for an empty container, not the lower bound: an empty container is NULL', () => {
    const { unanswered, score } = mount('multiple', 'identifier', bounded);
    expect(unanswered()).toBe(0);
    expect(score([])).toBe(0);
  });

  it('counts a value that occurs more than once in a container once', () => {
    // The example in §7.22: {B,B,C} maps to 1.5, not 2.5.
    const example = html`
      <qti-mapping default-value="-1">
        <qti-map-entry map-key="B" mapped-value="1"></qti-map-entry>
        <qti-map-entry map-key="C" mapped-value="0.5"></qti-map-entry>
      </qti-mapping>
    `;
    for (const cardinality of ['multiple', 'ordered']) {
      const { score } = mount(cardinality, 'identifier', example);
      expect(score(['B', 'B', 'C'])).toBe(1.5);
      expect(score(['B', 'X', 'X']), 'the default value once').toBe(0);
    }
  });

  it('takes a pair as the same value in either order, a directed pair not', () => {
    expect(mount('multiple', 'pair', pairs).score(['A B', 'B A'])).toBe(1);
    expect(mount('multiple', 'directedPair', pairs).score(['A B', 'B A'])).toBe(0);
  });

  it('counts strings that differ in case each, also with a map entry that ignores case (Q-75)', () => {
    const { score } = mount('multiple', 'string', letters);
    expect(score(['A', 'a'])).toBe(2);
    expect(score(['A', 'A'])).toBe(1);
  });

  it('still gives an answer without a map entry the default value, and applies the bounds', () => {
    expect(mount('single', 'string', letters).score('B')).toBe(-1);
    const { score } = mount('multiple', 'identifier', bounded);
    expect(score(['B']), 'lower bound').toBe(1);
    expect(score(['A']), 'upper bound').toBe(2);
  });
});
