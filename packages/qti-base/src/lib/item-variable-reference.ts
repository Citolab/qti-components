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
 * NULL for an item-ref or instance that is not in the test, a variable the item does not declare,
 * and a plain `Q01.SCORE` on an item selected more than once, with a warning: §7.47 makes that the
 * last submitted instance in a simultaneous part and "undefined" otherwise, and which instances are
 * submitted is not known yet (roadmap 1 T8d).
 *
 * @internal
 */
export function findItemVariable(
  items: readonly ItemContext[],
  identifier: string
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
      console.warn(
        `[qti-variable] "${identifier}" is NULL: item-ref "${itemRef}" is selected more than once; name the instance, as in "${itemRef}.2.${rest}" (QTI 3 §7.47).`
      );
      return null;
    }

    return items.find(item => item.identifier === instanceId)?.variables?.find(v => v.identifier === variable) ?? null;
  }
  return null;
}
