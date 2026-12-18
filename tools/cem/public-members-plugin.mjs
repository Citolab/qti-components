/**
 * The custom-elements manifest lists only the public members (plans/host-api.md → How this is
 * enforced, "Autocomplete"; roadmap 5 phase 10).
 *
 * The manifest feeds the JSX types the umbrella publishes, Storybook's
 * controls and editor autocomplete, so whatever it lists reads as supported. Two rules:
 *
 * - **Every class and mixin** keeps only its public instance members: no `private` or `protected`
 *   ones, no `#private` fields, no statics (`styles`, `properties`, registries). A member tagged
 *   `@internal` never gets here: the analyzer already skips it.
 * - **A QTI element** (a `qti-` tag other than our own `qti-test` and `qti-item`) keeps only the
 *   properties behind an attribute, which are the QTI attributes. Its other public members
 *   (`response`, `validate()`, `saveResponse()`, …) are how our elements talk to each other, not
 *   something a host sets; a subclass finds them in the types.
 *
 * Our own elements (`qti-test`, `qti-item`, `test-*`, `item-*`) keep their public members, so a
 * public member there that host-api.md does not list is tagged `@internal` in the source.
 *
 * Only `members` change. Attributes, events, slots, parts and states stay: the contract specs
 * and the support matrix read them from here.
 *
 * Runs after the inheritance plugin (which copies members into subclasses) and before the JSX
 * types are written, so the published types follow it.
 */

/** The `qti-` elements that are ours, not 1EdTech's (CLAUDE.md → `qti-` belongs to 1EdTech). */
export const OWN_QTI_TAGS = new Set(['qti-test', 'qti-item']);

/**
 * A public instance member: not private, protected, `#private`, symbol-keyed or static. A
 * symbol-keyed member (`[TEST_CONTEXT]`) reaches the manifest with no name, or named `[KEY]`; a
 * host cannot name it.
 */
export function isPublicMember(member) {
  if (member.static) return false;
  if (typeof member.name !== 'string' || member.name === '' || member.name.startsWith('[')) return false;
  if (member.name.startsWith('#')) return false;
  return !member.privacy || member.privacy === 'public';
}

/** A custom element whose tag is QTI's vocabulary. */
export function isQtiElement(declaration) {
  const tagName = declaration.tagName;
  return typeof tagName === 'string' && tagName.startsWith('qti-') && !OWN_QTI_TAGS.has(tagName);
}

/** Removes every member the manifest should not list, in place. */
export function filterPublicMembers(customElementsManifest) {
  for (const moduleDoc of customElementsManifest.modules || []) {
    for (const declaration of moduleDoc.declarations || []) {
      if ((declaration.kind !== 'class' && declaration.kind !== 'mixin') || !Array.isArray(declaration.members)) {
        continue;
      }
      const qtiElement = isQtiElement(declaration);
      declaration.members = declaration.members.filter(
        member => isPublicMember(member) && (!qtiElement || Boolean(member.attribute))
      );
    }
  }
  return customElementsManifest;
}

export function publicMembersPlugin() {
  return {
    name: 'local-public-members',
    packageLinkPhase({ customElementsManifest }) {
      filterPublicMembers(customElementsManifest);
    }
  };
}
