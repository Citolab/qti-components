import { readFileSync } from 'fs';
import { resolve } from 'path';

import { isPlanned, repoRoot } from './host-api-members';

/**
 * The API reference on the docs site (roadmap 5 phase 25, D3), built from `plans/host-api.md` and
 * the custom-elements manifest each time the site builds; nothing generated is committed.
 *
 * - `host-api.md` decides what is public, how it is grouped, its type and the prose around it.
 *   Plan notes in it are HTML comments, which never reach the site.
 * - The text of a member is its JSDoc, read from the manifest. A member that is not built yet (a
 *   `not built` gap, see `GAPS`) shows the text of `host-api.md`, marked as planned. So does the
 *   item you get from `item(id)`: `qti-assessment-item` is a QTI element, whose members other than
 *   its QTI attributes the manifest leaves out on purpose (`tools/cem/public-members-plugin.mjs`).
 * - `problems` lists what keeps a page from being right: a built member without JSDoc, or a plan
 *   note or a link into the repo in what would be published. The site build and
 *   `host-api-reference.spec.ts` fail on any.
 */

/** One page of the reference: which sections of host-api.md it shows, under which headings. */
type PageSpec = {
  slug: string;
  title: string;
  description: string;
  sections: {
    /** The heading in host-api.md, without the `#`s. */
    from: string;
    /** The heading on the page; none for the page's opening text. */
    heading?: string;
    /** Whose members the section's tables list: the gap id's first word. */
    owner?: 'qti-test' | 'qti-item' | 'item';
    /** For a table that stays a table: whose members its first column names, to mark the planned ones. */
    marksPlannedOf?: 'qti-test';
  }[];
};

export const PAGES: PageSpec[] = [
  {
    slug: 'overview',
    title: 'The host API',
    description: 'What a host may use, change and rely on: the elements you talk to, and the rules.',
    sections: [{ from: 'The rule' }, { from: 'What you may and may not do', heading: 'What you may and may not do' }]
  },
  {
    slug: 'qti-test',
    title: '<qti-test>',
    description: 'The element a host talks to for a whole test: its properties, methods and events.',
    sections: [
      { from: '`<qti-test>` properties and attributes', heading: 'Properties and attributes', owner: 'qti-test' },
      { from: '`<qti-test>` methods', heading: 'Methods', owner: 'qti-test' },
      {
        from: 'The item you get from `item(id)` (and from `qti-item.item`)',
        heading: 'The item you get from item(id)',
        owner: 'item'
      },
      { from: '`<qti-test>` events you listen to', heading: 'Events you listen to', owner: 'qti-test' },
      { from: '`<qti-test>` events you send', heading: 'Events plugins send', owner: 'qti-test' },
      { from: 'Hooks', heading: 'Hooks', marksPlannedOf: 'qti-test' },
      { from: 'Delivery options', heading: 'Delivery options', owner: 'qti-test' }
    ]
  },
  {
    slug: 'qti-item',
    title: '<qti-item>',
    description: 'The element a host talks to for one item on its own: the same shape as <qti-test>.',
    sections: [
      { from: '`<qti-item>`: one item on its own' },
      { from: '`<qti-item>` properties and attributes', heading: 'Properties and attributes', owner: 'qti-item' },
      { from: '`<qti-item>` methods', heading: 'Methods', owner: 'qti-item' },
      { from: '`<qti-item>` events you listen to', heading: 'Events you listen to', owner: 'qti-item' },
      { from: '`<qti-item>` events you send', heading: 'Events plugins send', owner: 'qti-item' }
    ]
  },
  {
    slug: 'placement',
    title: 'Placement elements and item templates',
    description: 'Where the item renders, and markup repeated in every item of a test.',
    sections: [
      { from: 'Placement elements', heading: 'Placement elements' },
      { from: '`<template item-ref>` in `<qti-test>`', heading: '`<template item-ref>` in `<qti-test>`' }
    ]
  },
  {
    slug: 'test-stamp',
    title: '<test-stamp>',
    description: 'Markup that renders from the state of the test, without code.',
    sections: [{ from: '`<test-stamp>` (`@qti-components/extended`)' }]
  },
  {
    slug: 'plugins',
    title: 'Test plugins',
    description: 'The ready-made controls a host places in a test: what each one is, and where it comes from.',
    sections: [
      { from: 'Test plugins' },
      { from: '`<test-lock>` (`@qti-components/extended`)', heading: '`<test-lock>`' }
    ]
  },
  {
    slug: 'styling',
    title: 'Styling',
    description: 'What a host may style, how, and the --qc-* variables.',
    sections: [
      { from: 'Styling' },
      { from: 'What we promise', heading: 'What we promise' },
      { from: '`--qc-*` variables', heading: 'The --qc-* variables' }
    ]
  },
  {
    slug: 'types',
    title: 'Types and helpers',
    description: 'The types and helper functions a host imports, and what to extend.',
    sections: [
      { from: 'Types and helpers' },
      { from: 'Helpers', heading: 'Helpers' },
      { from: 'Types', heading: 'Types' },
      { from: 'Types that public signatures use', heading: 'Types that public signatures use' },
      { from: 'The theme', heading: 'The theme' },
      { from: 'Extending', heading: 'Extending' },
      { from: 'Experimental packages', heading: 'Experimental packages' }
    ]
  },
  {
    slug: 'removed',
    title: 'Removed in 10.0',
    description: 'Every name 10.0 removed, and what to use instead.',
    sections: [{ from: 'Removed in 10.0' }]
  }
];

/** The element each owner's members are documented on; none: the text stays host-api.md's. */
const OWNER_TAG: Record<string, string | undefined> = { 'qti-test': 'qti-test', 'qti-item': 'qti-item' };

/** Headers of the column that holds a member's text: replaced by its JSDoc. */
const TEXT_COLUMNS = new Set(['What it is', 'What it does', 'When']);

/** Plan notes that must not reach the site: the roadmap, the decision log, the hosts. */
const PLAN_NOTE =
  /\bdecided \d{4}|\b\d{4}-\d{2}-\d{2}\b|\b(?:roadmap|phase) \d|\bQ-\d+|(?<=[\s(,])#\d+\b|CONTRACT §|host-api-decisions|host-migration|\bCitoTestUit\b|\bExamenkompas\b/;

/** A markdown link that is not absolute: it points into the repo, which the site does not have. */
const REPO_LINK = /\]\((?!https?:|\/|#)[^)]*\)/;

type ManifestMember = { name: string; kind?: string; description?: string; privacy?: string };
type ManifestAttribute = { name: string; fieldName?: string; description?: string };
type ManifestEvent = { name: string; description?: string };
type Declaration = {
  tagName?: string;
  description?: string;
  members?: ManifestMember[];
  attributes?: ManifestAttribute[];
  events?: ManifestEvent[];
};
export type Manifest = { modules: { path: string; declarations?: Declaration[] }[] };

export type ReferenceMember = {
  /** `owner name`, as in `GAPS`: `qti-test startAt`. */
  id: string;
  owner: string;
  /** The first column's name, and the second's when that is a name too (the attribute). */
  names: string[];
  /** The first column as written, with a method's arguments: `navigateTo(type, id?)`. */
  label: string;
  page: string;
  section: string;
  /** The type column of host-api.md, when the table has one. */
  type?: string;
  /** The JSDoc, or host-api.md's text for a planned member. */
  description?: string;
  planned: boolean;
};

export type Reference = {
  pages: { slug: string; title: string; description: string; body: string }[];
  members: ReferenceMember[];
  problems: string[];
};

/** The two sources, read from the repo; `root` for a caller bundled away from this file (the site). */
export const readHostApi = (root = repoRoot) => readFileSync(resolve(root, 'plans/host-api.md'), 'utf8');
export const readManifest = (root = repoRoot): Manifest =>
  JSON.parse(readFileSync(resolve(root, 'custom-elements.json'), 'utf8')) as Manifest;

/** A section's own text: from its heading to the next heading, HTML comments taken out. */
function sectionText(hostApi: string, heading: string): string {
  const lines = hostApi.split('\n');
  const start = lines.findIndex(line => /^#{2,3} /.test(line) && line.replace(/^#+ /, '') === heading);
  if (start === -1) throw new Error(`host-api.md has no section "${heading}"`);
  const end = lines.findIndex((line, index) => index > start && /^#{2,3} /.test(line));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/ {2,}(?=\S)/g, ' ')
    .trim();
}

/** The cells of a table row, split on the pipes that are not escaped. */
const cellsOf = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(cell => cell.trim());

const rowOf = (cells: string[]) => `| ${cells.join(' | ')} |`;

/** `navigateTo(type, id?)` → `navigateTo`; `item` (getter) → `item`; `` `<template>` `` → none. */
function nameIn(cell: string): string | undefined {
  const code = /`([^`]+)`/.exec(cell)?.[1];
  if (!code || code.startsWith('<') || code === '—') return undefined;
  return code.replace(/\(.*$/, '').trim();
}

/** Every declaration of a tag, the core's before the corrections package's. */
function declarationsOf(manifest: Manifest, tag: string): Declaration[] {
  return manifest.modules
    .flatMap(module => (module.declarations ?? []).map(declaration => ({ declaration, path: module.path })))
    .filter(({ declaration }) => declaration.tagName === tag)
    .sort((a, b) => Number(a.path.includes('corrections')) - Number(b.path.includes('corrections')))
    .map(({ declaration }) => declaration);
}

/** The JSDoc of a member, attribute or event with one of these names, on a tag. */
function jsdocOf(manifest: Manifest, tag: string, names: string[]): string | undefined {
  for (const declaration of declarationsOf(manifest, tag)) {
    const candidates = [
      ...(declaration.members ?? []).filter(member => member.privacy !== 'private' && member.privacy !== 'protected'),
      ...(declaration.attributes ?? []),
      ...(declaration.events ?? [])
    ];
    const found = candidates.find(candidate => names.includes(candidate.name) && candidate.description?.trim());
    if (found) return found.description!.trim();
  }
  return undefined;
}

/** Marks a member that is not built yet; styled by the site (`apps/site/src/styles/api.css`). */
const PLANNED_BADGE = '<span class="api-planned">planned</span>';

/** A cell's text out of its table: its escaped pipes plain again. */
const unescape = (cell: string) => cell.replace(/\\\|/g, '|');

/**
 * One table of a section. A table of the owner's members becomes a heading per member: its name,
 * a line with the other columns (attribute, type, `detail`, …) and its text as paragraphs, which
 * the JSDoc of a member is too long for a table cell to hold. Any other table stays a table. The
 * Now column is host-api.md's own and never published.
 */
function transformTable(
  table: string[],
  context: {
    manifest: Manifest;
    owner?: PageSpec['sections'][number]['owner'];
    marksPlannedOf?: PageSpec['sections'][number]['marksPlannedOf'];
    page: string;
    section: string;
  },
  members: ReferenceMember[],
  problems: string[]
): string[] {
  const header = cellsOf(table[0]);
  const keep = header.map((cell, index) => (cell === 'Now' ? -1 : index)).filter(index => index !== -1);
  const pick = (cells: string[]) => keep.map(index => cells[index] ?? '');
  const { owner, marksPlannedOf } = context;
  const marked = (cells: string[]) => {
    const name = marksPlannedOf && nameIn(cells[0]);
    return name && isPlanned(`${marksPlannedOf} ${name}`) ? [`${PLANNED_BADGE} ${cells[0]}`, ...cells.slice(1)] : cells;
  };
  if (!owner)
    return [
      rowOf(pick(header)),
      rowOf(pick(cellsOf(table[1]))),
      ...table.slice(2).map(row => rowOf(pick(marked(cellsOf(row)))))
    ];

  const textColumn = header.findIndex(cell => TEXT_COLUMNS.has(cell));
  const typeColumn = header.findIndex(cell => ['Type', 'Returns', '`detail`', 'Values'].includes(cell));
  // A second column of names: the attribute next to a property, or the property next to an attribute.
  const secondIsName = /^(Attribute|Property)/.test(header[1] ?? '');
  const metaColumns = keep.filter(index => index !== 0 && index !== textColumn);
  const out: string[] = [];

  for (const row of table.slice(2)) {
    // A short row (a trailing cell left out) still gets every column.
    const cells = Object.assign(new Array(header.length).fill(''), cellsOf(row)) as string[];
    const first = nameIn(cells[0]);
    const second = secondIsName ? nameIn(cells[1] ?? '') : undefined;
    const names = first ? (second && second !== first ? [first, second] : [first]) : [];
    // The delivery options table lists the attribute first; the gap ids use the property.
    const id = `${owner} ${header[0] === 'Attribute' && second ? second : (first ?? cells[0])}`;
    const planned = isPlanned(id) || names.some(name => isPlanned(`${owner} ${name}`));
    const original = textColumn === -1 ? undefined : unescape(cells[textColumn]);
    let description = original;
    const tag = OWNER_TAG[owner];
    if (first && textColumn !== -1 && !planned && tag) {
      const jsdoc = jsdocOf(context.manifest, tag, names);
      if (jsdoc) description = jsdoc;
      else problems.push(`${id}: no JSDoc in the custom-elements manifest (on <${tag}>)`);
    }
    const meta = metaColumns
      .filter(index => cells[index] && cells[index] !== '—')
      .map(index => `${header[index]}: ${unescape(cells[index])}`);
    out.push(`### ${unescape(cells[0])}`, '');
    if (planned || meta.length)
      out.push([planned ? PLANNED_BADGE : '', meta.join(' · ')].filter(Boolean).join(' '), '');
    if (description) out.push(description, '');
    if (first) {
      members.push({
        id,
        owner,
        names,
        label: unescape(cells[0]).replace(/`/g, ''),
        page: context.page,
        section: context.section,
        type: typeColumn === -1 || !cells[typeColumn] ? undefined : unescape(cells[typeColumn]).replace(/`/g, ''),
        description,
        planned
      });
    }
  }
  return out;
}

/** A section's text with its tables transformed; prose and code pass through. */
function transformSection(
  text: string,
  context: Parameters<typeof transformTable>[1],
  members: ReferenceMember[],
  problems: string[]
): string {
  const lines = text.split('\n');
  const out: string[] = [];
  let inCode = false;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (line.startsWith('```')) inCode = !inCode;
    if (!inCode && line.startsWith('|')) {
      const table: string[] = [];
      while (index < lines.length && lines[index].startsWith('|')) table.push(lines[index++]);
      index--;
      out.push(...transformTable(table, context, members, problems));
      continue;
    }
    out.push(line);
  }
  return out.join('\n');
}

export function buildReference(hostApi = readHostApi(), manifest = readManifest()): Reference {
  const members: ReferenceMember[] = [];
  const problems: string[] = [];
  const pages = PAGES.map(page => {
    const parts = page.sections.map(section => {
      const text = transformSection(
        sectionText(hostApi, section.from),
        {
          manifest,
          owner: section.owner,
          marksPlannedOf: section.marksPlannedOf,
          page: page.slug,
          section: section.heading ?? page.title
        },
        members,
        problems
      );
      return section.heading ? `## ${section.heading}\n\n${text}` : text;
    });
    const body = parts.join('\n\n');
    // Published text only: code blocks are copied as written.
    body
      .replace(/```[\s\S]*?```/g, '')
      .split('\n')
      .forEach(line => {
        const note = PLAN_NOTE.exec(line)?.[0];
        if (note) problems.push(`${page.slug}: a plan note ("${note}") in published text: ${line.slice(0, 120)}`);
        const link = REPO_LINK.exec(line)?.[0];
        if (link) problems.push(`${page.slug}: a link into the repo (${link}): ${line.slice(0, 120)}`);
      });
    return { slug: page.slug, title: page.title, description: page.description, body };
  });
  return { pages, members, problems };
}

/** `host-api.json`: every member of the reference, for tools and LLMs. */
export const hostApiJson = (reference: Reference) => JSON.stringify({ members: reference.members }, null, 2);
