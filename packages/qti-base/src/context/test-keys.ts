/**
 * The keys of the test's own state on `qti-test`, for the test's mixins only. Not host API and not
 * plugin API: a host reads `state`, a plugin `computedContext`. A plain `Symbol`, so code outside
 * our packages cannot make the key.
 */
export const TEST_CONTEXT: unique symbol = Symbol('qc.testContext');
/** See {@link TEST_CONTEXT}. Where the candidate is, the plugin state, the seed and the view. */
export const SESSION_CONTEXT: unique symbol = Symbol('qc.sessionContext');
