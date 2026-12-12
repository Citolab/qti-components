/**
 * Writes the attribute of a Lit property without an explicit `attribute` name as Lit observes it.
 *
 * Lit derives that attribute from the property name, lowercased: `showCorrectText` is observed as
 * `showcorrecttext`. The analyzer writes the property name unchanged, so the manifest listed an
 * attribute with capitals, which HTML can never set (the parser lowercases every attribute name).
 * The JSX types, Storybook and editor tooling read the manifest, so they offered the wrong name.
 *
 * Only a name equal to its property's is rewritten: that is the analyzer's default. An explicit
 * `attribute: 'fooBar'` stays, so `lit-attribute-names-plugin.spec.ts` still catches it.
 *
 * Runs before the JSX types are written, so the published types follow it.
 */

/** Lowercases every default attribute name in the manifest, in place. */
export function lowercaseDefaultAttributes(customElementsManifest) {
  for (const moduleDoc of customElementsManifest.modules || []) {
    for (const declaration of moduleDoc.declarations || []) {
      for (const attribute of declaration.attributes || []) {
        if (attribute.fieldName && attribute.name === attribute.fieldName) {
          attribute.name = attribute.name.toLowerCase();
        }
      }
      for (const member of declaration.members || []) {
        if (member.attribute && member.attribute === member.name) {
          member.attribute = member.attribute.toLowerCase();
        }
      }
    }
  }
  return customElementsManifest;
}

export function litAttributeNamesPlugin() {
  return {
    name: 'local-lit-attribute-names',
    packageLinkPhase({ customElementsManifest }) {
      lowercaseDefaultAttributes(customElementsManifest);
    }
  };
}
