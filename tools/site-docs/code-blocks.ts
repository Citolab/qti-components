import { readdirSync, readFileSync } from 'fs';
import { relative, resolve } from 'path';

import { repoRoot } from '../host-api/host-api-members';

import type { Manifest } from '../host-api/host-api-reference';

/**
 * The code on the docs site's pages, checked against what we ship (roadmap 5 phase 25, D3 →
 * Keeping it in sync: "code on the pages is checked"). The site build and `code-blocks.spec.ts`
 * fail on a problem, so a page cannot show an element, attribute or name that is not there.
 *
 * - `html` blocks and the markup of `<InteractionDemo>`: every custom element is one the manifest registers, or a QTI element of the
 *   XSD (whose attributes are the XSD's business). On a registered element every attribute is one
 *   of its manifest attributes, a global HTML attribute, or, on a `qti-*` element, a QTI attribute
 *   of the XSD. A template binding (`?disabled`, `.prop`, `@event`) counts as its attribute.
 * - `html`, `js` and `ts` blocks name nothing from "Removed in 10.0" in `host-api.md`.
 *
 * `xml` blocks are QTI content (the XSD's), `css` and `sh` blocks are not checked.
 */

export type CodeBlock = { file: string; line: number; lang: string; code: string };

export const docsDir = (root = repoRoot) => resolve(root, 'apps/site/src/content/docs');

/** The fenced code blocks and live demos of every page under `apps/site/src/content/docs`. */
export function readCodeBlocks(root = repoRoot): CodeBlock[] {
  const dir = docsDir(root);
  const blocks: CodeBlock[] = [];
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.mdx?$/.test(entry.name)) continue;
    const path = resolve(entry.parentPath, entry.name);
    blocks.push(...codeBlocks(readFileSync(path, 'utf8'), relative(dir, path)));
  }
  return blocks;
}

export function codeBlocks(text: string, file: string): CodeBlock[] {
  const blocks: CodeBlock[] = [];
  for (const match of text.matchAll(/^```(\w+)[^\n]*\n([\s\S]*?)^```/gm)) {
    const line = text.slice(0, match.index).split('\n').length;
    blocks.push({ file, line, lang: match[1], code: match[2] });
  }
  // A live demo's markup is html too: it renders on the page.
  for (const match of text.matchAll(/^<InteractionDemo\b[^>]*>\n([\s\S]*?)^<\/InteractionDemo>/gm)) {
    const line = text.slice(0, match.index).split('\n').length;
    blocks.push({ file, line, lang: 'html', code: match[1] });
  }
  return blocks;
}

/** Attributes every element takes. */
const GLOBAL_ATTRIBUTE =
  /^(class|id|style|slot|part|hidden|lang|dir|title|role|tabindex|inert|exportparts)$|^(data|aria)-/;

const xsd = (root: string) => readFileSync(resolve(root, 'tools/qti-support/xsd/imsqti_asiv3p0p1_v1p0.xsd'), 'utf8');
const xsdNames = (text: string, kind: 'element' | 'attribute') =>
  new Set([...text.matchAll(new RegExp(`<xs:${kind} name="([^"]+)"`, 'g'))].map(match => match[1]));

const TAG = /<([a-z][a-z0-9]*-[a-z0-9-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/g;
const ATTRIBUTE = /\s+([^\s=>/]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g;

/** Every custom element and attribute of the `html` blocks, against the manifest and the XSD. */
export function checkHtml(blocks: CodeBlock[], manifest: Manifest, root = repoRoot): string[] {
  const registered = new Map<string, Set<string>>();
  for (const module of manifest.modules)
    for (const declaration of module.declarations ?? [])
      if (declaration.tagName)
        registered.set(declaration.tagName, new Set((declaration.attributes ?? []).map(attribute => attribute.name)));
  const schema = xsd(root);
  const qtiElements = xsdNames(schema, 'element');
  const qtiAttributes = xsdNames(schema, 'attribute');

  const problems: string[] = [];
  for (const block of blocks.filter(block => block.lang === 'html')) {
    for (const [, tag, attributes] of block.code.matchAll(TAG)) {
      const where = `${block.file}:${block.line}`;
      const own = registered.get(tag);
      if (!own) {
        if (!qtiElements.has(tag)) problems.push(`${where}: <${tag}> is not an element we register, nor a QTI element`);
        continue;
      }
      for (const [, written] of attributes.matchAll(ATTRIBUTE)) {
        const name = written.replace(/^[?.@]/, '');
        if (own.has(name) || GLOBAL_ATTRIBUTE.test(name)) continue;
        if (tag.startsWith('qti-') && qtiAttributes.has(name)) continue;
        problems.push(`${where}: <${tag}> has no attribute "${name}"`);
      }
    }
  }
  return problems;
}

/**
 * The names of "Removed in 10.0" in `host-api.md`: the code spans of its first column, without
 * what a parenthesis says about them (`(on item-container)`). A name that is still public
 * elsewhere (`configContext`, removed only from `test-navigation`; an element the manifest
 * registers) is left out: a page may use it. So is a plain lowercase word, which any host may use
 * as a name of its own. A name ending in `*` is a prefix.
 */
export function removedNames(hostApi: string, stillPublic: Set<string>, manifest: Manifest): string[] {
  // The removed request `item-show-correct-response` has the name of the element that stays.
  for (const module of manifest.modules)
    for (const declaration of module.declarations ?? []) if (declaration.tagName) stillPublic.add(declaration.tagName);
  const section = hostApi.slice(
    hostApi.indexOf('\n## Removed in 10.0'),
    hostApi.indexOf('\n## ', hostApi.indexOf('\n## Removed in 10.0') + 1)
  );
  const names = new Set<string>();
  for (const row of section.split('\n').filter(line => line.startsWith('| ') && !line.startsWith('| Removed'))) {
    const removed = row.split('|')[1].replace(/ \((?:[^()]|\([^()]*\))*\)/g, '');
    for (const [, span] of removed.matchAll(/`([^`]+)`/g)) {
      const name = span.replace(/\(.*$/, '');
      // A plain word (`responses`, the inner item's setter) is any host's variable name too.
      const plainWord = /^[a-z]+$/.test(name);
      if (/^[-\w$]+\*?$/.test(name) && !plainWord && !stillPublic.has(name)) names.add(name);
    }
  }
  return [...names];
}

/** Whole names only: `qc-feedback-show` is not found in `qc-item-feedback-show`. */
export function checkRemovedNames(blocks: CodeBlock[], removed: string[]): string[] {
  const problems: string[] = [];
  for (const block of blocks.filter(block => ['html', 'js', 'ts'].includes(block.lang))) {
    const tokens = new Set(block.code.match(/-{0,2}[A-Za-z_$][\w$-]*/g) ?? []);
    for (const name of removed) {
      const prefix = name.endsWith('*') ? name.slice(0, -1) : undefined;
      const found = [...tokens].find(token => (prefix ? token.startsWith(prefix) : token === name));
      if (found) problems.push(`${block.file}:${block.line}: \`${found}\` was removed in 10.0`);
    }
  }
  return problems;
}
