// Which CI jobs a change needs. classify-changes.mjs runs this in ci.yml's `changes` job.
//
// Every changed path falls in one tier; the change gets the highest tier any of its paths reaches.
//
//   none   CI cannot test it: plans (not host-api.md), markdown, changesets, editor and agent
//          config, issue templates, and the workflows that only run after a merge.
//   site   apps/site: lint, and the build (which runs `astro check`) is the check. The tests do
//          not read it.
//   tests  stories, specs and their fixtures: lint and run the tests. They never reach `dist`
//          (packages publish only `dist`, and every package tsconfig excludes them), so there is
//          nothing to package.
//   full   everything else, also `ci.yml`, `.github/actions/` and these scripts: only a full run
//          tests an edit to CI itself. A path nobody listed lands here, so a new kind of file is
//          tested until someone decides otherwise.
//
// The first matching rule wins, so the order matters.

/** @type {Array<[RegExp, 'none' | 'site' | 'tests' | 'full']>} */
const RULES = [
  // CI itself first: these must never fall through to a cheaper rule below.
  [/^\.github\/workflows\/ci\.yml$/, 'full'],
  [/^\.github\/actions\//, 'full'],
  [/^tools\/ci\/(change-tiers|classify-changes)\.mjs$/, 'full'],

  // Before `*.md`: a markdown page of the site is still a page the build checks.
  [/^apps\/site\//, 'site'],

  // Before `*.md`: an API report is what the `package` job compares the built `.d.ts` with.
  [/^packages\/(.+\/)?api\/[^/]+\.api\.md$/, 'full'],

  // Before `plans/`: the specs in tools/host-api read it. A plans-only change is pushed straight to
  // next (CLAUDE.md), so this push is where they catch a row with no story or member.
  [/^plans\/host-api\.md$/, 'tests'],
  [/^plans\//, 'none'],
  [/^\.changeset\//, 'none'],
  [/\.md$/, 'none'],
  [/^\.(claude|vscode|husky)\//, 'none'],
  [/^\.github\/(ISSUE_TEMPLATE|skills)\//, 'none'],
  [/^\.github\/workflows\/(release|deploy-site|pr-preview|sync-main-into-next)\.yml$/, 'none'],
  // Storybook docs pages. Storybook itself is not built in CI.
  [/^docs\/.*\.mdx$/, 'none'],

  // The `static` job runs the sync script's test, so the script and its test are tested code.
  [/^tools\/ci\/sync-main-into-next(\.test)?\.sh$/, 'tests'],
  [/\.(stories\.tsx?|spec\.ts|test\.ts)$/, 'tests'],
  [/(^|\/)fixtures\//, 'tests'],
  [/^public\/assets\//, 'tests'],
  [/^apps\/e2e\//, 'tests'],
  // The story files of the Storybook docs and the helpers they import.
  [/^docs\//, 'tests']
];

const RANK = { none: 0, site: 1, tests: 2, full: 3 };

// What `pnpm run tokens:check` (tools/build/tokens.mjs) reads and compares: the source, the script,
// and the generated regions. `static` runs the same check through `pnpm run lint`, so the `tokens`
// job is only needed when `static` does not run: in practice a hand edit of the CONTRACT.md table,
// which counts as docs.
const TOKEN_FILES = [
  'packages/qti-theme/src/tokens/qc.tokens.json',
  'tools/build/tokens.mjs',
  'packages/qti-theme/src/styles/qti-theme/qti-variables.css',
  'packages/qti-theme/CONTRACT.md',
  'apps/site/src/content/docs/guides/styling.mdx'
];

/** @param {string} path */
export function tierOf(path) {
  for (const [pattern, tier] of RULES) {
    if (pattern.test(path)) return tier;
  }
  return 'full';
}

/**
 * @param {string[]} paths the changed paths, repo-relative
 * @returns {{ tier: string, static: boolean, package: boolean, test: boolean, tokens: boolean, changesets: boolean }}
 */
export function classify(paths) {
  let tier = 'none';
  for (const path of paths) {
    const own = tierOf(path);
    if (RANK[own] > RANK[tier]) tier = own;
  }
  const lint = tier !== 'none';
  return {
    tier,
    static: lint,
    package: tier === 'full' || tier === 'site',
    test: tier === 'full' || tier === 'tests',
    tokens: !lint && paths.some(path => TOKEN_FILES.includes(path)),
    // Code that changes may need a changeset; a changeset that changes may leave the umbrella
    // unbumped.
    changesets: tier === 'full' || paths.some(path => path.startsWith('.changeset/'))
  };
}
