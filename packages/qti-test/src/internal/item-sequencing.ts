import { buildTestModel, firstItem, nextItem } from '@qti-components/delivery';

import { evaluateBooleanChild } from './evaluate-condition';

import type { EvaluateRule, NextItem, SequencingRule, XmlElement } from '@qti-components/delivery';

/** The item-ref identifier, also before the element is upgraded. */
export const idOf = (ref: Element): string =>
  (ref as Element & { identifier?: string }).identifier || ref.getAttribute('identifier') || '';

const OWNER_TAG: Record<SequencingRule['level'], string> = {
  testPart: 'qti-test-part',
  section: 'qti-assessment-section',
  itemRef: 'qti-assessment-item-ref'
};
const RULE_TAG: Record<SequencingRule['kind'], string> = {
  preCondition: 'qti-pre-condition',
  branchRule: 'qti-branch-rule'
};

/**
 * Answers the rules `@qti-components/delivery` asks about with their elements in the rendered test:
 * a QTI expression is evaluated by its element (roadmap 3 moves that out of the DOM). A rule that is
 * not there, or has no expression, does not hold up the test: a pre-condition passes, a branch rule
 * does not branch.
 */
export function domRuleEvaluator(test: Element, ignored?: (itemRef: Element) => boolean): EvaluateRule {
  return rule => {
    const owner = Array.from(test.querySelectorAll(OWNER_TAG[rule.level])).find(
      element => element.getAttribute('identifier') === rule.owner
    );
    // An item-ref whose rules do not count (in an adaptive section the CAT engine sequences): its
    // pre-conditions pass and its branch rules do not branch.
    if (owner && rule.level === 'itemRef' && ignored?.(owner)) return rule.kind === 'preCondition';
    const element = Array.from(owner?.children ?? []).filter(child => child.localName === RULE_TAG[rule.kind])[
      rule.index
    ] as (Element & { evaluate?: () => boolean }) | undefined;
    const fallback = rule.kind === 'preCondition';
    if (!element) return fallback;
    return typeof element.evaluate === 'function' ? element.evaluate() : evaluateBooleanChild(element, fallback);
  };
}

/** Logs the branch targets the walk ignored, and leaves the item and the skipped ones. */
const withoutWarnings = ({ id, skipped, warnings }: NextItem): Pick<NextItem, 'id' | 'skipped'> => {
  for (const warning of warnings) console.warn(`[qti-test] ${warning}`);
  return { id, skipped };
};

/**
 * The item to present after `current` in the rendered test: branch rules, then pre-conditions, as
 * implementation guide §4.5.3 orders them (roadmap 1, T8). The order and the rules come from the
 * test model (`@qti-components/delivery`), not from walking the DOM; only the expressions are
 * evaluated by their elements. The rules of an item-ref `ignored` names do not count.
 */
export function resolveNextItem(
  test: Element,
  current: string,
  ignored?: (itemRef: Element) => boolean
): Pick<NextItem, 'id' | 'skipped'> {
  return withoutWarnings(
    nextItem(buildTestModel(test as unknown as XmlElement), current, domRuleEvaluator(test, ignored))
  );
}

/** The first item to present: the first whose test part, sections and own pre-conditions pass. */
export function resolveFirstItem(
  test: Element,
  ignored?: (itemRef: Element) => boolean
): Pick<NextItem, 'id' | 'skipped'> {
  return withoutWarnings(firstItem(buildTestModel(test as unknown as XmlElement), domRuleEvaluator(test, ignored)));
}
