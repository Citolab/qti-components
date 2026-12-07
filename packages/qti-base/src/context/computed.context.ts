import { createContext } from '@lit/context';

import type { ComputedContext } from './types/computed.types';

/** @public */
export const computedContext = createContext<Readonly<ComputedContext>>(Symbol('computedContext'));
