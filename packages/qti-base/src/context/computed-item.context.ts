import { createContext } from '@lit/context';

import type { ComputedItemContext } from './types/computed-item.types';

/**
 * The item's computed context, provided by `qti-item` to our item plugins. Internal, like
 * `computedContext` as a Lit context (plans/host-api-decisions.md → Decided, "The shrink").
 * @internal
 */
export const computedItemContext = createContext<Readonly<ComputedItemContext>>(Symbol('computedItemContext'));
