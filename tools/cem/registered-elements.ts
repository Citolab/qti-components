import { readdirSync } from 'fs';
import { relative, resolve } from 'path';

import * as ts from 'typescript';

/**
 * What the packages register, read the way the runtime does: every `{ tag, ctor }` array a
 * `register.ts` iterates or an `elements.ts` exports, through imports and spreads
 * (`...zoomElements`), with the TypeScript checker. A regex over `elements.ts` misses arrays
 * declared elsewhere and spread in.
 *
 * The custom-elements manifest learns a tag from those arrays too (`elementManifestDefinitionsPlugin`
 * in `cem.config.mjs`), but skips a pair whose class it did not analyze, without a word. The check
 * is that nothing was skipped: the QTI support matrix (roadmap 5 phase 17) reads the manifest.
 */

export const repoRoot = resolve(import.meta.dirname, '../..');

export type Registration = {
  tag: string;
  /** The class name of the constructor. */
  ctor: string;
  /** Repo-relative module that declares the class. */
  ctorModule: string;
  /** Repo-relative module of the array (or loop) it was found in. */
  source: string;
};

type Declaration = { kind: string; name: string; tagName?: string; customElement?: boolean };
export type Manifest = { modules: { path: string; declarations?: Declaration[] }[] };

const REGISTRATION_FILES = new Set(['elements.ts', 'register.ts', 'register-all.ts']);

/** Every `elements.ts`, `register.ts` and `register-all.ts` under a package's `src/`. */
export function registrationFiles(root = repoRoot): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      const path = resolve(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (REGISTRATION_FILES.has(entry.name) && path.includes('/src/')) files.push(path);
    }
  };
  walk(resolve(root, 'packages'));
  return files.sort();
}

/** The repo's `tsconfig.json` options, so a program resolves the workspace paths. */
export function compilerOptions(root = repoRoot): ts.CompilerOptions {
  const configPath = resolve(root, 'tsconfig.json');
  const { config } = ts.readConfigFile(configPath, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(config, ts.sys, root, undefined, configPath).options;
}

/**
 * Reads the registrations out of `files`. Throws when an array's tag is not a string literal: the
 * check cannot see what such an array registers, so it must not let it pass.
 */
export function collectRegistrations(files: string[], root = repoRoot): Registration[] {
  const program = ts.createProgram(files, { ...compilerOptions(root), noEmit: true });
  const checker = program.getTypeChecker();
  const rel = (fileName: string) => relative(root, fileName);
  const found = new Map<string, Registration>();

  const resolveAlias = (symbol: ts.Symbol | undefined) =>
    symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;

  /** `qtiBaseElements` is typed `{ tag: string }[]` and is `[]`: nothing to read, nothing hidden. */
  const isEmptyArray = (node: ts.Node) => {
    const declaration = resolveAlias(checker.getSymbolAtLocation(node))?.valueDeclaration;
    return Boolean(
      declaration &&
        ts.isVariableDeclaration(declaration) &&
        declaration.initializer &&
        ts.isArrayLiteralExpression(declaration.initializer) &&
        declaration.initializer.elements.length === 0
    );
  };

  /** The `{ tag, ctor }` entries of an array, or `undefined` when it is not such an array. */
  const entriesOf = (node: ts.Node, source: string): Registration[] | undefined => {
    const type = checker.getTypeAtLocation(node);
    if (!checker.isTupleType(type) && !checker.isArrayType(type)) return undefined;
    const elementTypes = checker.getTypeArguments(type as ts.TypeReference);

    const entries: Registration[] = [];
    for (const elementType of elementTypes) {
      const tagSymbol = checker.getPropertyOfType(elementType, 'tag');
      const ctorSymbol = checker.getPropertyOfType(elementType, 'ctor');
      if (!tagSymbol || !ctorSymbol) return undefined;

      const tagType = checker.getTypeOfSymbolAtLocation(tagSymbol, node);
      if (!tagType.isStringLiteral()) {
        if (isEmptyArray(node)) return [];
        throw new Error(
          `${source}: \`${node.getText()}\` has a tag of type \`${checker.typeToString(tagType)}\`; ` +
            'declare the array `as const` with string-literal tags so the registration check can read it.'
        );
      }

      const ctor = resolveAlias(checker.getTypeOfSymbolAtLocation(ctorSymbol, node).getSymbol());
      const ctorDeclaration = ctor?.valueDeclaration ?? ctor?.declarations?.[0];
      if (!ctor || !ctorDeclaration) {
        throw new Error(`${source}: cannot resolve the class registered as <${tagType.value}>.`);
      }
      entries.push({
        tag: tagType.value,
        ctor: ctor.getName(),
        ctorModule: rel(ctorDeclaration.getSourceFile().fileName),
        source
      });
    }
    return entries;
  };

  for (const file of files) {
    const sourceFile = program.getSourceFile(file);
    if (!sourceFile) throw new Error(`${rel(file)} is not in the program.`);
    const source = rel(file);
    const add = (entries: Registration[] | undefined) => {
      for (const entry of entries ?? []) found.set(`${source} ${entry.tag} ${entry.ctorModule}#${entry.ctor}`, entry);
    };

    for (const statement of sourceFile.statements) {
      if (ts.isVariableStatement(statement)) {
        if (!statement.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
        for (const declaration of statement.declarationList.declarations) add(entriesOf(declaration.name, source));
      } else if (ts.isForOfStatement(statement)) {
        add(entriesOf(statement.expression, source));
      }
    }
  }

  return [...found.values()].sort(
    (a, b) => a.tag.localeCompare(b.tag) || a.ctor.localeCompare(b.ctor) || a.source.localeCompare(b.source)
  );
}

/**
 * The registrations the manifest does not describe: their class is not among its declarations as a
 * custom element with that tag. A registration from one of `overrides` passes when another class
 * carries its tag in the manifest (the correction variants re-register the interactions' tags: one
 * tag, one manifest declaration).
 */
export function missingFromManifest(
  registrations: Registration[],
  manifest: Manifest,
  overrides: ReadonlySet<string> = new Set()
): string[] {
  const declarations = new Map<string, Declaration>();
  const tags = new Set<string>();
  for (const moduleDoc of manifest.modules) {
    for (const declaration of moduleDoc.declarations ?? []) {
      if (declaration.kind !== 'class') continue;
      declarations.set(`${moduleDoc.path}#${declaration.name}`, declaration);
      if (declaration.customElement && declaration.tagName) tags.add(declaration.tagName);
    }
  }

  const missing: string[] = [];
  for (const registration of registrations) {
    const declaration = declarations.get(`${registration.ctorModule}#${registration.ctor}`);
    if (declaration?.customElement && declaration.tagName === registration.tag) continue;
    if (overrides.has(registration.source) && tags.has(registration.tag)) continue;
    const why = declaration
      ? `is in the manifest without the tag`
      : `(${registration.ctorModule}) is not in the manifest`;
    missing.push(`<${registration.tag}>: ${registration.ctor} ${why}; registered in ${registration.source}`);
  }
  return missing;
}
