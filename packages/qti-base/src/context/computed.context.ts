import { createContext } from '@lit/context';

import type { ComputedContext } from './types/computed.types';

/** @internal */
export const computedContext = createContext<Readonly<ComputedContext>>(Symbol('computedContext'));
