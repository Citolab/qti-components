import { createContext } from '@lit/context';

/** @public */
export type View = 'author' | 'candidate' | 'proctor' | 'scorer' | 'testConstructor' | 'tutor' | '';

/**
 * What `qti-test.sessionContext` holds.
 *
 * @deprecated With `sessionContext`: read `state.session`, or `computedContext` in a plugin. Removed in 11.
 * @public
 */
export interface SessionContext {
  navPartId?: string | null;
  navSectionId?: string | null;
  navItemRefId?: string | null;
  /** @deprecated Never set by the library. Removed in the next major. */
  navItemLoading?: boolean;
  /** @deprecated Never set by the library. Removed in the next major. */
  navTestLoading?: boolean;
  view?: View;
  /**
   * What test plugins keep, by plugin name: JSON the test stores and restores without reading it.
   * Part of the persisted state (`QtiTestState.session.plugins`); written through the
   * `qc-test-update-plugin-state` request.
   */
  plugins?: Readonly<Record<string, unknown>>;
  /**
   * The seed the test's selection and ordering were done with, and items shuffle with: the
   * host's, or one taken from the test's URL. Part of the persisted state (`QtiTestState.session.seed`).
   */
  seed?: string | null;
}

/** @internal */
export const INITIAL_SESSION_CONTEXT: Readonly<SessionContext> = { view: 'candidate' };

/** @internal */
export const sessionContext = createContext<Readonly<SessionContext>>(Symbol('sessionContext'));
