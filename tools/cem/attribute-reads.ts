import { relative, resolve } from 'path';

import * as ts from 'typescript';

import { compilerOptions, repoRoot } from './registered-elements';

/**
 * The attributes an element reads by hand, and whether the custom-elements manifest lists them.
 *
 * The manifest sees Lit's `@property` and JSDoc `@attr`, not `getAttribute`. An element that reads
 * `this.getAttribute('identifier')` without either looks, to the QTI support matrix (roadmap 5
 * phase 17), as if it ignored `identifier`. So every attribute read off `this` is declared:
 *
 * - `this.getAttribute('x')` and `this.hasAttribute('x')` in the class (or mixin) body;
 * - the same reads on the parameter of a function the class passes `this` to (`selectionFrom(this)`),
 *   one call deep, resolved with the TypeScript checker.
 *
 * An attribute that is read but does nothing is declared too, with a description that starts
 * `Not implemented.`: the convention the manifest already uses, which the matrix reads as
 * "not supported".
 */

type Attribute = { name: string };
type Declaration = {
  kind: string;
  name: string;
  tagName?: string;
  attributes?: Attribute[];
};
export type Manifest = { modules: { path: string; declarations?: Declaration[] }[] };

export type AttributeRead = {
  /** The class or mixin in the manifest. */
  declaration: string;
  module: string;
  attribute: string;
  /** How, when not read directly: `read through selectionFrom()`, `@property in DragDropSlottedMixin`. */
  via?: string;
};

/** Global HTML attributes: the element reads them, but they are not its API. */
export const GLOBAL_ATTRIBUTES = new Set(['class', 'dir', 'hidden', 'id', 'lang', 'role', 'slot', 'style', 'tabindex']);
const isGlobal = (name: string) => GLOBAL_ATTRIBUTES.has(name) || /^(aria|data)-/.test(name);

const READS = new Set(['getAttribute', 'hasAttribute']);

/** `<receiver>.getAttribute('x')`: the literal `x`, when the receiver passes `isReceiver`. */
function literalRead(node: ts.Node, isReceiver: (expression: ts.Expression) => boolean): string | undefined {
  if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return undefined;
  if (!READS.has(node.expression.name.text) || !isReceiver(node.expression.expression)) return undefined;
  const [first] = node.arguments;
  return first && ts.isStringLiteralLike(first) ? first.text : undefined;
}

/** The class, function or variable statement in `sourceFile` that declares `name`. */
function declarationNode(sourceFile: ts.SourceFile, name: string): ts.Node | undefined {
  for (const statement of sourceFile.statements) {
    if ((ts.isClassDeclaration(statement) || ts.isFunctionDeclaration(statement)) && statement.name?.text === name) {
      return statement;
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.name.text === name) return declaration;
      }
    }
  }
  return undefined;
}

/** The function a call resolves to, and the name of its parameter at `index`. */
function calleeParameter(checker: ts.TypeChecker, call: ts.CallExpression, index: number) {
  let symbol = checker.getSymbolAtLocation(call.expression);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  let fn: ts.Node | undefined = symbol?.valueDeclaration;
  if (fn && ts.isVariableDeclaration(fn)) fn = fn.initializer;
  if (!fn || !(ts.isFunctionDeclaration(fn) || ts.isArrowFunction(fn) || ts.isFunctionExpression(fn))) return undefined;
  const parameter = fn.parameters[index];
  if (!parameter || !ts.isIdentifier(parameter.name) || !fn.body) return undefined;
  return { body: fn.body, parameter: parameter.name.text, name: symbol!.getName() };
}

/**
 * The attribute a Lit `@property(…)` declares: its `attribute` option, or the property name in
 * lower case (Lit's default); none for `attribute: false` or a member without the decorator.
 */
function propertyAttribute(member: ts.Declaration, name: string): string | undefined {
  if (!ts.canHaveDecorators(member)) return undefined;
  for (const decorator of ts.getDecorators(member) ?? []) {
    const call = decorator.expression;
    if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || call.expression.text !== 'property')
      continue;
    const [options] = call.arguments;
    if (!options || !ts.isObjectLiteralExpression(options)) return name.toLowerCase();
    const option = options.properties.find(
      (p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && p.name.getText() === 'attribute'
    );
    if (!option || option.initializer.kind === ts.SyntaxKind.TrueKeyword) return name.toLowerCase();
    return ts.isStringLiteralLike(option.initializer) ? option.initializer.text : undefined;
  }
  return undefined;
}

/** The class (or, for an anonymous class in a mixin, the function) a member is declared in. */
function ownerName(member: ts.Node): string {
  for (let node = member.parent; node; node = node.parent) {
    if ((ts.isClassDeclaration(node) || ts.isClassExpression(node)) && node.name) return node.name.text;
    if ((ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) && node.name) return node.name.getText();
  }
  return '(anonymous)';
}

/**
 * Every attribute the manifest's classes and mixins read off `this`, and every attribute a custom
 * element's `@property` chain declares; global ones left out.
 */
export function attributeReads(manifest: Manifest, root = repoRoot): AttributeRead[] {
  const modules = manifest.modules.filter(m => m.declarations?.some(d => d.kind === 'class' || d.kind === 'mixin'));
  const program = ts.createProgram(
    modules.map(m => resolve(root, m.path)),
    { ...compilerOptions(root), noEmit: true }
  );
  const checker = program.getTypeChecker();
  const reads: AttributeRead[] = [];

  for (const moduleDoc of modules) {
    const sourceFile = program.getSourceFile(resolve(root, moduleDoc.path));
    if (!sourceFile) throw new Error(`${moduleDoc.path} is not in the program.`);

    for (const declaration of moduleDoc.declarations ?? []) {
      if (declaration.kind !== 'class' && declaration.kind !== 'mixin') continue;
      const node = declarationNode(sourceFile, declaration.name);
      if (!node) continue; // an anonymous class (`customElements.define(tag, class …)`)

      const add = (attribute: string, via?: string) => {
        if (!isGlobal(attribute)) {
          reads.push({ declaration: declaration.name, module: relative(root, sourceFile.fileName), attribute, via });
        }
      };
      const isThis = (expression: ts.Expression) => expression.kind === ts.SyntaxKind.ThisKeyword;

      const walk = (child: ts.Node): void => {
        const direct = literalRead(child, isThis);
        if (direct) add(direct);

        if (ts.isCallExpression(child)) {
          child.arguments.forEach((argument, index) => {
            if (!isThis(argument)) return;
            const callee = calleeParameter(checker, child, index);
            if (!callee) return;
            const isParameter = (expression: ts.Expression) =>
              ts.isIdentifier(expression) && expression.text === callee.parameter;
            const visit = (inner: ts.Node): void => {
              const viaHelper = literalRead(inner, isParameter);
              if (viaHelper) add(viaHelper, `read through ${callee.name}()`);
              inner.forEachChild(visit);
            };
            visit(callee.body);
          });
        }
        child.forEachChild(walk);
      };
      walk(node);

      // A custom element also handles every Lit `@property` of its class chain, mixins included
      // (as far as their types carry the declarations), except `@internal` ones, which the
      // manifest leaves out on purpose (`public-members-plugin.mjs`).
      if (declaration.tagName && ts.isClassDeclaration(node) && node.name) {
        const instance = checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(node.name)!);
        for (const member of checker.getPropertiesOfType(instance)) {
          for (const memberDeclaration of member.declarations ?? []) {
            if (ts.getJSDocTags(memberDeclaration).some(tag => tag.tagName.text === 'internal')) continue;
            const attribute = propertyAttribute(memberDeclaration, member.getName());
            if (attribute) add(attribute, `@property in ${ownerName(memberDeclaration)}`);
          }
        }
      }
    }
  }

  const seen = new Set<string>();
  return reads.filter(read => {
    const key = `${read.module}#${read.declaration}@${read.attribute}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * The reads whose attribute the declaration does not list in the manifest. HTML attribute names
 * are case-insensitive, so `showCorrectText` in the manifest covers Lit's `showcorrecttext`.
 */
export function undeclaredReads(reads: AttributeRead[], manifest: Manifest): string[] {
  const attributes = new Map<string, Set<string>>();
  for (const moduleDoc of manifest.modules) {
    for (const declaration of moduleDoc.declarations ?? []) {
      const names = (declaration.attributes ?? []).map(a => a.name.toLowerCase());
      attributes.set(`${moduleDoc.path}#${declaration.name}`, new Set(names));
    }
  }
  return reads
    .filter(read => !attributes.get(`${read.module}#${read.declaration}`)?.has(read.attribute.toLowerCase()))
    .map(
      read =>
        `${read.declaration} handles \`${read.attribute}\` (${read.via ?? 'read directly'}) but the manifest does ` +
        `not list it (${read.module})`
    );
}
