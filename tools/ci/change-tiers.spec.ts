import { classify, tierOf } from './change-tiers.mjs';

describe('tierOf', () => {
  it.each([
    ['plans/ROADMAP.md', 'none'],
    ['plans/host-migration/citotestuit.md', 'none'],
    ['.changeset/brave-cats.md', 'none'],
    ['README.md', 'none'],
    ['packages/qti-theme/CONTRACT.md', 'none'],
    ['.claude/rules/lit.md', 'none'],
    ['.claude/hooks/guard-git.mjs', 'none'],
    ['.vscode/settings.json', 'none'],
    ['.github/workflows/release.yml', 'none'],
    ['.github/workflows/sync-main-into-next.yml', 'none'],
    ['docs/intro.mdx', 'none'],

    ['apps/site/src/content/docs/guides/feedback.mdx', 'site'],
    ['apps/site/src/content/docs/page.md', 'site'],

    ['packages/qti-test/src/qti-test.stories.ts', 'tests'],
    ['packages/qti-processing/src/match.spec.ts', 'tests'],
    ['packages/qti-test/src/fixtures/test.xml', 'tests'],
    ['public/assets/qti-conformance/item.xml', 'tests'],
    ['apps/e2e/src/stories/helpers.ts', 'tests'],
    ['tools/build/tokens.spec.ts', 'tests'],
    // The specs in tools/host-api read it.
    ['plans/host-api.md', 'tests'],
    // `static` runs the sync script's test.
    ['tools/ci/sync-main-into-next.sh', 'tests'],
    ['tools/ci/sync-main-into-next.test.sh', 'tests'],
    // docs/ holds story files too: skipping the whole folder once skipped their tests.
    ['docs/state.stories.ts', 'tests'],

    ['.github/workflows/ci.yml', 'full'],
    ['.github/actions/setup/action.yml', 'full'],
    ['tools/ci/change-tiers.mjs', 'full'],
    ['packages/qti-test/src/qti-test.ts', 'full'],
    // `package` checks the API report against the build: `*.md`, but not docs.
    ['packages/qti-base/api/base.api.md', 'full'],
    ['packages/interactions/core/api/interactions-core.api.md', 'full'],
    ['pnpm-lock.yaml', 'full'],
    ['vitest.config.ts', 'full'],
    ['something/new.txt', 'full']
  ])('%s is %s', (path, tier) => {
    expect(tierOf(path)).toBe(tier);
  });
});

describe('classify', () => {
  it('runs nothing for plans, and nothing at all for an empty diff', () => {
    expect(classify(['plans/ROADMAP.md'])).toEqual({
      tier: 'none',
      static: false,
      package: false,
      test: false,
      tokens: false,
      changesets: false
    });
    expect(classify([]).tier).toBe('none');
  });

  it('checks a changeset that changes, even when nothing else runs', () => {
    expect(classify(['.changeset/brave-cats.md'])).toMatchObject({ tier: 'none', changesets: true });
  });

  it('lints and builds a site change, without tests', () => {
    expect(classify(['apps/site/src/content/docs/guides/feedback.mdx', 'plans/x.md'])).toMatchObject({
      tier: 'site',
      static: true,
      package: true,
      test: false
    });
  });

  it('lints and tests a story change, without packaging', () => {
    expect(classify(['packages/qti-test/src/qti-test.stories.ts', 'apps/site/x.mdx'])).toMatchObject({
      tier: 'tests',
      static: true,
      package: false,
      test: true,
      changesets: false
    });
  });

  it('runs everything once any path is code', () => {
    expect(classify(['plans/x.md', 'docs/state.stories.ts', 'packages/qti-test/src/qti-test.ts'])).toEqual({
      tier: 'full',
      static: true,
      package: true,
      test: true,
      tokens: false,
      changesets: true
    });
  });

  it('checks the token tables when a docs-only change edits one', () => {
    expect(classify(['packages/qti-theme/CONTRACT.md', 'plans/x.md'])).toMatchObject({
      tier: 'none',
      static: false,
      tokens: true
    });
  });

  it('leaves the token check to lint whenever static runs', () => {
    expect(classify(['packages/qti-theme/CONTRACT.md', 'apps/site/src/content/docs/guides/styling.mdx'])).toMatchObject(
      {
        static: true,
        tokens: false
      }
    );
    expect(classify(['packages/qti-theme/src/tokens/qc.tokens.json'])).toMatchObject({ static: true, tokens: false });
  });
});
