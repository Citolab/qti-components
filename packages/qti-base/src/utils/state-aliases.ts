/**
 * Sets and reads the custom states (CONTRACT.md §3 in qti-theme) on an element's internals. Each
 * state has one name; the 9.x names it replaced are no longer set.
 */

type StateSet = Pick<Set<string>, 'add' | 'delete' | 'has'>;

/**
 * Set or clear a state. `states` may be undefined on an element without internals; then nothing
 * happens.
 *
 * @internal
 */
export function setState(states: StateSet | undefined | null, name: string, on: boolean): void {
  if (!states) return;
  if (on) states.add(name);
  else states.delete(name);
}

/**
 * Whether a state is set.
 *
 * @internal
 */
export function hasState(states: StateSet | undefined | null, name: string): boolean {
  return states?.has(name) ?? false;
}
