#!/usr/bin/env node
/**
 * The QTI support matrix (roadmap 5 phase 17, plans/archive/qti-support-matrix.md). Writes
 * `apps/site/src/content/docs/qti-support.md`:
 *
 *   pnpm run qti-support
 *
 * Nothing in the page is typed by hand, and nothing comes from the network or the clock: the
 * XSD (`xsd/`), `criteria.json`, the generated custom-elements manifest, the conformance stories,
 * `plans/qti-decisions.md` (its `Rows:` fields) and `read-by.mjs` / `aliases.mjs` are the only
 * inputs, and every list is sorted, so a fresh run is byte-identical.
 *
 * `buildPage()` is also what the drift spec (`qti-support.spec.ts`) compares with the checked-in
 * page; `checkMatrix()` returns the problems the spec fails on.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { XMLParser } from 'fast-xml-parser';

import { ALIASES } from './aliases.mjs';
import { READ_BY } from './read-by.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const repoRoot = join(here, '..', '..');
const read = path => readFileSync(join(repoRoot, path), 'utf8');

export const PAGE_PATH = 'apps/site/src/content/docs/qti-support.md';
const REPO_BLOB = 'https://github.com/Citolab/qti-components/blob/next/';
export const XSD_REFERENCE = 'tools/qti-support/xsd/imsqti_asiv3p0p1_v1p0.xsd';
export const XSD_EARLIER = 'tools/qti-support/xsd/imsqti_asiv3p0_v1p0.xsd';
const CONFORMANCE = 'apps/e2e/src/stories/conformance';

/* ── The XSD ─────────────────────────────────────────────────────────────────────────────────── */

const ARRAY_TAGS = new Set([
  'element',
  'complexType',
  'attribute',
  'attributeGroup',
  'sequence',
  'choice',
  'all',
  'group',
  'simpleType',
  'extension',
  'restriction',
  'complexContent',
  'simpleContent'
]);

/**
 * The XSD's ARIA base types: `role` and the `aria-*` attributes every interaction and text element
 * inherits. They are the browser's (HTML5 and ARIA content vocabularies, which the plan keeps out of
 * the table), so they are not rows. The page says so.
 */
export const ARIA_BASES = new Set(['ARIABaseDType', 'ARIABaseEmptyDType']);

/** HTML5 global attributes, also left out: the browser's, not ours to support. `data-*` likewise. */
export const HTML_GLOBAL = new Set(['id', 'class', 'lang', 'xml:lang', 'xml:base', 'dir']);
const leftOut = attr => HTML_GLOBAL.has(attr) || attr.startsWith('data-');

/** The `qti-` elements of one schema, each with the attribute names its type allows. */
export const readSchema = file => {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    removeNSPrefix: true,
    isArray: name => ARRAY_TAGS.has(name)
  });
  const schema = parser.parse(readFileSync(join(repoRoot, file), 'utf8')).schema;
  const types = new Map((schema.complexType ?? []).map(t => [t['@_name'], t]));
  const groups = new Map((schema.attributeGroup ?? []).map(g => [g['@_name'], g]));

  // Attribute names a type, group or inline node carries, its attribute groups and its base type.
  const attrsOf = (node, seen = new Set()) => {
    const names = new Set();
    for (const a of node.attribute ?? []) {
      const name = a['@_name'] ?? a['@_ref'];
      if (name) names.add(name);
    }
    for (const ref of node.attributeGroup ?? []) {
      const group = groups.get(ref['@_ref']);
      if (group && !seen.has(ref['@_ref'])) {
        seen.add(ref['@_ref']);
        for (const n of attrsOf(group, seen)) names.add(n);
      }
    }
    for (const content of [...(node.complexContent ?? []), ...(node.simpleContent ?? [])]) {
      for (const derive of [...(content.extension ?? []), ...(content.restriction ?? [])]) {
        for (const n of attrsOf(derive, seen)) names.add(n);
        const base = types.get(derive['@_base']);
        if (ARIA_BASES.has(derive['@_base'])) continue;
        if (base && !seen.has(derive['@_base'])) {
          seen.add(derive['@_base']);
          for (const n of attrsOf(base, seen)) names.add(n);
        }
      }
    }
    return names;
  };

  /** element name → Set of attribute names, over every declaration of that element. */
  const elements = new Map();
  const visit = node => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== 'object') return;
    for (const [key, child] of Object.entries(node)) {
      if (key === 'element') {
        for (const decl of child) {
          const name = decl['@_name'];
          if (!name || !name.startsWith('qti-')) continue;
          const attrs = elements.get(name) ?? new Set();
          if (decl['@_type']) {
            const type = types.get(decl['@_type']);
            if (type) for (const n of attrsOf(type)) attrs.add(n);
          } else {
            for (const n of attrsOf(decl)) attrs.add(n);
          }
          elements.set(name, attrs);
        }
      }
      visit(child);
    }
  };
  visit(schema);
  return elements;
};

/* ── The custom-elements manifest, the stories, the decisions ────────────────────────────────── */

/** tag → { attrs: Map(name → description) } for every custom element we register. */
export const readManifest = () => {
  const manifest = JSON.parse(readFileSync(join(repoRoot, 'custom-elements.json'), 'utf8'));
  const tags = new Map();
  for (const mod of manifest.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      if (!decl.customElement || !decl.tagName) continue;
      const entry = tags.get(decl.tagName) ?? { attrs: new Map() };
      for (const a of decl.attributes ?? []) {
        if (!entry.attrs.has(a.name) || a.description) entry.attrs.set(a.name, a.description ?? '');
      }
      tags.set(decl.tagName, entry);
    }
  }
  return tags;
};

const tagsOf = block => {
  const list = block.match(/\btags:\s*\[([^\]]*)\]/)?.[1] ?? '';
  return [...list.matchAll(/['"]([^'"]+)['"]/g)].map(([, tag]) => tag);
};

/** One conformance story: its ID, file, and status from its tags and play function. */
const storiesOf = file => {
  const source = read(file);
  const metaStart = source.search(/^const meta\b|^export default \{/m);
  const starts = [...source.matchAll(/^export const \w+/gm)].map(m => m.index);
  const metaEnd = starts.find(s => s > metaStart) ?? source.length;
  const metaTags = metaStart === -1 ? [] : tagsOf(source.slice(metaStart, metaEnd));
  return starts.map((start, i) => {
    const block = source.slice(start, starts[i + 1] ?? source.length);
    const name = block.match(/^\s*name:\s*'([^']+)'/m)?.[1];
    const tags = [...metaTags, ...tagsOf(block)];
    let status = 'pass';
    if (tags.includes('xfail')) status = 'xfail';
    else if (tags.includes('todo')) status = 'todo';
    else if (tags.includes('no-tests') || !/\bplay\s*:/.test(block)) status = 'no assert';
    return { name, file, status };
  });
};

export const readStories = () => {
  const files = readdirSync(join(repoRoot, CONFORMANCE), { recursive: true })
    .filter(f => f.endsWith('.stories.ts'))
    .map(f => `${CONFORMANCE}/${f}`)
    .sort();
  return files.flatMap(storiesOf).filter(s => s.name);
};

/** Worst first: a criterion with two stories shows the one that is furthest from passing. */
const RANK = { xfail: 3, todo: 2, 'no assert': 1, pass: 0 };
const worst = statuses => statuses.reduce((a, b) => (RANK[b] > RANK[a] ? b : a));

/** plans/qti-decisions.md: deviation entries, and the rows each names. */
export const readDecisions = () => {
  const text = read('plans/qti-decisions.md');
  const entries = [];
  for (const section of text.split(/^(?=### Q-)/m)) {
    const heading = /^### (Q-\d+): (.*)$/m.exec(section);
    if (!heading || /withdrawn/.test(heading[2])) continue;
    const kind = /\*\*Kind:\*\* (\S+)/.exec(section)?.[1];
    if (kind !== 'deviation') continue;
    const rows = /\*\*Rows:\*\*(.*)$/m.exec(section)?.[1] ?? '';
    entries.push({
      id: heading[1],
      title: heading[2].replace(/\s*\(deviation[^)]*\)\s*$/, ''),
      rows: [...rows.matchAll(/`([^`]+)`/g)].map(m => m[1]).filter(Boolean)
    });
  }
  return entries;
};

/** GitHub's anchor for a decisions heading. */
const anchorOf = (id, title) =>
  `${id}: ${title}`
    .toLowerCase()
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .replace(/ /g, '-');

/* ── The matrix ─────────────────────────────────────────────────────────────────────────────── */

const sortByName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Builds every row, and the problems the drift spec reports. */
export const buildMatrix = () => {
  const xsd = readSchema(XSD_REFERENCE);
  const earlier = readSchema(XSD_EARLIER);
  const manifest = readManifest();
  const decisions = readDecisions();
  const problems = [];

  // Partial rows: row → the decisions that name it.
  const partial = new Map();
  for (const d of decisions) {
    if (d.rows.length === 0) problems.push(`${d.id} is a deviation with no Rows: field`);
    for (const row of d.rows) {
      if (!partial.has(row)) partial.set(row, []);
      partial.get(row).push(d);
    }
  }
  const readBy = new Map(READ_BY.map(r => [r.node, r]));
  for (const r of READ_BY) {
    const [el, attr] = r.node.split('@');
    if (!xsd.has(el)) problems.push(`read-by ${r.node}: not in the XSD`);
    if (attr && !xsd.get(el)?.has(attr)) problems.push(`read-by ${r.node}: no such XSD attribute`);
    const reader = existsSync(join(repoRoot, r.reader)) ? read(r.reader) : null;
    if (reader === null) problems.push(`read-by ${r.node}: reader ${r.reader} does not exist`);
    else if (!reader.includes(el)) problems.push(`read-by ${r.node}: ${r.reader} does not name ${el}`);
    else if (attr && !reader.includes(`'${attr}'`) && !reader.includes(`"${attr}"`))
      problems.push(`read-by ${r.node}: ${r.reader} does not read '${attr}'`);
  }
  for (const [row] of partial) {
    const [el, attr] = row.split('@');
    if (!xsd.has(el)) problems.push(`Rows: ${row} is not in the XSD`);
    else if (attr && !xsd.get(el).has(attr)) problems.push(`Rows: ${row} is not an XSD attribute`);
  }

  const rows = [];
  for (const el of [...xsd.keys()].sort(sortByName)) {
    const cem = manifest.get(el);
    const reader = readBy.get(el);
    const decs = partial.get(el);
    let status;
    let notes = [];
    if (decs) {
      status = 'partial';
      notes = decs.map(d => `[${d.id}](${REPO_BLOB}plans/qti-decisions.md#${anchorOf(d.id, d.title)})`);
    } else if (cem) status = 'supported';
    else if (reader) {
      status = 'supported';
      notes = [`read by \`${basename(reader.reader)}\``];
    } else status = 'not supported';
    if (!earlier.has(el)) notes.push('3.0.1 only');
    rows.push({ name: el, status, notes: notes.join(', ') });

    if (status === 'not supported') continue;
    for (const attr of [...xsd.get(el)].sort(sortByName)) {
      if (leftOut(attr)) continue;
      const key = `${el}@${attr}`;
      const adec = partial.get(key);
      const declared = cem?.attrs.get(attr);
      const readAttr = readBy.get(key);
      let astatus;
      let anotes = [];
      if (adec) {
        astatus = 'partial';
        anotes = adec.map(d => `[${d.id}](${REPO_BLOB}plans/qti-decisions.md#${anchorOf(d.id, d.title)})`);
      } else if (declared !== undefined) {
        astatus = declared.startsWith('Not implemented.') ? 'not supported' : 'supported';
      } else if (readAttr) {
        astatus = 'supported';
        anotes = [`read by \`${basename(readAttr.reader)}\``];
      } else astatus = 'not supported';
      if (!earlier.get(el)?.has(attr)) anotes.push('3.0.1 only');
      rows.push({ name: key, status: astatus, notes: anotes.join(', ') });
    }
  }

  // Conformance: Basic and Advanced delivery criteria from the suite at the pin.
  const { criteria } = JSON.parse(read('tools/qti-support/criteria.json'));
  const stories = readStories();
  const storyByName = new Map();
  for (const s of stories) {
    if (!storyByName.has(s.name)) storyByName.set(s.name, []);
    storyByName.get(s.name).push(s);
  }
  const aliasOf = new Map(ALIASES.map(a => [a.from, a.to]));
  const seen = new Set();
  const criterionRows = [];
  for (const c of criteria) {
    if (!['Basic', 'Advanced'].includes(c.profile) || c.capability !== 'DELIVERY') continue;
    const key = `${c.id}|${c.readme}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const ourId = aliasOf.get(c.id) ?? c.id;
    const found = storyByName.get(ourId) ?? [];
    criterionRows.push({
      id: c.id,
      profile: c.profile,
      folder: c.folder,
      readme: c.readme,
      status: found.length ? worst(found.map(s => s.status)) : 'no story',
      story: found.map(s => s.file),
      alias: aliasOf.has(c.id) ? ourId : null
    });
  }
  criterionRows.sort((a, b) => sortByName(a.profile + a.id + a.readme, b.profile + b.id + b.readme));

  const suiteIds = new Set(criteria.map(c => aliasOf.get(c.id) ?? c.id));
  const orphans = stories.filter(s => !suiteIds.has(s.name));
  orphans.sort((a, b) => sortByName(a.name + a.file, b.name + b.file));

  return { rows, criterionRows, orphans, decisions, problems };
};

/**
 * `label` is on every QTI body element and no component reads it; QTI gives it no behaviour a
 * candidate sees, so it is not counted as a gap (it stays "not supported" in the matrix).
 */
const NOT_A_GAP = new Set(['label']);

/**
 * What of each element we do not fully support, decided by the matrix and nothing else:
 *
 * - `partial`: a row a decision in `plans/qti-decisions.md` names in its `Rows:` field, with the
 *   decision (`attribute` is null for a row that names the element itself);
 * - `missing`: an XSD attribute the element does not read: absent from its JSDoc (`@attr`), or there
 *   with a description that starts `Not implemented.` (that description is the `note`).
 *
 * The host docs' badge and notice read this (`.storybook/extensions/partial-tag.ts`,
 * `.storybook/docs/blocks/support-notice.tsx`); `pnpm run qti-support:gaps` prints it. An element
 * with neither is left out.
 */
export const supportGaps = () => {
  const { rows } = buildMatrix();
  const manifest = readManifest();
  const decisions = new Map(readDecisions().map(d => [d.id, d]));
  const gaps = {};
  const of = element => (gaps[element] ??= { partial: [], missing: [] });
  for (const d of decisions.values()) {
    for (const row of d.rows) {
      const [element, attribute = null] = row.split('@');
      const list = of(element).partial;
      let entry = list.find(e => e.attribute === attribute);
      if (!entry) list.push((entry = { attribute, decisions: [] }));
      entry.decisions.push({
        id: d.id,
        title: d.title,
        url: `${REPO_BLOB}plans/qti-decisions.md#${anchorOf(d.id, d.title)}`
      });
    }
  }
  for (const { name, status } of rows) {
    const [element, attribute] = name.split('@');
    if (!attribute || status !== 'not supported' || NOT_A_GAP.has(attribute)) continue;
    const doc = manifest.get(element)?.attrs.get(attribute);
    const note = doc?.startsWith('Not implemented.') ? doc.replace(/^Not implemented\.\s*/, '') || null : null;
    of(element).missing.push({ attribute, note });
  }
  for (const gap of Object.values(gaps)) {
    gap.partial.sort((a, b) => sortByName(a.attribute ?? '', b.attribute ?? ''));
    gap.missing.sort((a, b) => sortByName(a.attribute, b.attribute));
  }
  return gaps;
};

/**
 * The XSD attributes of the elements we register that have no `@attr` line in their class JSDoc
 * (and are not read elsewhere, `read-by.mjs`), as `element@attribute`. The convention
 * (`.claude/rules/qti-spec.md`): every one has a line, a plain description when supported, one that
 * starts `Not implemented.` when not; `qti-support.spec.ts` fails on any.
 */
export const undocumentedAttributes = () => {
  const xsd = readSchema(XSD_REFERENCE);
  const manifest = readManifest();
  const readBy = new Set(READ_BY.map(r => r.node));
  const missing = [];
  for (const [element, attrs] of xsd) {
    const cem = manifest.get(element);
    if (!cem) continue;
    for (const attr of attrs) {
      if (leftOut(attr) || NOT_A_GAP.has(attr) || cem.attrs.has(attr) || readBy.has(`${element}@${attr}`)) continue;
      missing.push(`${element}@${attr}`);
    }
  }
  return missing.sort(sortByName);
};

/* ── The page ───────────────────────────────────────────────────────────────────────────────── */

const cell = text => text.replace(/\|/g, '\\|');
const linkTo = path => `[${path.replace(`${CONFORMANCE}/`, '')}](${REPO_BLOB}${path})`;

export const buildPage = () => {
  const { rows, criterionRows, orphans } = buildMatrix();
  const count = status => rows.filter(r => r.status === status).length;
  const elements = rows.filter(r => !r.name.includes('@'));
  const countCriteria = status => criterionRows.filter(r => r.status === status).length;

  const out = [];
  out.push('---');
  out.push('title: QTI support matrix');
  out.push(
    'description: Every QTI 3 element and attribute, and every Basic and Advanced delivery criterion of the 1EdTech suite, with what this library supports.'
  );
  out.push('---');
  out.push('');
  out.push(
    'Generated by `pnpm run qti-support` from the QTI 3 XSD, the custom-elements manifest, the conformance stories and `plans/qti-decisions.md`. Do not edit this page by hand; the drift check in CI fails when it differs from a fresh run.'
  );
  out.push('');
  out.push('## Elements and attributes');
  out.push('');
  out.push(
    `The XSD is QTI 3.0.1; "3.0.1 only" marks what the 3.0 schema lacks. ${elements.length} elements: ${elements.filter(r => r.status === 'supported').length} supported, ${elements.filter(r => r.status === 'partial').length} partial, ${elements.filter(r => r.status === 'not supported').length} not supported. Attributes listed under a supported or partial element. Left out as the browser's HTML5 and ARIA vocabulary: \`role\`, \`aria-*\`, \`id\`, \`class\`, \`lang\`, \`xml:lang\`, \`xml:base\`, \`dir\` and \`data-*\`.`
  );
  out.push('');
  out.push(
    `Totals: supported ${count('supported')}, partial ${count('partial')}, not supported ${count('not supported')}.`
  );
  out.push('');
  out.push('| Element or attribute | Status | Notes |');
  out.push('| --- | --- | --- |');
  for (const r of rows) out.push(`| \`${r.name}\` | ${r.status} | ${cell(r.notes)} |`);
  out.push('');
  out.push('## Conformance criteria');
  out.push('');
  out.push(
    `Basic and Advanced delivery criteria of the 1EdTech suite at the pinned commit (\`criteria.json\`). Status from the story's tags: \`pass\` runs and has a play function; \`todo\`, \`xfail\` and \`no assert\` are not passing yet; \`no story\` has none. ${criterionRows.length} criteria: ${countCriteria('pass')} pass, ${countCriteria('todo')} todo, ${countCriteria('xfail')} xfail, ${countCriteria('no assert')} no assert, ${countCriteria('no story')} no story.`
  );
  out.push('');
  out.push('| Criterion | Profile | Suite folder | Status | Story |');
  out.push('| --- | --- | --- | --- | --- |');
  for (const c of criterionRows) {
    const id = c.alias ? `${c.id} (story ${c.alias})` : c.id;
    const story = c.story.length ? c.story.map(linkTo).join(', ') : '';
    out.push(`| \`${id}\` | ${c.profile} | ${cell(c.folder)} | ${c.status} | ${story} |`);
  }
  out.push('');
  out.push('## Stories not in the suite at the pin');
  out.push('');
  out.push(
    'Stories whose ID is no Basic or Advanced delivery criterion at the pin. They stay in the repo; see the plan.'
  );
  out.push('');
  out.push('| Story | File |');
  out.push('| --- | --- |');
  for (const s of orphans) out.push(`| \`${s.name}\` | ${linkTo(s.file)} |`);
  out.push('');
  return out.join('\n');
};

/* ── CLI ────────────────────────────────────────────────────────────────────────────────────── */

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv.includes('--gaps')) {
  // `pnpm run qti-support:gaps [tag-prefix]`: what each element misses, one line per element.
  const filter = process.argv.find((arg, i) => i > 1 && !arg.startsWith('--')) ?? '';
  for (const [element, { partial, missing }] of Object.entries(supportGaps()).sort(([a], [b]) => sortByName(a, b))) {
    if (!element.startsWith(filter)) continue;
    const parts = [];
    if (missing.length) parts.push(`missing: ${missing.map(m => m.attribute).join(', ')}`);
    if (partial.length)
      parts.push(
        `partial: ${partial.map(p => `${p.attribute ?? '(element)'} (${p.decisions.map(d => d.id).join(', ')})`).join(', ')}`
      );
    console.log(`${element}  ${parts.join('; ')}`);
  }
} else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { problems } = buildMatrix();
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exitCode = 1;
  } else {
    writeFileSync(join(repoRoot, PAGE_PATH), buildPage());
    console.log(`wrote ${PAGE_PATH}`);
  }
}

export const sha256 = file =>
  createHash('sha256')
    .update(readFileSync(join(repoRoot, file)))
    .digest('hex');
