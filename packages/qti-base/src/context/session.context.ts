import { createContext } from '@lit/context';

/** @public */
export type View = 'author' | 'candidate' | 'proctor' | 'scorer' | 'testConstructor' | 'tutor' | '';

/**
 * Where the candidate is in a test, the plugin state and the seed: the shape the engine keeps.
 * Not host API (a host reads `state.session`); exported because public declarations name it.
 *
 * @public
 */
export interface SessionContext {
  navPartId?: string | null;
  navSectionId?: string | null;
  navItemRefId?: string | null;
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
