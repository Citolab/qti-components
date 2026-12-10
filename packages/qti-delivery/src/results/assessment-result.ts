/**
 * QTI 3 Results Reporting (`http://www.imsglobal.org/xsd/imsqti_result_v3p0`): an `assessmentResult`
 * with the candidate's `itemResult`s, built from an item session's declared variables (roadmap 4, A1).
 *
 * The objects use the element and attribute names of the Results Reporting XSD, which are also the
 * names of the JSON binding the IMS CAT 1.0 API takes (`submitResults`), so a result goes to a CAT
 * engine as it is. `assessmentResultXml` writes the same result as the XML document.
 *
 * Pure: no DOM, no clock. The caller passes the datestamp.
 */
import type { ItemLifecycleState } from '../lifecycle/item-lifecycle.js';
import type { DeliveryValue } from '../state/delivery-state.js';

/** @beta */
export const RESULT_NAMESPACE = 'http://www.imsglobal.org/xsd/imsqti_result_v3p0';

/** @public */
export type ResultCardinality = 'single' | 'multiple' | 'ordered' | 'record';

/** @public */
export type ResultBaseType =
  | 'boolean'
  | 'directedPair'
  | 'duration'
  | 'file'
  | 'float'
  | 'identifier'
  | 'integer'
  | 'pair'
  | 'point'
  | 'string'
  | 'uri';

/**
 * What the variables of an `itemResult` stand for (Results Reporting `sessionStatus`):
 * - `initial`: the session has not begun; the responses were never set;
 * - `pendingSubmission`: a snapshot during an attempt: responses not submitted yet, outcomes from the
 *   previous attempt (or their defaults);
 * - `pendingResponseProcessing`: responses submitted, response processing not applied yet;
 * - `pendingExternalScoring`: response processing done, outcomes awaiting an external scorer;
 * - `final`: the values at the end of an attempt, after response processing.
 *
 * @public
 */
export type ResultSessionStatus =
  | 'initial'
  | 'pendingSubmission'
  | 'pendingResponseProcessing'
  | 'pendingExternalScoring'
  | 'final';

/**
 * One `value`. A record's field carries its `fieldIdentifier` and `baseType`.
 *
 * @public
 */
export interface ResultValue {
  value: string;
  fieldIdentifier?: string;
  baseType?: ResultBaseType;
}

/** @public */
export interface ResponseVariableResult {
  identifier: string;
  cardinality: ResultCardinality;
  baseType?: ResultBaseType;
  candidateResponse: { value?: ResultValue[] };
}

/**
 * An `outcomeVariable` or a `templateVariable`.
 *
 * @public
 */
export interface OutcomeVariableResult {
  identifier: string;
  cardinality: ResultCardinality;
  baseType?: ResultBaseType;
  /** `external-scored`: the value comes from outside the delivery, a person or a machine (a CAT engine). */
  externalScored?: 'human' | 'externalMachine';
  value?: ResultValue[];
}

/** @public */
export interface ItemResult {
  /** The `qti-assessment-item-ref` identifier. */
  identifier: string;
  /** The item's position in the test, from 1; tells apart the instances of an item-ref selected more than once. */
  sequenceIndex?: number;
  /** When the values were taken, as an `xs:dateTime`. */
  datestamp: string;
  sessionStatus: ResultSessionStatus;
  responseVariables?: ResponseVariableResult[];
  templateVariables?: OutcomeVariableResult[];
  outcomeVariables?: OutcomeVariableResult[];
  candidateComment?: string;
}

/** @public */
export interface TestResult {
  /** The `qti-assessment-test` identifier. */
  identifier: string;
  datestamp: string;
  outcomeVariables?: OutcomeVariableResult[];
}

/** @public */
export interface ResultContext {
  /** The candidate, as the host identifies them. */
  sourcedId?: string;
  sessionIdentifiers?: { sourceID: string; identifier: string }[];
}

/** @public */
export interface AssessmentResult {
  context: ResultContext;
  testResult?: TestResult;
  itemResult?: ItemResult[];
}

/**
 * A variable as a delivery has it: its declaration and its value. `context` variables are not part
 * of a result and are left out.
 *
 * @beta
 */
export interface ResultVariableInput {
  identifier: string;
  type?: 'response' | 'outcome' | 'template' | 'context';
  cardinality?: ResultCardinality;
  baseType?: ResultBaseType | 'record';
  /** The declaration's `external-scored`. */
  externalScored?: 'human' | 'externalMachine' | null;
  value: DeliveryValue | Readonly<DeliveryValue>;
}

/** @beta */
export interface ItemResultInput {
  identifier: string;
  sequenceIndex?: number;
  datestamp: string;
  sessionStatus: ResultSessionStatus;
  variables: readonly ResultVariableInput[];
  comment?: string;
}

/**
 * Built-in item variables (info model §2.2.2): set by the delivery, declared by no item. When a
 * delivery keeps one without its declaration, it is reported with this one.
 */
const BUILT_IN: Readonly<Record<string, Pick<ResultVariableInput, 'type' | 'cardinality' | 'baseType'>>> = {
  numAttempts: { type: 'response', cardinality: 'single', baseType: 'integer' },
  duration: { type: 'response', cardinality: 'single', baseType: 'duration' },
  completionStatus: { type: 'outcome', cardinality: 'single', baseType: 'identifier' }
};

/**
 * The `sessionStatus` of an item session in this lifecycle state. A session `held` for a simultaneous
 * part (its response processing has run, its outcomes wait for the part to be submitted) that is no
 * longer interacting has its responses fixed and its outcomes pending: `pendingResponseProcessing`.
 *
 * @beta
 */
export function itemSessionStatus(lifecycle: ItemLifecycleState, held = false): ResultSessionStatus {
  switch (lifecycle) {
    case 'initial':
      return 'initial';
    case 'interacting':
    case 'suspended':
      return 'pendingSubmission';
    default:
      return held ? 'pendingResponseProcessing' : 'final';
  }
}

const values = (variable: ResultVariableInput, cardinality: ResultCardinality): ResultValue[] | undefined => {
  const { value } = variable;
  // A delivery keeps a value as strings; a record's fields are not among them.
  if (value === null || value === undefined || cardinality === 'record') return undefined;
  const list = typeof value === 'string' ? [value] : [...value];
  return list.length ? list.map(v => ({ value: v })) : undefined;
};

/** The variable with a built-in's declaration filled in where the delivery kept none. */
const declared = (variable: ResultVariableInput): ResultVariableInput => ({
  ...BUILT_IN[variable.identifier],
  ...(Object.fromEntries(Object.entries(variable).filter(([, v]) => v !== undefined)) as ResultVariableInput)
});

const cardinalityOf = (variable: ResultVariableInput): ResultCardinality =>
  variable.cardinality ??
  (variable.baseType === 'record' ? 'record' : Array.isArray(variable.value) ? 'multiple' : 'single');

const baseTypeOf = (variable: ResultVariableInput): { baseType?: ResultBaseType } =>
  variable.baseType && variable.baseType !== 'record' ? { baseType: variable.baseType } : {};

/**
 * An `outcomeVariable` or `templateVariable` for a declared variable.
 *
 * @beta
 */
export function outcomeVariableResult(input: ResultVariableInput): OutcomeVariableResult {
  const variable = declared(input);
  const cardinality = cardinalityOf(variable);
  const value = values(variable, cardinality);
  return {
    identifier: variable.identifier,
    cardinality,
    ...baseTypeOf(variable),
    ...(variable.externalScored ? { externalScored: variable.externalScored } : {}),
    ...(value ? { value } : {})
  };
}

/**
 * A `responseVariable` for a declared variable: its value is the `candidateResponse`.
 *
 * @beta
 */
export function responseVariableResult(input: ResultVariableInput): ResponseVariableResult {
  const variable = declared(input);
  const cardinality = cardinalityOf(variable);
  const value = values(variable, cardinality);
  return {
    identifier: variable.identifier,
    cardinality,
    ...baseTypeOf(variable),
    candidateResponse: value ? { value } : {}
  };
}

/**
 * The `itemResult` of one item session: its response, template and outcome variables as they are,
 * with the `sessionStatus` that says what they stand for.
 *
 * @beta
 */
export function itemResult(input: ItemResultInput): ItemResult {
  const variables = input.variables.map(declared);
  const ofType = (type: string) => variables.filter(variable => variable.type === type);
  const responseVariables = ofType('response').map(responseVariableResult);
  const templateVariables = ofType('template').map(outcomeVariableResult);
  const outcomeVariables = ofType('outcome').map(outcomeVariableResult);
  return {
    identifier: input.identifier,
    ...(input.sequenceIndex !== undefined ? { sequenceIndex: input.sequenceIndex } : {}),
    datestamp: input.datestamp,
    sessionStatus: input.sessionStatus,
    ...(responseVariables.length ? { responseVariables } : {}),
    ...(templateVariables.length ? { templateVariables } : {}),
    ...(outcomeVariables.length ? { outcomeVariables } : {}),
    ...(input.comment !== undefined ? { candidateComment: input.comment } : {})
  };
}

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const attributes = (pairs: Record<string, string | number | undefined>): string =>
  Object.entries(pairs)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => ` ${name}="${escape(String(value))}"`)
    .join('');

const valueXml = (values: readonly ResultValue[] | undefined, indent: string): string =>
  (values ?? [])
    .map(
      ({ value, fieldIdentifier, baseType }) =>
        `${indent}<value${attributes({ fieldIdentifier, baseType })}>${escape(value)}</value>\n`
    )
    .join('');

const element = (name: string, attrs: string, children: string, indent: string): string =>
  children ? `${indent}<${name}${attrs}>\n${children}${indent}</${name}>\n` : `${indent}<${name}${attrs}/>\n`;

const responseXml = (variable: ResponseVariableResult, indent: string): string =>
  element(
    'responseVariable',
    attributes({ identifier: variable.identifier, cardinality: variable.cardinality, baseType: variable.baseType }),
    element('candidateResponse', '', valueXml(variable.candidateResponse.value, `${indent}    `), `${indent}  `),
    indent
  );

const outcomeXml = (name: string, variable: OutcomeVariableResult, indent: string): string =>
  element(
    name,
    attributes({
      identifier: variable.identifier,
      cardinality: variable.cardinality,
      baseType: variable.baseType,
      'external-scored': variable.externalScored
    }),
    valueXml(variable.value, `${indent}  `),
    indent
  );

/**
 * The result as a QTI 3 Results Reporting XML document.
 *
 * @public
 */
export function assessmentResultXml(result: AssessmentResult): string {
  const { context, testResult } = result;
  const sessions = (context.sessionIdentifiers ?? [])
    .map(
      session =>
        `    <sessionIdentifier${attributes({ sourceID: session.sourceID, identifier: session.identifier })}/>\n`
    )
    .join('');
  let body = element('context', attributes({ sourcedId: context.sourcedId }), sessions, '  ');
  if (testResult) {
    body += element(
      'testResult',
      attributes({ identifier: testResult.identifier, datestamp: testResult.datestamp }),
      (testResult.outcomeVariables ?? []).map(v => outcomeXml('outcomeVariable', v, '    ')).join(''),
      '  '
    );
  }
  for (const item of result.itemResult ?? []) {
    const children =
      (item.responseVariables ?? []).map(v => responseXml(v, '    ')).join('') +
      (item.templateVariables ?? []).map(v => outcomeXml('templateVariable', v, '    ')).join('') +
      (item.outcomeVariables ?? []).map(v => outcomeXml('outcomeVariable', v, '    ')).join('') +
      (item.candidateComment !== undefined
        ? `    <candidateComment>${escape(item.candidateComment)}</candidateComment>\n`
        : '');
    body += element(
      'itemResult',
      attributes({
        identifier: item.identifier,
        sequenceIndex: item.sequenceIndex,
        datestamp: item.datestamp,
        sessionStatus: item.sessionStatus
      }),
      children,
      '  '
    );
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<assessmentResult xmlns="${RESULT_NAMESPACE}">\n${body}</assessmentResult>\n`;
}
