import { createContext } from '@lit/context';

import type { ItemContext } from './types/item.types';
import type { VariableDeclaration } from '../lib/variables';

/**
 * The test as its items and expressions see it: the shape the engine keeps. Not host API (a host
 * reads `state`); exported because public declarations name it.
 *
 * @public
 */
export interface TestContext {
  items: (ItemContext & { category?: string })[];
  testOutcomeVariables?: VariableDeclaration<string | string[] | null>[];
}

/** @internal */
export const INITIAL_TEST_CONTEXT: Readonly<TestContext> = { items: [], testOutcomeVariables: [] };

/** @internal */
export const testContext = createContext<Readonly<TestContext>>(Symbol('testContext'));

/**
 * What expressions read of a test (roadmap 1 T8d3): the test context, with each item's response
 * variables as the candidate last submitted them, NULL before the first submission (QTI 3 info
 * model §7.47: "unsubmitted responses are not available during expression evaluation"). Outcome,
 * template and test outcome values are the current ones. `lastSubmitted` names, per item-ref
 * selected more than once in a part with simultaneous submission, the instance submitted last, or
 * null before any is: a plain `Q01.SCORE` reads it.
 *
 * @public
 */
export interface SubmittedTestContext extends TestContext {
  lastSubmitted?: Readonly<Record<string, string | null>>;
}

/** Provided by `qti-test` next to `testContext`; consumed by expressions. @internal */
export const submittedTestContext = createContext<Readonly<SubmittedTestContext>>(Symbol('submittedTestContext'));
