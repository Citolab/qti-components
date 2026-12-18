import type { ItemContext } from '../context/types/item.types';
import type { VariableDeclaration } from './variables';

/** `2.SCORE`: an instance number, then the variable. An identifier cannot start with a digit. */
const INSTANCE = /^([1-9]\d*)\.(.+)$/;

/**
 * The variable a prefixed identifier names in the test context (QTI 3 info model §7.47):
 *
 * - `Q01.SCORE`, the `SCORE` of the item the item-ref `Q01` presents;
 * - `Q01.2.SCORE`, the `SCORE` of its second instantiation, a `with-replacement` clone, which the
 *   test context names by its instance id `Q01#2`.
 *
 * An identifier may contain `.`, so the item-ref is the longest prefix that names one in `items`,
 * and everything after it (and after an instance number) is the variable identifier.
 *
 * A plain `Q01.SCORE` on an item selected more than once is taken "from the last instance submitted
 * if submission is simultaneous, otherwise it is undefined" (§7.47). `lastSubmitted` names, per
 * repeated item-ref in a simultaneous part, the instance submitted last, or null before any is
 * (roadmap 1 T8d3). An item-ref it does not name is in an individual part: NULL, with a warning.
 *
 * NULL also for an item-ref or instance that is not in the test and a variable the item does not
 * declare.
 *
 * @internal
 */
export function findItemVariable(
  items: readonly ItemContext[],
  identifier: string,
  lastSubmitted?: Readonly<Record<string, string | null>>
): VariableDeclaration<string | string[] | null> | null {
  const known = new Set(items.map(item => item.identifier));

  for (let dot = identifier?.lastIndexOf('.') ?? -1; dot > 0; dot = identifier.lastIndexOf('.', dot - 1)) {
    const itemRef = identifier.slice(0, dot);
    if (!known.has(itemRef)) continue;

    const rest = identifier.slice(dot + 1);
    const instance = INSTANCE.exec(rest);
    let instanceId = itemRef;
    let variable = rest;
    if (instance) {
      instanceId = instance[1] === '1' ? itemRef : `${itemRef}#${instance[1]}`;
      variable = instance[2];
    } else if (items.some(item => item.identifier?.startsWith(`${itemRef}#`))) {
      // `#` cannot occur in a QTI identifier, so only an instance id starts like this.
      if (lastSubmitted && Object.hasOwn(lastSubmitted, itemRef)) {
        const last = lastSubmitted[itemRef];
        if (last === null) return null;
        instanceId = last;
        return (
          items.find(item => item.identifier === instanceId)?.variables?.find(v => v.identifier === variable) ?? null
        );
      }
      console.warn(
        `[qti-variable] "${identifier}" is NULL: item-ref "${itemRef}" is selected more than once; name the instance, as in "${itemRef}.2.${rest}" (QTI 3 §7.47).`
      );
      return null;
    }

    return items.find(item => item.identifier === instanceId)?.variables?.find(v => v.identifier === variable) ?? null;
  }
  return null;
}
