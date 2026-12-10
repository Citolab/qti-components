import { describe, expect, it } from 'vitest';

import { ITEM_LIFECYCLE_STATES } from '../lifecycle/item-lifecycle';
import { assessmentResultXml, itemResult, itemSessionStatus, outcomeVariableResult } from './assessment-result';

import type { AssessmentResult, ResultVariableInput } from './assessment-result';

/**
 * QTI 3 Results Reporting (roadmap 4, A1): an item session as an `itemResult`, in the names of the
 * Results Reporting XSD, which the IMS CAT 1.0 JSON binding shares.
 */

const DATESTAMP = '2026-12-10T10:00:00.000Z';

const answered: ResultVariableInput[] = [
  { identifier: 'RESPONSE', type: 'response', cardinality: 'single', baseType: 'identifier', value: 'A' },
  { identifier: 'numAttempts', type: 'response', cardinality: 'single', baseType: 'integer', value: '1' },
  { identifier: 'SCORE', type: 'outcome', cardinality: 'single', baseType: 'float', value: '1' },
  { identifier: 'completionStatus', type: 'outcome', value: 'completed' },
  { identifier: 'SEED', type: 'template', cardinality: 'single', baseType: 'integer', value: '7' },
  { identifier: 'QTI_CONTEXT', type: 'context', cardinality: 'record', value: null }
];

describe('itemSessionStatus', () => {
  it('maps every lifecycle state to what its values stand for', () => {
    expect(Object.fromEntries(ITEM_LIFECYCLE_STATES.map(state => [state, itemSessionStatus(state)]))).toEqual({
      initial: 'initial',
      interacting: 'pendingSubmission',
      suspended: 'pendingSubmission',
      modalFeedback: 'final',
      closed: 'final',
      review: 'final',
      solution: 'final'
    });
  });

  it('a closed session whose outcomes wait for its simultaneous part is pending response processing', () => {
    expect(itemSessionStatus('closed', true)).toBe('pendingResponseProcessing');
    expect(itemSessionStatus('interacting', true)).toBe('pendingSubmission');
  });
});

describe('itemResult', () => {
  it('reports responses as candidate responses, and outcomes and template values as values', () => {
    expect(
      itemResult({
        identifier: 'Q1',
        sequenceIndex: 1,
        datestamp: DATESTAMP,
        sessionStatus: 'final',
        variables: answered
      })
    ).toEqual({
      identifier: 'Q1',
      sequenceIndex: 1,
      datestamp: DATESTAMP,
      sessionStatus: 'final',
      responseVariables: [
        {
          identifier: 'RESPONSE',
          cardinality: 'single',
          baseType: 'identifier',
          candidateResponse: { value: [{ value: 'A' }] }
        },
        {
          identifier: 'numAttempts',
          cardinality: 'single',
          baseType: 'integer',
          candidateResponse: { value: [{ value: '1' }] }
        }
      ],
      templateVariables: [{ identifier: 'SEED', cardinality: 'single', baseType: 'integer', value: [{ value: '7' }] }],
      outcomeVariables: [
        { identifier: 'SCORE', cardinality: 'single', baseType: 'float', value: [{ value: '1' }] },
        // A built-in variable without its declaration gets QTI's.
        {
          identifier: 'completionStatus',
          cardinality: 'single',
          baseType: 'identifier',
          value: [{ value: 'completed' }]
        }
      ]
    });
  });

  it('gives each value of a container its own value, and NULL none', () => {
    const result = itemResult({
      identifier: 'Q2',
      datestamp: DATESTAMP,
      sessionStatus: 'pendingSubmission',
      variables: [
        { identifier: 'RESPONSE', type: 'response', cardinality: 'ordered', baseType: 'identifier', value: ['C', 'A'] },
        { identifier: 'OTHER', type: 'response', cardinality: 'multiple', baseType: 'identifier', value: [] },
        { identifier: 'SCORE', type: 'outcome', cardinality: 'single', baseType: 'float', value: null }
      ]
    });
    expect(result.responseVariables).toEqual([
      {
        identifier: 'RESPONSE',
        cardinality: 'ordered',
        baseType: 'identifier',
        candidateResponse: { value: [{ value: 'C' }, { value: 'A' }] }
      },
      { identifier: 'OTHER', cardinality: 'multiple', baseType: 'identifier', candidateResponse: {} }
    ]);
    expect(result.outcomeVariables).toEqual([{ identifier: 'SCORE', cardinality: 'single', baseType: 'float' }]);
  });

  it('carries the candidate comment, and leaves out what an untouched item does not have', () => {
    expect(
      itemResult({
        identifier: 'Q3',
        datestamp: DATESTAMP,
        sessionStatus: 'initial',
        variables: [],
        comment: 'unclear'
      })
    ).toEqual({ identifier: 'Q3', datestamp: DATESTAMP, sessionStatus: 'initial', candidateComment: 'unclear' });
  });
});

describe('assessmentResultXml', () => {
  const result: AssessmentResult = {
    context: {
      sourcedId: 'candidate-1',
      sessionIdentifiers: [{ sourceID: 'https://example.org', identifier: 's<1>' }]
    },
    testResult: {
      identifier: 'T',
      datestamp: DATESTAMP,
      outcomeVariables: [
        outcomeVariableResult({
          identifier: 'THETA',
          cardinality: 'single',
          baseType: 'float',
          externalScored: 'externalMachine',
          value: '0.5'
        })
      ]
    },
    itemResult: [
      itemResult({
        identifier: 'Q1',
        sequenceIndex: 1,
        datestamp: DATESTAMP,
        sessionStatus: 'final',
        variables: answered,
        comment: 'a & b'
      })
    ]
  };

  it('writes the Results Reporting document in the XSD order: context, testResult, itemResult', () => {
    expect(assessmentResultXml(result)).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<assessmentResult xmlns="http://www.imsglobal.org/xsd/imsqti_result_v3p0">
  <context sourcedId="candidate-1">
    <sessionIdentifier sourceID="https://example.org" identifier="s&lt;1&gt;"/>
  </context>
  <testResult identifier="T" datestamp="${DATESTAMP}">
    <outcomeVariable identifier="THETA" cardinality="single" baseType="float" external-scored="externalMachine">
      <value>0.5</value>
    </outcomeVariable>
  </testResult>
  <itemResult identifier="Q1" sequenceIndex="1" datestamp="${DATESTAMP}" sessionStatus="final">
    <responseVariable identifier="RESPONSE" cardinality="single" baseType="identifier">
      <candidateResponse>
        <value>A</value>
      </candidateResponse>
    </responseVariable>
    <responseVariable identifier="numAttempts" cardinality="single" baseType="integer">
      <candidateResponse>
        <value>1</value>
      </candidateResponse>
    </responseVariable>
    <templateVariable identifier="SEED" cardinality="single" baseType="integer">
      <value>7</value>
    </templateVariable>
    <outcomeVariable identifier="SCORE" cardinality="single" baseType="float">
      <value>1</value>
    </outcomeVariable>
    <outcomeVariable identifier="completionStatus" cardinality="single" baseType="identifier">
      <value>completed</value>
    </outcomeVariable>
    <candidateComment>a &amp; b</candidateComment>
  </itemResult>
</assessmentResult>
`);
  });

  it('writes an empty candidate response and a context without a candidate', () => {
    const xml = assessmentResultXml({
      context: {},
      itemResult: [
        itemResult({
          identifier: 'Q2',
          datestamp: DATESTAMP,
          sessionStatus: 'pendingSubmission',
          variables: [
            { identifier: 'RESPONSE', type: 'response', cardinality: 'single', baseType: 'string', value: null }
          ]
        })
      ]
    });
    expect(xml).toContain('  <context/>\n');
    expect(xml).toContain(
      '<responseVariable identifier="RESPONSE" cardinality="single" baseType="string">\n      <candidateResponse/>\n    </responseVariable>'
    );
  });
});
