/**
 * A mixin documents its public members on its interface, not on the class inside it.
 *
 * A mixin returns its class cast to an interface (`TestStateClass as Constructor<ITestStateMixin> & T`),
 * so the interface is what a TypeScript host sees, hovers and reads in the API reports: its JSDoc is
 * the documentation. The analyzer reads the class, though, and skips interfaces, so the manifest
 * (and the API reference on the docs site, which takes a member's text from it) had no text for
 * members documented only there, such as `state` and `clock`.
 *
 * This plugin copies the JSDoc of an interface member (or a `declare class` member) to the member
 * of the same name of each class or mixin in the same module that has none of its own. A member
 * marked `@internal` on the interface is skipped: the analyzer already leaves it out.
 *
 * Runs in the module phase, so the inheritance plugin (package phase) copies the text into the
 * elements with the members.
 */

/** The JSDoc text of a node: its last comment block, without tags. */
function jsdocOf(ts, node) {
  const blocks = node.jsDoc;
  const block = blocks?.[blocks.length - 1];
  if (!block) return undefined;
  if (block.tags?.some(tag => tag.tagName?.text === 'internal')) return undefined;
  const text = ts.getTextOfJSDocComment(block.comment)?.trim();
  return text || undefined;
}

const isDeclareClass = (ts, node) =>
  ts.isClassDeclaration(node) && node.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.DeclareKeyword);

export function interfaceDocsPlugin() {
  /** Module path → member name → text. */
  const docs = new Map();

  return {
    name: 'local-interface-docs',
    analyzePhase({ ts, node, moduleDoc }) {
      if (!ts.isInterfaceDeclaration(node) && !isDeclareClass(ts, node)) return;
      const byName = docs.get(moduleDoc.path) ?? new Map();
      for (const member of node.members) {
        const name = member.name && ts.isIdentifier(member.name) ? member.name.text : undefined;
        const text = name && jsdocOf(ts, member);
        if (text && !byName.has(name)) byName.set(name, text);
      }
      if (byName.size) docs.set(moduleDoc.path, byName);
    },
    moduleLinkPhase({ moduleDoc }) {
      const byName = docs.get(moduleDoc.path);
      if (!byName) return;
      for (const declaration of moduleDoc.declarations ?? []) {
        for (const member of declaration.members ?? []) {
          if (!member.description && byName.has(member.name)) member.description = byName.get(member.name);
        }
      }
    }
  };
}
