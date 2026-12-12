import { parseItemInstanceId } from '../state/delivery-state.js';

import type {
  BranchRuleModel,
  ItemRefModel,
  SectionContent,
  SectionModel,
  TestModel,
  TestPartModel
} from '../model/test-model.js';
import type { ItemInstanceId } from '../state/delivery-state.js';

/**
 * Sequencing between items (QTI 3 implementation guide §4.5.3, info model §2.8.3): which item a
 * test presents next, from the test model and the order of item instances, never the live DOM.
 *
 * The rules' expressions are QTI expressions, which this package does not evaluate (roadmap 3), so
 * the caller answers each one through `evaluate`. The structure is decided here: which rules count
 * (on items and sections only in a linear part, on test parts always), in what order, and where a
 * target lands.
 */

/** @beta */
export type SequencingLevel = 'testPart' | 'section' | 'itemRef';

/**
 * One `qti-pre-condition` or `qti-branch-rule`, by its owner and its place among the owner's rules.
 *
 * @beta
 */
export interface SequencingRule {
  level: SequencingLevel;
  /** The identifier of the test part, section or item-ref (instance id) that holds the rule. */
  owner: string;
  kind: 'preCondition' | 'branchRule';
  /** Its index among the owner's rules of this kind, in document order. */
  index: number;
}

/**
 * Answers whether a rule's expression is true now.
 *
 * @beta
 */
export type EvaluateRule = (rule: SequencingRule) => boolean;

/**
 * A stable text key for a rule, `level:owner:kind:index`, as the test vectors write it.
 *
 * @beta
 */
export const ruleKey = ({ level, owner, kind, index }: SequencingRule): string => `${level}:${owner}:${kind}:${index}`;

/** @beta */
export const EXIT_SECTION = 'EXIT_SECTION';
/** @beta */
export const EXIT_TESTPART = 'EXIT_TESTPART';
/** @beta */
export const EXIT_TEST = 'EXIT_TEST';
const RESERVED_TARGETS = new Set([EXIT_SECTION, EXIT_TESTPART, EXIT_TEST]);

/** @beta */
export interface NextItem {
  /** The item instance to present, or null when the test has no item left. */
  id: ItemInstanceId | null;
  /** The item instances passed over on the way, in order: not presented. */
  skipped: ItemInstanceId[];
  /** Branch targets ignored because selection or ordering left them nowhere ahead (§4.5.3: "not defined"). */
  warnings: string[];
}

/** Array.prototype.findLastIndex, which this package's ES2022 target lacks. */
function lastIndex<T>(items: T[], matches: (item: T) => boolean): number {
  for (let i = items.length - 1; i >= 0; i--) if (matches(items[i])) return i;
  return -1;
}

/** One item instance in the order of the test, with the part and the sections around it. */
interface Step {
  part: TestPartModel;
  /** Outermost first. */
  sections: SectionModel[];
  itemRef: ItemRefModel;
}

function stepsOf(model: TestModel): Step[] {
  const steps: Step[] = [];
  const walk = (part: TestPartModel, content: SectionContent[], sections: SectionModel[]) => {
    for (const child of content) {
      if (child.kind === 'itemRef') steps.push({ part, sections, itemRef: child });
      else walk(part, child.content, [...sections, child]);
    }
  };
  for (const part of model.testParts) walk(part, part.sections, []);
  return steps;
}

/**
 * The item to present after `current`: branch rules first (the item's, then those of each section
 * it ends from the inside out, then the test part's when it ends the part), the first one that is
 * true wins; then pre-conditions on the target and on, skipping forward until all pass (impl. guide
 * §4.5.3 steps 2 and 3).
 *
 * @param model the test model, built from the test as rendered: after selection and ordering
 * @param current the item instance that was just presented
 *
 * @beta
 */
export function nextItem(model: TestModel, current: ItemInstanceId, evaluate: EvaluateRule): NextItem {
  const steps = stepsOf(model);
  const index = steps.findIndex(step => step.itemRef.identifier === current);
  if (index < 0) throw new RangeError(`Item "${current}" is not in the test.`);

  const from = steps[index];
  const warnings: string[] = [];
  let start = index + 1;
  const fired = firingBranchRule(steps, index, evaluate);
  if (fired) {
    const target = branchTarget(steps, index, fired);
    if (target === undefined) {
      warnings.push(
        `qti-branch-rule target "${fired.rule.target}" of "${fired.owner}" is nowhere ahead in the test; ignored.`
      );
    } else start = target;
  }
  const skipped = steps.slice(index + 1, start).map(step => step.itemRef.identifier);
  return { ...presentable(steps, start, from, evaluate, skipped), warnings };
}

/**
 * The first item to present: the first one whose test part, sections and own pre-conditions pass.
 *
 * @beta
 */
export function firstItem(model: TestModel, evaluate: EvaluateRule): NextItem {
  return { ...presentable(stepsOf(model), 0, undefined, evaluate, []), warnings: [] };
}

interface FiredRule {
  level: SequencingLevel;
  owner: string;
  rule: BranchRuleModel;
  section?: SectionModel;
}

function firingBranchRule(steps: Step[], index: number, evaluate: EvaluateRule): FiredRule | null {
  const from = steps[index];
  const next = steps[index + 1];
  const owners: Omit<FiredRule, 'rule'>[] = [];
  const rulesOf = new Map<Omit<FiredRule, 'rule'>, BranchRuleModel[]>();
  const add = (owner: Omit<FiredRule, 'rule'>, rules: BranchRuleModel[]) => {
    owners.push(owner);
    rulesOf.set(owner, rules);
  };

  if (from.part.navigationMode === 'linear') {
    add({ level: 'itemRef', owner: from.itemRef.identifier }, from.itemRef.branchRules);
    for (const section of [...from.sections].reverse()) {
      if (next?.sections.includes(section)) break; // not its last item, nor of any section around it
      add({ level: 'section', owner: section.identifier, section }, section.branchRules);
    }
  }
  if (!next || next.part !== from.part) add({ level: 'testPart', owner: from.part.identifier }, from.part.branchRules);

  for (const owner of owners) {
    const rules = rulesOf.get(owner)!;
    for (let i = 0; i < rules.length; i++) {
      if (evaluate({ level: owner.level, owner: owner.owner, kind: 'branchRule', index: i })) {
        return { ...owner, rule: rules[i] };
      }
    }
  }
  return null;
}

/** The index of the first step to consider after a branch, `steps.length` for the end, undefined when nowhere ahead. */
function branchTarget(steps: Step[], index: number, fired: FiredRule): number | undefined {
  const from = steps[index];
  const after = (inside: (step: Step) => boolean) => lastIndex(steps, inside) + 1;
  const ahead = (matches: (step: Step) => boolean) => {
    const found = steps.findIndex((step, i) => i > index && matches(step));
    return found < 0 ? undefined : found;
  };
  const target = fired.rule.target;

  switch (target) {
    case EXIT_TEST:
      return steps.length;
    case EXIT_TESTPART:
      return after(step => step.part === from.part);
    case EXIT_SECTION: {
      const section = fired.level === 'section' ? fired.section : from.sections.at(-1);
      return section ? after(step => step.sections.includes(section)) : undefined;
    }
  }
  if (fired.level === 'testPart') {
    return ahead(step => step.part !== from.part && step.part.identifier === target);
  }
  return ahead(step => step.part === from.part && targetableIn(step, from).includes(target));
}

/**
 * What a rule of `from`'s item or sections may target in `step`: the sections it has not entered,
 * down to a section merged from a section-ref, which is a leaf (info model §7.5), and the item.
 */
function targetableIn(step: Step, from: Step): string[] {
  const ids: string[] = [];
  for (const section of step.sections) {
    if (from.sections.includes(section)) continue;
    ids.push(section.identifier);
    if (section.fromSectionRef) return ids;
  }
  const { identifier } = step.itemRef;
  return [...ids, identifier, parseItemInstanceId(identifier).itemRefIdentifier];
}

/** From `start` on, the first step whose entered levels' pre-conditions all pass. */
function presentable(
  steps: Step[],
  start: number,
  from: Step | undefined,
  evaluate: EvaluateRule,
  skipped: ItemInstanceId[]
): Omit<NextItem, 'warnings'> {
  const passed = new Map<object, boolean>();
  const passes = (level: SequencingLevel, owner: TestPartModel | SectionModel | ItemRefModel) => {
    if (!passed.has(owner)) {
      let all = true;
      for (let i = 0; all && i < owner.preConditions; i++) {
        all = evaluate({ level, owner: owner.identifier, kind: 'preCondition', index: i });
      }
      passed.set(owner, all);
    }
    return passed.get(owner)!;
  };
  const skipTo = (from: number, to: number) => {
    skipped.push(...steps.slice(from, to).map(step => step.itemRef.identifier));
    return to;
  };

  let i = start;
  while (i < steps.length) {
    const step = steps[i];
    if ((!from || step.part !== from.part) && !passes('testPart', step.part)) {
      i = skipTo(i, lastIndex(steps, (s: Step) => s.part === step.part) + 1);
      continue;
    }
    if (step.part.navigationMode === 'linear') {
      const failed = step.sections.find(section => !from?.sections.includes(section) && !passes('section', section));
      if (failed) {
        i = skipTo(i, lastIndex(steps, (s: Step) => s.sections.includes(failed)) + 1);
        continue;
      }
      if (!passes('itemRef', step.itemRef)) {
        i = skipTo(i, i + 1);
        continue;
      }
    }
    return { id: step.itemRef.identifier, skipped };
  }
  return { id: null, skipped };
}

/**
 * A branch target QTI forbids (info model §2.8.3.2, §7.5).
 *
 * @beta
 */
export interface SequencingError {
  level: SequencingLevel;
  owner: string;
  target: string;
  reason: 'backward' | 'other-part' | 'not-a-part' | 'not-found' | 'inside-section-ref';
}

interface Node {
  level: 'section' | 'itemRef';
  model: SectionModel | ItemRefModel;
  /** Pre-order position in its test part, and that of its last descendant. */
  start: number;
  end: number;
  ancestors: SectionModel[];
}

/**
 * The branch rules whose target QTI forbids, in the test as authored (before selection and
 * ordering): an item or section target must be ahead in the same test part and not inside a
 * section merged from a section-ref that the rule is outside of; a test part's target must be a
 * later test part. Reserved targets are always allowed.
 *
 * @beta
 */
export function sequencingErrors(model: TestModel): SequencingError[] {
  const errors: SequencingError[] = [];
  const nodesByPart = model.testParts.map(part => nodesOf(part.sections));
  const anywhere = (target: string) =>
    model.testParts.some(part => part.identifier === target) ||
    nodesByPart.some(nodes => nodes.some(node => matches(node, target)));

  model.testParts.forEach((part, partIndex) => {
    for (const { target } of part.branchRules) {
      if (RESERVED_TARGETS.has(target)) continue;
      const targetIndex = model.testParts.findIndex(p => p.identifier === target);
      if (targetIndex > partIndex) continue;
      const reason = targetIndex >= 0 ? 'backward' : anywhere(target) ? 'not-a-part' : 'not-found';
      errors.push({ level: 'testPart', owner: part.identifier, target, reason });
    }

    const nodes = nodesByPart[partIndex];
    for (const node of nodes) {
      for (const { target } of node.model.branchRules) {
        if (RESERVED_TARGETS.has(target)) continue;
        const error = (reason: SequencingError['reason']) =>
          errors.push({ level: node.level, owner: node.model.identifier, target, reason });
        const found = nodes.find(other => matches(other, target));
        if (!found) error(anywhere(target) ? 'other-part' : 'not-found');
        else if (found.start <= node.end) error('backward');
        else if (
          found.ancestors.some(
            section => section.fromSectionRef && section !== node.model && !node.ancestors.includes(section)
          )
        ) {
          error('inside-section-ref');
        }
      }
    }
  });
  return errors;
}

const matches = (node: Node, target: string) =>
  node.model.identifier === target ||
  (node.level === 'itemRef' && parseItemInstanceId(node.model.identifier).itemRefIdentifier === target);

function nodesOf(content: SectionContent[]): Node[] {
  const nodes: Node[] = [];
  const walk = (children: SectionContent[], ancestors: SectionModel[]) => {
    for (const child of children) {
      const node: Node = { level: child.kind, model: child, start: nodes.length, end: nodes.length, ancestors };
      nodes.push(node);
      if (child.kind === 'section') walk(child.content, [...ancestors, child]);
      node.end = nodes.length - 1;
    }
  };
  walk(content, []);
  return nodes;
}
