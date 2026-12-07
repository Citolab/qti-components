import { createContext } from '@lit/context';

import type { ComputedItemContext } from './types/computed-item.types';

/** @public */
export const computedItemContext = createContext<Readonly<ComputedItemContext>>(Symbol('computedItemContext'));
