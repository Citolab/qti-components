import { resolve } from 'path';

import * as ts from 'typescript';

import { repoRoot } from '../host-api/host-api-members';

import type { CodeBlock } from './code-blocks';

/**
 * The `js` and `ts` blocks of the docs site, type-checked against the built packages (roadmap 5
 * phase 25, D3 → Keeping it in sync). The site build and `snippets.spec.ts` fail on an error, so a
 * page cannot call a method, read a field or import a name that is not there.
 *
 * The pages keep their snippets inline; this reads them from the fences. Each one is checked on
 * its own, as the body of a function, after its imports:
 *
 * - `qtiTest`, `qtiItem`, `test`, `computedContext` and `commentBox` have the types the guides give
 *   them (`test` with the corrections methods). Any other
 *   name a snippet uses without declaring it (`load`, `candidateId`) is the host's own code and is
 *   `any`; `this` is the host's element.
 * - A block that only declares an interface our packages export (`QtiTestState`) must match the
 *   real one both ways: a field the page leaves out or adds is an error. Other interfaces (the PCI
 *   interface of the QTI spec) are only compiled.
 *
 * Types come from the packages' `dist`: run `pnpm run build` first, as the site build does.
 */

/** Interfaces a page writes out, and the package that exports the real one. */
const EXPORTED_SHAPES: Record<string, string> = {
  QtiTestState: '@citolab/qti-components',
  ComputedTimeLimit: '@citolab/qti-components'
};

const PRELUDE = [
  "import type { ComputedContext as __ComputedContext, QtiItem as __QtiItem, QtiTest as __QtiTest, QtiTestCorrection as __QtiTestCorrection } from '@citolab/qti-components';",
  'declare const qtiTest: __QtiTest;',
  'declare const qtiItem: __QtiItem;',
  '// `test` carries on from an earlier block of the page; the corrections methods included.',
  'declare const test: __QtiTestCorrection;',
  'declare const computedContext: __ComputedContext;',
  'declare const commentBox: HTMLTextAreaElement;'
];

/** The virtual files live in the umbrella package, which resolves every package of ours. */
const snippetDir = (root: string) => resolve(root, 'packages/qti-components/.site-snippets');

const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  strict: true,
  strictNullChecks: false,
  noEmit: true,
  skipLibCheck: true,
  types: []
};

function sourceOf(block: CodeBlock, anyNames: string[]): string {
  const lines = block.code.split('\n');
  const imports = lines.filter(line => line.startsWith('import '));
  const body = lines.filter(line => !line.startsWith('import ')).join('\n');
  const shape = /^\s*(?:export\s+)?interface\s+(\w+)/m.exec(body)?.[1];
  if (shape && !/^\s*(?:const|let|var|\w+\.|\w+\()/m.test(body)) {
    const from = EXPORTED_SHAPES[shape];
    if (!from) return [...imports, body, 'export {};'].join('\n');
    return [
      ...imports,
      `import type { ${shape} as __Real } from '${from}';`,
      body,
      `declare const __page: ${shape};`,
      'export const __toReal: __Real = __page;',
      'declare const __real: __Real;',
      `export const __toPage: ${shape} = __real;`
    ].join('\n');
  }
  return [
    ...imports,
    ...PRELUDE,
    ...anyNames.map(name => `declare const ${name}: any;`),
    'export async function __snippet(this: HTMLElement) {',
    body,
    '}'
  ].join('\n');
}

/**
 * The name in "Cannot find name 'x'" (with or without a suggestion after it) or "No value exists
 * in scope for the shorthand property 'x'": a name the snippet uses without declaring it.
 */
const hostName = (message: string) =>
  /^(?:Cannot find name|No value exists in scope for the shorthand property) '([^']+)'/.exec(message)?.[1];

/** Every type error in the snippets, as `file:line: message`. */
export function checkSnippets(blocks: CodeBlock[], root = repoRoot): string[] {
  const snippets = blocks.filter(block => block.lang === 'js' || block.lang === 'ts');
  const dir = snippetDir(root);
  const fileOf = (index: number) => resolve(dir, `snippet-${index}.ts`);

  const run = (anyNames: string[][]) => {
    const files = new Map(snippets.map((block, index) => [fileOf(index), sourceOf(block, anyNames[index])]));
    const host = ts.createCompilerHost(OPTIONS);
    const { getSourceFile, fileExists, readFile } = host;
    host.fileExists = name => files.has(name) || fileExists(name);
    host.readFile = name => files.get(name) ?? readFile(name);
    host.getSourceFile = (name, version, ...rest) =>
      files.has(name)
        ? ts.createSourceFile(name, files.get(name)!, version, true)
        : getSourceFile(name, version, ...rest);
    const program = ts.createProgram([...files.keys()], OPTIONS, host);
    return snippets.map((_, index) => ts.getPreEmitDiagnostics(program, program.getSourceFile(fileOf(index))));
  };

  // First pass: which names a snippet uses without declaring them. Those are the host's own.
  const first = run(snippets.map(() => []));
  const anyNames = first.map(diagnostics => [
    ...new Set(
      diagnostics
        .map(diagnostic => hostName(ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')))
        .filter(name => name !== undefined)
    )
  ]);
  const problems: string[] = [];
  run(anyNames).forEach((diagnostics, index) => {
    const block = snippets[index];
    for (const diagnostic of diagnostics) {
      const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ');
      problems.push(`${block.file}:${block.line}: TS${diagnostic.code} ${text}`);
    }
  });
  return problems;
}
