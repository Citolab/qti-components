/**
 * The library is tested through its public API, not through a host: no story title, story name,
 * `describe`, `it` or `test` names a host (roadmap 5 phase 26 B5). A host's flows are pages in
 * qti-player, which runs them against every package PR (`host-flows` in `pr-preview.yml`).
 *
 * A host may still be named in a comment, as the origin of a test, and a theme preset keeps its
 * brand's name: this reads names only.
 */
const sources = import.meta.glob(
  [
    '/packages/**/*.{stories,spec,test}.ts',
    '/apps/**/*.{stories,spec,test}.ts',
    '/docs/**/*.stories.ts',
    '/tools/**/*.spec.ts',
    '!/apps/site/**',
    '!/**/node_modules/**',
    '!/**/dist/**',
    // This file lists the names it looks for.
    '!/tools/testing/host-neutral-names.spec.ts'
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

/** The hosts that use the library today (plans/host-migration/), and the products they ship as. */
const HOST = /kennisnet|wikiwijs|citotestuit|checkmate|examenkompas|peiling|classroomready/i;

/** A string literal at the start of an argument list or after `title:` / `name:`. */
const NAMED = [
  /\btitle:\s*(['"`])((?:(?!\1).)*)\1/g,
  /\bname:\s*(['"`])((?:(?!\1).)*)\1/g,
  /\b(?:describe|it|test)(?:\.(?:each\([^)]*\)|todo|skip|only|concurrent))?\(\s*(['"`])((?:(?!\1).)*)\1/g
];

/** `export const KennisnetFlow: Story` becomes the story name "Kennisnet Flow". */
const STORY_EXPORT = /^export const (\w+)\s*(?::\s*Story\w*)?\s*=/gm;

describe('no host in a test or story name', () => {
  it('finds the sources', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(100);
  });

  it('names behaviour, not a host', () => {
    const named: string[] = [];
    for (const [file, text] of Object.entries(sources)) {
      for (const pattern of NAMED)
        for (const [, , name] of text.matchAll(pattern)) if (HOST.test(name)) named.push(`${file}: "${name}"`);
      if (file.endsWith('.stories.ts'))
        for (const [, name] of text.matchAll(STORY_EXPORT)) if (HOST.test(name)) named.push(`${file}: export ${name}`);
    }
    expect(named, 'name these after what they test; a host goes in a comment as the origin').toEqual([]);
  });
});
