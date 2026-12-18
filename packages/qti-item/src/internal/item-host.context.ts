import { createContext } from '@lit/context';

/**
 * What `item-container` needs from the `qti-item` around it: what to load, and the seed to shuffle
 * with. Provided by `qti-item` about itself, and re-sent whenever `src` or `xml` changes. Context
 * rather than `closest('qti-item')`, so a container a host renders inside its own component still
 * finds its item. Internal: not exported, not API.
 */
export interface ItemHost extends HTMLElement {
  /** The item's URL. */
  src: string | null;
  /** The item XML itself; wins over `src` when both are set. */
  xml: string | null;
  /** The seed of an assigned `state`, which wins over the host's `qtiContext` seed. */
  readonly stateSeed: string | undefined;
}

export const itemHostContext = createContext<ItemHost>(Symbol('qti-item-host'));
