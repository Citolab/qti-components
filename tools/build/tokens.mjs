/**
 * The tier-1 inputs (`--qc-*`, packages/qti-theme/CONTRACT.md §8) have one source:
 * packages/qti-theme/src/tokens/qc.tokens.json. This writes everything else that lists them, between
 * `tokens:start` and `tokens:end` markers, so the prose around each list stays hand-written:
 *
 * - the inputs group of qti-variables.css (one `--qti-x: var(--qc-x, var(--cito-x, <default>))` line
 *   per input the theme reads there);
 * - the table in CONTRACT.md §8;
 * - the table on the docs site's styling guide.
 *
 * The Theming page (apps/e2e theme-editor.stories.ts) imports the JSON itself.
 *
 *   node tools/build/tokens.mjs           write the generated regions
 *   node tools/build/tokens.mjs --check   exit 1 when a region is out of date (`pnpm run lint`)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { format } from 'prettier';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const EXT = 'nl.cito.qti-components';

export const TOKENS_FILE = 'packages/qti-theme/src/tokens/qc.tokens.json';
export const GROUPS = ['Surface', 'Brand', 'States', 'Shape', 'Size', 'Type', 'Feel'];
const SOURCE_NOTE = 'generated from packages/qti-theme/src/tokens/qc.tokens.json by `pnpm run tokens`';

/** Every tier-1 input, in file order, as `{ name: '--qc-…', $type, $value, $description, ...extension }`. */
export function loadTokens(root = ROOT) {
  const file = JSON.parse(readFileSync(root + TOKENS_FILE, 'utf8'));
  for (const [key, token] of Object.entries(file.qc)) {
    // The docs page is MDX, which reads `{` and `<` as code.
    if (/[{<]/.test(token.$description))
      throw new Error(`--qc-${key}: no { or < in $description (the docs page is MDX)`);
  }
  return Object.entries(file.qc).map(([key, token]) => ({
    name: `--qc-${key}`,
    $type: token.$type,
    $value: token.$value,
    description: token.$description,
    ...token.$extensions[EXT]
  }));
}

/** `var(--qc-x, var(--cito-x, <default>))`: the input, then each old name, then the default. */
export function readChain(token) {
  const names = [token.name, ...token.aliases];
  const tail = token.default == null ? '' : `, ${token.default}`;
  return names.reduceRight(
    (inner, name, i) => (i === names.length - 1 ? `var(${name}${tail})` : `var(${name}, ${inner})`),
    ''
  );
}

function cssRegion(tokens) {
  return tokens
    .filter(t => t.into)
    .map(t => `  ${t.into}: ${readChain(t)};`)
    .join('\n');
}

const cell = text => String(text).replaceAll('|', '\\|');
const code = text => '`' + text + '`';

function shownDefault(t) {
  if (t.shown) return t.shown;
  if (t.default == null) return 'unset';
  return code(t.default);
}

function markdownTable(tokens) {
  const rows = [...tokens].sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
  return [
    '| Input | Group | | Default | What it sets |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(t =>
      [
        code(t.name),
        t.group,
        t.optional ? 'optional' : 'core',
        shownDefault(t),
        t.description + (t.aliases.length ? '' : ' No `--cito-` name.')
      ]
        .map(cell)
        .join(' | ')
        .replace(/^/, '| ')
        .replace(/$/, ' |')
    )
  ].join('\n');
}

/** Each file the generator writes, with its markers and how to build its region. */
export const TARGETS = [
  {
    file: 'packages/qti-theme/src/styles/qti-theme/qti-variables.css',
    start: `  /* tokens:start — ${SOURCE_NOTE}. Edit that file, not these lines. */`,
    end: '  /* tokens:end */',
    region: cssRegion,
    formatWhole: true
  },
  {
    file: 'packages/qti-theme/CONTRACT.md',
    start: `<!-- tokens:start — ${SOURCE_NOTE}. Edit that file, not this table. -->`,
    end: '<!-- tokens:end -->',
    region: markdownTable
  },
  {
    file: 'apps/site/src/content/docs/guides/styling.mdx',
    start: `{/* tokens:start — ${SOURCE_NOTE}. Edit that file, not this table. */}`,
    end: '{/* tokens:end */}',
    region: markdownTable
  }
];

/** The file's content with its region regenerated. Throws when the markers are missing. */
export async function generate(target, tokens, current) {
  const from = current.indexOf(target.start);
  const to = current.indexOf(target.end);
  if (from < 0 || to < from) throw new Error(`${target.file}: tokens:start / tokens:end markers not found`);
  let region = target.region(tokens);
  // A table needs a blank line on each side, or the marker after it is read as one more row.
  if (!target.formatWhole)
    region = '\n' + (await format(region, { ...(await config()), parser: 'markdown' })).trimEnd() + '\n';
  const next = current.slice(0, from + target.start.length) + '\n' + region + '\n' + current.slice(to);
  return target.formatWhole ? format(next, { ...(await config()), filepath: ROOT + target.file }) : next;
}

let prettierConfig;
async function config() {
  prettierConfig ??= (await import(ROOT + 'prettier.config.cjs')).default;
  return prettierConfig;
}

/** The targets whose file differs from what the generator writes. */
export async function stale(root = ROOT) {
  const tokens = loadTokens(root);
  const out = [];
  for (const target of TARGETS) {
    const current = readFileSync(root + target.file, 'utf8');
    if ((await generate(target, tokens, current)) !== current) out.push(target.file);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const files = await stale();
    if (files.length) {
      console.error(`Out of date with ${TOKENS_FILE}:\n  ${files.join('\n  ')}\nRun \`pnpm run tokens\`.`);
      process.exit(1);
    }
  } else {
    const tokens = loadTokens();
    for (const target of TARGETS) {
      const current = readFileSync(ROOT + target.file, 'utf8');
      const next = await generate(target, tokens, current);
      if (next !== current) {
        writeFileSync(ROOT + target.file, next);
        console.log(`wrote ${target.file}`);
      }
    }
  }
}
