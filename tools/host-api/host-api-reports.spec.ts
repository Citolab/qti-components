import { readdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

import { describe, expect, it } from 'vitest';

import { membersOf, repoRoot } from './host-api-members';

/**
 * Every name an API report (`api/*.api.md`, `pnpm run api`) shows as `@public` is one
 * `plans/host-api.md` lists: anything else is `@internal` (roadmap 5 phase 10). Classes are left
 * out at the top level: every element class is public as a type (host-api.md → Types and helpers);
 * which of their members are public is a separate check.
 *
 * `UNLISTED` holds the public names host-api.md does not list today, each with why. It only
 * shrinks: tag the name `@internal`, or list it on the page.
 */
const UNLISTED: Record<string, string> = {};

const hostApi = readFileSync(resolve(repoRoot, 'plans/host-api.md'), 'utf8');

/** The rows of a section's tables, up to the next heading of the same or a higher level. */
function rowsOf(heading: string): string[] {
  const lines = hostApi.split('\n');
  const start = lines.findIndex(line => /^#{2,3} /.test(line) && line.replace(/^#+ /, '') === heading);
  if (start === -1) throw new Error(`host-api.md has no section "${heading}"`);
  const rows: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{2,3} /.test(line)) break;
    if (line.startsWith('| `') || line.startsWith('| ')) rows.push(line);
  }
  return rows;
}

/** The identifiers in backticks in a piece of text: `qtiTransformItem()` → `qtiTransformItem`. */
const namesIn = (text: string) => [...text.matchAll(/`([A-Za-z_$][\w$]*)/g)].map(([, name]) => name);

/** Every name host-api.md lists: its members, and the names in the type and helper tables. */
function listedNames(): Set<string> {
  const names = new Set(membersOf(hostApi).flatMap(member => member.names));
  for (const heading of ['Helpers', 'Types', 'The theme']) {
    for (const row of rowsOf(heading)) namesIn(row.split('|')[1] ?? '').forEach(name => names.add(name));
  }
  for (const row of rowsOf('Types that public signatures use')) {
    namesIn(row.split('|')[2] ?? '').forEach(name => names.add(name));
  }
  for (const row of rowsOf('Extending')) namesIn(row.split('|')[2] ?? '').forEach(name => names.add(name));
  return names;
}

type Declaration = { report: string; kind: string; name: string };

const DECLARATION =
  /^\/\/ @public[^\n]*\n(?:\/\/ [^\n]*\n)*(?:export )?(?:declare )?(?:abstract )?(class|const|function|type|interface|enum|let|namespace) (\w+)/gm;

/** Every API report, by repo path. */
function reports(): string[] {
  const roots = ['packages', 'packages/interactions'];
  return roots.flatMap(root =>
    readdirSync(resolve(repoRoot, root), { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .flatMap(entry => {
        const dir = `${root}/${entry.name}/api`;
        try {
          return readdirSync(resolve(repoRoot, dir))
            .filter(file => file.endsWith('.api.md'))
            .map(file => `${dir}/${file}`);
        } catch {
          return [];
        }
      })
  );
}

function publicDeclarations(): Declaration[] {
  return reports().flatMap(report =>
    [...readFileSync(resolve(repoRoot, report), 'utf8').matchAll(DECLARATION)].map(([, kind, name]) => ({
      report,
      kind,
      name
    }))
  );
}

describe('the API reports against host-api.md', () => {
  const listed = listedNames();
  const unlisted = publicDeclarations()
    .filter(d => d.kind !== 'class' && !listed.has(d.name))
    .map(d => `${d.report}: ${d.name}`);

  it('finds the reports and the names the page lists', () => {
    expect(reports().length).toBeGreaterThan(30);
    expect(listed).toContain('qtiTransformItem');
    expect(listed).toContain('ComputedContext');
    expect(listed).toContain('BaseType');
  });

  it('shows as @public only what host-api.md lists', () => {
    expect(unlisted.filter(entry => !(entry.split(': ')[1] in UNLISTED))).toEqual([]);
  });

  it('lists a name as unlisted only while it is', () => {
    const names = new Set(unlisted.map(entry => entry.split(': ')[1]));
    expect(Object.keys(UNLISTED).filter(name => !names.has(name))).toEqual([]);
  });
});
