/**
 * The tier-1 inputs have one source, packages/qti-theme/src/tokens/qc.tokens.json (CONTRACT.md §8).
 * These fail when anything that lists, sets or reads a `--qc-*` input drifts from it.
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

import { loadTokens, readChain, stale } from './tokens.mjs';

type Token = {
  name: string;
  optional: boolean;
  into?: string;
  readIn?: string;
  aliases: string[];
  default: string | null;
};

const ROOT = resolve(import.meta.dirname, '../..') + '/';
const tokens: Token[] = loadTokens();
const byName = new Map(tokens.map(t => [t.name, t]));

/** Source files that may set or read an input: code, styles, Storybook and the docs pages. */
const SCANNED = [
  { dir: 'packages', match: /\/src\/.*\.(css|ts)$/ },
  { dir: '.storybook', match: /\.(css|ts)$/ },
  { dir: 'apps/e2e/src', match: /\.(css|ts)$/ },
  { dir: 'apps/site/src', match: /\.(css|ts|mdx|md|astro)$/ }
];

const files = SCANNED.flatMap(({ dir, match }) =>
  readdirSync(ROOT + dir, { recursive: true, encoding: 'utf8' })
    .map(path => `${dir}/${path}`)
    .filter(path => match.test(path) && !path.includes('node_modules') && !path.includes('/dist/'))
    .filter(path => statSync(ROOT + path).isFile())
);
const read = (path: string) => readFileSync(ROOT + path, 'utf8');
/** The file with its whitespace collapsed, so a `var()` reads the same however Prettier wrapped it. */
const flat = (path: string) => read(path).replace(/\s+/g, ' ').replace(/\( /g, '(');
/** `var(--qc-x` and nothing longer: `--qc-color-chip` must not match `--qc-color-chip-border`. */
const readsOf = (name: string) => new RegExp(`var\\(${name}(?![a-z0-9-])`);
const NAME = /--qc-[a-z0-9]+(?:-[a-z0-9]+)*/g;

/**
 * Component tokens: a `--qc-*` knob of one element, documented on it with `@cssprop` (CONTRACT §8).
 * Host API like the inputs, but not tier 1, so not in qc.tokens.json.
 */
const CSSPROP = /@cssprop\s+(--qc-[a-z0-9]+(?:-[a-z0-9]+)*)/g;
const componentTokens = new Map(
  files
    .filter(path => path.startsWith('packages/') && path.endsWith('.ts'))
    .flatMap(path => [...read(path).matchAll(CSSPROP)].map(([, name]) => [name, path] as const))
);

describe('qc.tokens.json, the one source of the tier-1 inputs', () => {
  it('builds the theme line from the input, its old names and its default', () => {
    expect(readChain({ name: '--qc-a', aliases: ['--cito-a'], default: '1px' })).toBe(
      'var(--qc-a, var(--cito-a, 1px))'
    );
    expect(readChain({ name: '--qc-a', aliases: [], default: '1px' })).toBe('var(--qc-a, 1px)');
    expect(readChain({ name: '--qc-a', aliases: ['--cito-a'], default: null })).toBe('var(--qc-a, var(--cito-a))');
  });

  it('generated the CSS, the CONTRACT table and the docs table from the current file (`pnpm run tokens`)', async () => {
    expect(await stale()).toEqual([]);
  });

  it('holds every --qc- name that is set or read anywhere', () => {
    const unknown = files.flatMap(path =>
      [...new Set(read(path).match(NAME) ?? [])]
        .filter(name => !byName.has(name) && !componentTokens.has(name))
        .map(name => `${path}: ${name}`)
    );
    expect(unknown).toEqual([]);
  });

  it("a component token is one element's, never also a tier-1 input", () => {
    expect(CSSPROP.test(' * @cssprop --qc-color-bookmark - The bookmark mark.')).toBe(true);
    CSSPROP.lastIndex = 0;
    const both = [...componentTokens].filter(([name]) => byName.has(name)).map(([name, path]) => `${path}: ${name}`);
    expect(both).toEqual([]);
  });

  it('every read of an input falls back to its old names, in order', () => {
    const skipped = files
      .filter(path => path.startsWith('packages/'))
      .flatMap(path => {
        const text = flat(path);
        return tokens.flatMap(t => {
          if (!t.aliases.length) return [];
          const reads = text.split(readsOf(t.name)).slice(1);
          const chain = t.aliases.map(alias => ` var(${alias}`).join(',');
          return reads.filter(rest => !rest.startsWith(`,${chain}`)).map(() => `${path}: ${t.name}`);
        });
      });
    expect(skipped).toEqual([]);
  });

  it('an input read in place is read in the file it names', () => {
    const missing = tokens
      .filter(t => t.readIn)
      .filter(t => !readsOf(t.name).test(flat(t.readIn!)))
      .map(t => `${t.name} in ${t.readIn}`);
    expect(missing).toEqual([]);
  });

  it('every brand preset in .storybook/themes.css sets every core input', () => {
    const css = read('.storybook/themes.css');
    const presets = [...css.matchAll(/\[data-qti-theme='([a-z-]+)'\]\s*\{([^}]*)\}/g)].filter(([, , body]) =>
      body.includes('--qc-')
    );
    expect(presets.map(([, name]) => name)).toEqual(['kennisnet', 'cito']);
    const core = tokens.filter(t => !t.optional).map(t => t.name);
    const missing = presets.flatMap(([, name, body]) =>
      core.filter(token => !new RegExp(`^\\s*${token}\\s*:`, 'm').test(body)).map(token => `${name}: ${token}`)
    );
    expect(missing).toEqual([]);
  });
});
