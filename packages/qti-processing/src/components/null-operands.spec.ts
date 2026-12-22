import '@citolab/qti-components';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { isNullValue } from '../is-null-value';

import type { QtiExpression } from '@qti-components/base';
import type { QtiAssessmentItem, QtiTemplateConstraint } from '@qti-components/elements';

/**
 * NULL in the operators (QTI 3 info model §2.11.3): an operator with a NULL operand gives NULL unless
 * the text says otherwise, and an empty container and an empty string are always NULL (§2.2.2,
 * §2.11.3.34).
 */

const NULL = '<qti-null></qti-null>';
const TRUE = '<qti-base-value base-type="boolean">true</qti-base-value>';
const FALSE = '<qti-base-value base-type="boolean">false</qti-base-value>';
const EMPTY = '<qti-base-value base-type="string"></qti-base-value>';
const value = (baseType: string, text: string) => `<qti-base-value base-type="${baseType}">${text}</qti-base-value>`;
const multiple = (...values: string[]) =>
  `<qti-multiple>${values.map(v => value('identifier', v)).join('')}</qti-multiple>`;

let host: HTMLElement | undefined;

const mount = (markup: string) => {
  host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  return host;
};

const evaluate = (markup: string) => (mount(markup).firstElementChild as QtiExpression<unknown>).calculate();

/** An item with one response and one expression; `respond` sets the response and evaluates. */
const mountItem = (declaration: string, expression: string, correct: string[] = []) => {
  const correctResponse = correct.length
    ? `<qti-correct-response>${correct.map(v => `<qti-value>${v}</qti-value>`).join('')}</qti-correct-response>`
    : '';
  const container = mount(`
    <qti-assessment-item identifier="item" title="item">
      <qti-response-declaration identifier="RESPONSE" ${declaration}>${correctResponse}</qti-response-declaration>
      <div id="expression">${expression}</div>
    </qti-assessment-item>`);
  const item = container.querySelector('qti-assessment-item') as QtiAssessmentItem;
  const root = container.querySelector('#expression')!.firstElementChild as QtiExpression<unknown>;
  return {
    unanswered: () => root.calculate(),
    respond: (response: string | string[]) => {
      item.updateResponseVariable('RESPONSE', response);
      return root.calculate();
    }
  };
};

const RESPONSE = '<qti-variable identifier="RESPONSE"></qti-variable>';
const MATCH_CORRECT = `<qti-match>${RESPONSE}<qti-correct identifier="RESPONSE"></qti-correct></qti-match>`;

afterEach(() => {
  host?.remove();
  vi.restoreAllMocks();
});

describe('qti-match (§2.11.3.28)', () => {
  it('is NULL when the response is NULL', () => {
    const { unanswered, respond } = mountItem('cardinality="single" base-type="identifier"', MATCH_CORRECT, ['A']);
    expect(unanswered()).toBeNull();
    expect(respond('A')).toBe(true);
    expect(respond('B')).toBe(false);
  });

  it('is NULL for an emptied field, without trying to read a number in it', () => {
    const error = vi.spyOn(console, 'error');
    const { respond } = mountItem('cardinality="single" base-type="integer"', MATCH_CORRECT, ['6']);
    expect(respond('')).toBeNull();
    expect(error).not.toHaveBeenCalled();
  });

  it('is NULL when there is no correct response', () => {
    expect(mountItem('cardinality="single" base-type="string"', MATCH_CORRECT).respond('A')).toBeNull();
    expect(mountItem('cardinality="multiple" base-type="identifier"', MATCH_CORRECT).respond(['A'])).toBeNull();
  });

  it('is NULL for an empty container', () => {
    const { respond } = mountItem('cardinality="multiple" base-type="identifier"', MATCH_CORRECT, ['A']);
    expect(respond([])).toBeNull();
  });

  it('is NULL when a variable is not declared', () => {
    const unknown = '<qti-variable identifier="UNKNOWN"></qti-variable>';
    expect(
      mountItem(
        'cardinality="single" base-type="string"',
        `<qti-match>${unknown}${value('string', 'A')}</qti-match>`
      ).unanswered()
    ).toBeNull();
  });

  it('counts how often a value occurs in a multiple container', () => {
    const match = (a: string, b: string) => evaluate(`<qti-match>${a}${b}</qti-match>`);
    expect(match(multiple('A', 'A', 'B'), multiple('A', 'B', 'B'))).toBe(false);
    expect(match(multiple('A', 'B', 'B'), multiple('A', 'A', 'B'))).toBe(false);
    expect(match(multiple('B', 'A', 'B'), multiple('A', 'B', 'B'))).toBe(true);
  });
});

describe('qti-not (§2.11.3.35)', () => {
  it.each([
    ['true', TRUE, false],
    ['false', FALSE, true],
    ['NULL', NULL, null]
  ])('not %s', (_, operand, expected) => {
    expect(evaluate(`<qti-not>${operand}</qti-not>`)).toBe(expected);
  });

  it('is NULL around the match of an unanswered question', () => {
    const { unanswered, respond } = mountItem(
      'cardinality="single" base-type="identifier"',
      `<qti-not>${MATCH_CORRECT}</qti-not>`,
      ['A']
    );
    expect(unanswered()).toBeNull();
    expect(respond('B')).toBe(true);
  });
});

describe('qti-and (§2.11.3.10)', () => {
  it.each([
    ['true, true', [TRUE, TRUE], true],
    ['true, false', [TRUE, FALSE], false],
    ['true, NULL', [TRUE, NULL], null],
    ['NULL, false', [NULL, FALSE], false],
    ['NULL, NULL', [NULL, NULL], null]
  ])('%s', (_, operands, expected) => {
    expect(evaluate(`<qti-and>${operands.join('')}</qti-and>`)).toBe(expected);
  });

  it('gives its result to the operator around it', () => {
    expect(evaluate(`<qti-is-null><qti-and>${TRUE}${TRUE}</qti-and></qti-is-null>`)).toBe(false);
    expect(evaluate(`<qti-is-null><qti-and>${TRUE}${NULL}</qti-and></qti-is-null>`)).toBe(true);
    expect(evaluate(`<qti-match><qti-and>${TRUE}${TRUE}</qti-and>${TRUE}</qti-match>`)).toBe(true);
  });
});

describe('qti-or (§2.11.3.15)', () => {
  it.each([
    ['false, true', [FALSE, TRUE], true],
    ['false, false', [FALSE, FALSE], false],
    ['false, NULL', [FALSE, NULL], null],
    ['NULL, true', [NULL, TRUE], true],
    ['NULL, NULL', [NULL, NULL], null]
  ])('%s', (_, operands, expected) => {
    expect(evaluate(`<qti-or>${operands.join('')}</qti-or>`)).toBe(expected);
  });
});

describe('qti-any-n (§2.11.3.1)', () => {
  // The first three are the examples in the text.
  it.each([
    ['3 to 4 of true, true, false, NULL', 3, 4, [TRUE, TRUE, FALSE, NULL], null],
    ['3 to 4 of true, false, false, NULL', 3, 4, [TRUE, FALSE, FALSE, NULL], false],
    ['3 to 4 of true, true, true, NULL', 3, 4, [TRUE, TRUE, TRUE, NULL], true],
    ['1 to 1 of true, true, NULL', 1, 1, [TRUE, TRUE, NULL], false],
    ['1 to 1 of true, NULL', 1, 1, [TRUE, NULL], null]
  ])('%s', (_, min, max, operands, expected) => {
    expect(evaluate(`<qti-any-n min="${min}" max="${max}">${operands.join('')}</qti-any-n>`)).toBe(expected);
  });
});

describe('qti-is-null (§2.11.3.34)', () => {
  it('takes an empty record as NULL, a container too', () => {
    expect(isNullValue({})).toBe(true);
    expect(isNullValue({ field: null })).toBe(false);
  });

  it('is true for an empty container and an empty string', () => {
    const container = mountItem(
      'cardinality="multiple" base-type="identifier"',
      `<qti-is-null>${RESPONSE}</qti-is-null>`
    );
    expect(container.respond([])).toBe(true);
    expect(container.respond(['A'])).toBe(false);
    host!.remove();
    const text = mountItem('cardinality="single" base-type="string"', `<qti-is-null>${RESPONSE}</qti-is-null>`);
    expect(text.respond('')).toBe(true);
    expect(text.respond('0')).toBe(false);
  });
});

describe('qti-template-constraint (§5.150: NULL is false)', () => {
  it.each([
    ['not NULL', NULL, false],
    ['not false', FALSE, true]
  ])('%s', (_, operand, expected) => {
    const constraint = mount(
      `<qti-template-constraint><qti-not>${operand}</qti-not></qti-template-constraint>`
    ).querySelector('qti-template-constraint') as QtiTemplateConstraint;
    expect(constraint.calculate()).toBe(expected);
  });
});

describe('the other operators share that definition of NULL', () => {
  const one = value('integer', '1');
  it.each([
    [
      'qti-string-match, NULL',
      `<qti-string-match case-sensitive="false">${NULL}${value('string', 'a')}</qti-string-match>`
    ],
    ['qti-string-match, empty', `<qti-string-match case-sensitive="true">${EMPTY}${EMPTY}</qti-string-match>`],
    ['qti-pattern-match, empty', `<qti-pattern-match pattern=".*">${EMPTY}</qti-pattern-match>`],
    ['qti-substring, empty', `<qti-substring case-sensitive="true">${EMPTY}${value('string', 'abc')}</qti-substring>`],
    ['qti-equal, empty', `<qti-equal tolerance-mode="exact">${value('integer', '')}${one}</qti-equal>`],
    [
      'qti-equal-rounded, NULL',
      `<qti-equal-rounded rounding-mode="decimalPlaces" figures="1">${NULL}${one}</qti-equal-rounded>`
    ],
    [
      'qti-equal-rounded, NULL second',
      `<qti-equal-rounded rounding-mode="decimalPlaces" figures="1">${one}${NULL}</qti-equal-rounded>`
    ],
    ['qti-sum, empty', `<qti-sum>${one}${value('integer', '')}</qti-sum>`],
    ['qti-member, NULL', `<qti-member>${NULL}${multiple('A')}</qti-member>`],
    ['qti-member, empty', `<qti-member>${EMPTY}${multiple('A')}</qti-member>`],
    ['qti-delete, NULL value', `<qti-delete>${NULL}${multiple('A')}</qti-delete>`],
    ['qti-delete, NULL container', `<qti-delete>${value('identifier', 'A')}${multiple()}</qti-delete>`]
  ])('%s gives NULL', (_, markup) => {
    const error = vi.spyOn(console, 'error');
    expect(evaluate(markup)).toBeNull();
    expect(error).not.toHaveBeenCalled();
  });

  it.each(['qti-contains', 'qti-member'])('%s with an empty container gives NULL', operator => {
    const first = operator === 'qti-member' ? value('identifier', 'A') : multiple('A');
    const { respond } = mountItem(
      'cardinality="multiple" base-type="identifier"',
      `<${operator}>${first}${RESPONSE}</${operator}>`
    );
    expect(respond([])).toBeNull();
    expect(respond(['A'])).toBe(true);
  });
});

describe('a condition takes NULL as false (§5.117)', () => {
  const process = (rules: string, response?: string) => {
    const container = mount(`
      <qti-assessment-item identifier="item" title="item">
        <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="integer">
          <qti-correct-response><qti-value>6</qti-value></qti-correct-response>
        </qti-response-declaration>
        <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"></qti-outcome-declaration>
        ${rules}
      </qti-assessment-item>`);
    const item = container.querySelector('qti-assessment-item') as QtiAssessmentItem;
    return async () => {
      await item.updateComplete;
      if (response !== undefined) item.updateResponseVariable('RESPONSE', response);
      item.processResponse();
      return item.variables.find(v => v.identifier === 'SCORE')?.value;
    };
  };
  const template =
    '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"></qti-response-processing>';
  const notMatch = `
    <qti-response-processing>
      <qti-response-condition>
        <qti-response-if>
          <qti-not>${MATCH_CORRECT}</qti-not>
          <qti-set-outcome-value identifier="SCORE">${value('float', '-1')}</qti-set-outcome-value>
        </qti-response-if>
      </qti-response-condition>
    </qti-response-processing>`;

  it.each([
    ['unanswered', undefined, '0'],
    ['emptied', '', '0'],
    ['right', '6', '1']
  ])('match_correct, %s', async (_, response, expected) => {
    const error = vi.spyOn(console, 'error');
    expect(await process(template, response)()).toBe(expected);
    expect(error).not.toHaveBeenCalled();
  });

  it.each([
    ['unanswered', undefined, '0'],
    ['wrong', '5', '-1']
  ])('not match, %s', async (_, response, expected) => {
    expect(await process(notMatch, response)()).toBe(expected);
  });
});
