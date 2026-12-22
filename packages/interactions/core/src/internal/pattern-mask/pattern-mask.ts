/**
 * Whether `value` matches the whole of a QTI `pattern-mask`. XML Schema regex is implicitly anchored
 * at both ends (Appendix F), so `^` and `$` are literals and the mask is wrapped, not stripped. A mask
 * JavaScript cannot compile matches nothing: the item is invalid, and the candidate cannot answer it.
 * It is matched in code, not through an input's `pattern` attribute, which the browser compiles with
 * the `v` flag and which rejects valid XML Schema regex (Q-55 in `plans/qti-decisions.md`).
 */
export function matchesPatternMask(mask: string, value: string): boolean {
  try {
    return new RegExp(`^(?:${mask})$`).test(value);
  } catch {
    return false;
  }
}
