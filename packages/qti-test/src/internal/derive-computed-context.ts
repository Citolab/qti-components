import { itemRefsInOrder, itemRules, parseItemInstanceId, seedItemLifecycle } from '@qti-components/delivery';

import type {
  ComputedContext,
  ComputedItem,
  ComputedSection,
  ItemContext,
  ResponseVariable
} from '@qti-components/base';
import type { SessionContext, TestContext } from '@qti-components/base';
import type {
  ItemFacts,
  ItemLifecycleState,
  ItemRefModel,
  SectionModel,
  TestModel,
  TestPartModel,
  TimeLimitAnswers,
  TimeLimitState
} from '@qti-components/delivery';
import type { ItemFactsByRef } from './item-facts.context';

/**
 * Whether an item's ended attempt reached the best achievable outcome:
 * 'optimal' (nothing to improve), 'suboptimal' (a better attempt is possible),
 * or 'unscored' (no machine-judgeable optimal value — see `assessOptimality`).
 */
export type ItemOptimality = 'optimal' | 'suboptimal' | 'unscored';

/** Everything `computedContext` is derived from. Nothing here is the previous `computedContext`. */
export interface ComputedContextInputs {
  /** The test's structure and resolved session control, from its XML (`buildTestModel`). */
  readonly model: TestModel;
  /** The facts of every item fetched so far, by item instance (the rendered item-ref identifier). */
  readonly itemFacts?: ItemFactsByRef;
  /** The candidate's responses and outcomes, per item. */
  readonly testContext?: Readonly<TestContext>;
  /** Where the candidate is, the view and the plugin state. */
  readonly sessionContext?: Readonly<SessionContext>;
  /** `config.infoItemCategory`: items with it are not numbered. */
  readonly infoItemCategory?: string;
  /**
   * The host's per-item fields (`itemData`), matched on the item instance: each item gets them
   * under `data`, never at its top level.
   */
  readonly itemData?: readonly { identifier: string; [key: string]: unknown }[];
  /** Whether a test part was handed in (its `submitted` flag, #558); absent means none was. */
  readonly partSubmitted?: (testPartIdentifier: string) => boolean;
  /**
   * The optimality of each item's last ended attempt, by item instance (see `ItemOptimality`).
   * Kept by `test-navigation`, since it is not in the contexts: it is written when an attempt ends,
   * never on a plain change of the answer.
   */
  readonly optimality: ReadonlyMap<string, ItemOptimality>;
  /**
   * The lifecycle state of each item session, by item instance, kept by `test-navigation`
   * (`followItemSession`, `endItemAttempt`). An item it does not list is seeded from its attempts.
   */
  readonly lifecycle?: ReadonlyMap<string, ItemLifecycleState>;
  /** `computedContext.itemElement`, passed through. */
  readonly itemElement?: ComputedContext['itemElement'];
  /**
   * The time limits against the time spent at this update (`timeLimitRules`), kept by
   * `test-navigation`; each level that declares `qti-time-limits` gets its answer as `time`.
   */
  readonly timeLimits?: TimeLimitAnswers;
}

/** `{ time }` when the level has an answer, else nothing, so a level without limits has no key. */
const timeOf = (answer: TimeLimitState | undefined): { time?: TimeLimitState } =>
  answer ? { time: { ...answer } } : {};

/**
 * `computedContext`, derived from its inputs alone: built anew on every call, never from the previous
 * context, and never changing an input. The same inputs give an equal context.
 *
 * The tree of the test (roadmap 1, T2d): test parts, sections nested as the test nests them, each
 * section's item-refs and subsections in document order. In the model a `with-replacement` clone is
 * an item-ref of its own whose identifier is its instance (`item-3#2`); here it keeps that as
 * `instance`, under the identifier of the item-ref it copies.
 *
 * Roadmap 1, T2c. `DeliveryState` is not live at runtime yet, so the candidate's state comes from
 * `testContext` and `sessionContext`; T3 and T8 move it into `DeliveryState`, and add their fields here.
 */
export function deriveComputedContext(inputs: ComputedContextInputs): ComputedContext {
  const { model, sessionContext, itemElement } = inputs;
  const itemIndexes = indexesInDocumentOrder(
    model.testParts.flatMap(part => itemRefsInOrder(part.sections)),
    inputs.infoItemCategory
  );
  const deriveSection = (testPart: TestPartModel, section: SectionModel): ComputedSection => ({
    kind: 'section',
    identifier: section.identifier,
    title: section.title,
    visible: section.visible,
    active: sessionContext?.navSectionId === section.identifier,
    // A section that only holds subsections is completed when theirs are.
    completed: itemRefsInOrder(section.content).every(
      item => variableValue(itemContextFor(inputs, item.identifier), 'completionStatus') === 'completed'
    ),
    ...timeOf(inputs.timeLimits?.sections[section.identifier]),
    content: section.content.map(child =>
      child.kind === 'section'
        ? deriveSection(testPart, child)
        : deriveItem(inputs, testPart, child, itemIndexes.get(child.identifier) ?? null)
    )
  });
  return {
    itemElement,
    identifier: model.identifier,
    title: model.title,
    view: sessionContext?.view,
    plugins: sessionContext?.plugins ?? {},
    ...timeOf(inputs.timeLimits?.test),
    testParts: model.testParts.map(testPart => ({
      active: sessionContext?.navPartId === testPart.identifier,
      ...timeOf(inputs.timeLimits?.testParts[testPart.identifier]),
      identifier: testPart.identifier,
      navigationMode: testPart.navigationMode,
      submissionMode: testPart.submissionMode,
      submitted: inputs.partSubmitted?.(testPart.identifier) ?? false,
      sections: testPart.sections.map(section => deriveSection(testPart, section))
    }))
  };
}

function deriveItem(
  inputs: ComputedContextInputs,
  testPart: TestPartModel,
  item: ItemRefModel,
  index: number | null
): ComputedItem {
  // The model names an item-ref by its instance: a clone's identifier there is `item-3#2`.
  const instance = item.identifier;
  const itemContext = itemContextFor(inputs, instance);
  // Only the fields an item context holds: a host that restores `testContext` with fields of its
  // own sets nothing here. Its fields for an item belong in `itemData`, which lands under `data`.
  const computedItem = {
    kind: 'item' as const,
    instance,
    active: false,
    ...factsFor(inputs.itemFacts, instance),
    identifier: parseItemInstanceId(instance).itemRefIdentifier,
    categories: [...item.categories],
    href: item.href,
    sessionControl: { ...item.sessionControl },
    variables: itemContext?.variables ?? [],
    ...(itemContext?.state === undefined ? {} : { state: itemContext.state }),
    ...(itemContext?.comment === undefined ? {} : { comment: itemContext.comment }),
    ...(itemContext?.readonly === undefined ? {} : { readonly: itemContext.readonly }),
    ...(itemContext?.disabled === undefined ? {} : { disabled: itemContext.disabled })
  } as Omit<ComputedItem, 'index' | 'data'>;

  const rawScore = variableValue(computedItem, 'SCORE');
  const score = rawScore === undefined || rawScore === null ? null : parseFloat(rawScore.toString());
  const rawMaxScore = variableValue(computedItem, 'MAXSCORE');
  const maxScore = rawMaxScore === undefined || rawMaxScore === null ? null : parseFloat(rawMaxScore.toString());
  const completionStatus = variableValue(computedItem, 'completionStatus') as string;
  const response = variableValue(computedItem, 'RESPONSE') || '';
  const numAttempts = Number(variableValue(computedItem, 'numAttempts')) || 0;

  const latched = inputs.optimality.get(instance);
  const session = lifecycleOf(inputs, testPart, item, itemContext, { numAttempts, completionStatus });

  return {
    ...computedItem,
    completionStatus,
    numAttempts,
    score,
    response,
    index,
    active: inputs.sessionContext?.navItemRefId === instance,
    // Published by the item. One that is not on screen has nothing to be invalid.
    valid: itemContext?.valid ?? true,
    isDefaultResponse: isDefaultResponse(itemContext),
    changed: itemContext?.changed ?? false,
    // Kept in the state, so known before the item is fetched again; an item just fetched that is
    // scored from outside has no grade yet.
    graded:
      computedItem.externalScored === null
        ? undefined
        : (itemContext?.graded ?? (computedItem.externalScored ? false : undefined)),
    maxScore,
    // Information only, from the last *ended* attempt (the latch); it decides nothing.
    optimal: latched === 'optimal',
    ...session,
    // The session's: closed, or in review or solution. Never the score (roadmap 1, T3b2b).
    done: session.rules.done,
    ...timeOf(inputs.timeLimits?.items[instance]),
    data: hostData(inputs.itemData, instance)
  } as ComputedItem;
}

/** The item session's lifecycle state and what it may do now (`itemRules`), computed: host data never sets it. */
function lifecycleOf(
  inputs: ComputedContextInputs,
  testPart: TestPartModel,
  item: ItemRefModel,
  itemContext: ItemContext | undefined,
  { numAttempts, completionStatus }: { numAttempts: number; completionStatus: string | undefined }
): Pick<ComputedItem, 'lifecycle' | 'rules'> {
  const session = {
    sessionControl: item.sessionControl,
    adaptive: inputs.itemFacts?.get(item.identifier)?.adaptive ?? false,
    navigationMode: testPart.navigationMode,
    submissionMode: testPart.submissionMode,
    numAttempts,
    completionStatus: completionStatus ?? null
  };
  const lifecycle =
    inputs.lifecycle?.get(item.identifier) ??
    seedItemLifecycle({
      ...session,
      presented: inputs.sessionContext?.navItemRefId === item.identifier,
      passed: false
    });
  const rules = itemRules({
    ...session,
    state: lifecycle,
    // Only resuming reads it, and no answer asks about resuming.
    left: false,
    modalFeedback: false,
    skipped: isSkipped(itemContext),
    valid: itemContext?.valid ?? true
  });
  return { lifecycle, rules };
}

/** The host's fields for an item (`itemData`), without the identifier that matched them; `{}` when none. */
function hostData(itemData: ComputedContextInputs['itemData'], identifier: string): ComputedItem['data'] {
  const entry = itemData?.find(data => data.identifier === identifier);
  if (!entry) return {};
  return Object.fromEntries(Object.entries(entry).filter(([key]) => key !== 'identifier'));
}

function itemContextFor(inputs: ComputedContextInputs, identifier: string): ItemContext | undefined {
  return inputs.testContext?.items?.find(item => item.identifier === identifier);
}

function variableValue(item: { variables?: ItemContext['variables'] } | undefined, identifier: string) {
  return item?.variables?.find(variable => variable.identifier === identifier)?.value;
}

/** An item's facts as `computedContext` carries them; nothing until the item is fetched. */
function factsFor(
  itemFacts: ItemFactsByRef | undefined,
  identifier: string
): Partial<Omit<ItemFacts, 'identifier'>> & { assessmentItemIdentifier?: string } {
  const facts = itemFacts?.get(identifier);
  if (!facts) return {};
  const { identifier: assessmentItemIdentifier, ...rest } = facts;
  return { ...rest, assessmentItemIdentifier };
}

/** Item numbers in document order, skipping info items; null for an info item. */
function indexesInDocumentOrder(items: ItemRefModel[], infoItemCategory: string | undefined) {
  let index = 1;
  return new Map(
    items.map(item => [item.identifier, item.categories.includes(infoItemCategory) ? null : index++] as const)
  );
}

/**
 * No response given (QTI info model §7.19, `allow-skipping`): every response variable holds its
 * default or NULL. An item with no response variables "by definition cannot be skipped"; one not
 * fetched yet has given none.
 */
function isSkipped(itemContext: ItemContext | undefined): boolean {
  if (!itemContext) return true;
  const responses = itemContext.variables?.filter(
    v => v.type === 'response' && v.identifier !== 'numAttempts' && v.identifier !== 'duration'
  );
  return Boolean(responses?.length) && isDefaultResponse(itemContext);
}

/**
 * Every response still holds its default (or the base type's empty value) or is NULL: nothing answered.
 * An emptied container and an empty string are NULL (info model §2.11.3.34).
 */
function isDefaultResponse(itemContext: ItemContext | undefined): boolean {
  const responseVariables =
    itemContext?.variables?.filter(v => v.type === 'response' && v.identifier !== 'numAttempts') || [];
  return responseVariables.every(v => {
    if (v.value === undefined || v.value === null || v.value.length === 0) return true;
    let fallbackValue: string;
    switch (v.baseType) {
      case 'integer':
      case 'float':
      case 'duration':
        fallbackValue = '0';
        break;
      case 'boolean':
        fallbackValue = 'false';
        break;
      default:
        fallbackValue = '';
        break;
    }
    const defaultValue = v.defaultValue ?? fallbackValue;
    if (Array.isArray(v.value)) {
      const dv = Array.isArray(defaultValue) ? defaultValue : [defaultValue];
      return v.value.length === dv.length && v.value.every((val, i) => val === dv[i]);
    }
    return v.value === defaultValue;
  });
}

/**
 * Decide whether an item's submission is as good as it can get — i.e. the
 * candidate reached the *optimal* outcome, so there's no reason to make them
 * try again. 'optimal' means best achievable, 'suboptimal' means a better
 * attempt is still possible, 'unscored' means there's nothing to judge against.
 * ("optimal" is the spec's own word — a qti-correct-response is defined as
 * "the (or an) optimal value".)
 *
 * Two signals, in order of authority:
 *  1. The scored outcome: optimal ⟺ SCORE has reached its maximum (MAXSCORE).
 *     This correctly handles partial-credit / qti-mapping items, where an exact
 *     response match would under- or over-judge.
 *  2. The declared qti-correct-response, for items that aren't scored (no
 *     SCORE/MAXSCORE) — an exact match is the best available proxy. Bookkeeping
 *     variables like numAttempts can be typed 'response' but never declare a
 *     correctResponse, so we filter on a declared correctResponse.
 *
 * Items with neither a comparable score nor a correctResponse (essays, info
 * items, etc.) are 'unscored' — there's no optimal value to require, so one
 * attempt is enough.
 */
export function assessOptimality(item: ItemContext): ItemOptimality {
  const variables = item.variables ?? [];

  const score = numericVariable(variables, 'SCORE');
  const maxScore = numericVariable(variables, 'MAXSCORE');
  if (score !== null && maxScore !== null) {
    return score >= maxScore ? 'optimal' : 'suboptimal';
  }

  const responseVars = variables.filter(
    (v): v is ResponseVariable =>
      v.type === 'response' &&
      (v as ResponseVariable).correctResponse !== undefined &&
      (v as ResponseVariable).correctResponse !== null
  );
  if (responseVars.length === 0) return 'unscored';
  const allMatch = responseVars.every(v => {
    const expected = v.correctResponse;
    const actual = v.value;
    if (actual === undefined || actual === null) return false;
    if (Array.isArray(expected) && Array.isArray(actual)) {
      return expected.length === actual.length && expected.every(e => actual.includes(e));
    }
    if (Array.isArray(expected) || Array.isArray(actual)) return false;
    return expected === actual;
  });
  return allMatch ? 'optimal' : 'suboptimal';
}

/** Read a single numeric outcome value, or null when absent / non-numeric. */
function numericVariable(variables: ItemContext['variables'], identifier: string): number | null {
  const raw = variables?.find(v => v.identifier === identifier)?.value;
  if (raw === undefined || raw === null || Array.isArray(raw)) return null;
  const parsed = parseFloat(raw.toString());
  return Number.isNaN(parsed) ? null : parsed;
}
