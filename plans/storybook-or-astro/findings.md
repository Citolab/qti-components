# Storybook or Astro for the host docs: findings of the spike

2026-12-16. Built on the branch `spike/host-storybook` and merged into `next`. **Not decided**: the
user keeps the choice open, and it is not on the roadmap. Screenshots are next to this file.

## Answer

Storybook can serve as the host documentation. The docs version runs, builds to a static site, and
holds the guides, the API reference, the QTI support matrix and a page per interaction. It is 104
index entries out of the lab's 1219, and every one of them is in the lab too.

It does not have to be the only one. Most of the work sits in the JSDoc, the generators and the
stories, so the Astro site can use it as well. The choice between
the two is still open.

## What it shows

| Group        | Pages                           | Where the text comes from                                        |
| ------------ | ------------------------------- | ---------------------------------------------------------------- |
| Guides       | Getting started, Build a player | MDX in the repo                                                  |
| Guides       | Theming, State                  | the Astro site's own `.mdx`, under a live demo                   |
| Reference    | Host API, qti-test, Hooks       | generated: `plans/host-api.md` + JSDoc                           |
| Reference    | QTI support                     | generated: XSD + manifest + `qti-decisions.md`                   |
| Interactions | one page each                   | class JSDoc, the stories as examples, a generated support notice |

Left out: conformance and regression stories, the `stories/` scenario files, `qti-item`, building
blocks, elements, plugin pages and the custom interaction.

## What worked

- **A second config folder is enough.** `.storybook/docs/` spreads the lab's config and has its own
  `stories` list. `pnpm run storybook:docs`, port 6008.
- **Which files decides what hosts see**, not a tag per story. `!dev` in the docs preview turns
  stories into examples on their component's page.
- **A strict subset, guarded.** `.storybook/docs/docs-subset.spec.ts` (node project) fails when the
  docs version picks up a file the lab does not have.
- **JSDoc as the single text.** One description per interaction, in the class; the stories'
  duplicates are gone.
- **The "Partial" badge and the notice are generated**, from the same gaps as the support matrix.
  Nothing is tagged by hand.
- **Branding is one file**, `.storybook/docs/manager.ts`.

## What Storybook could not do, or not well

- **Dark mode**: the sidebar follows the system, the docs pages stay white.
- **The browser tab** still says "Storybook".
- **No link check.** The Astro build fails on a broken internal link; here nobody notices.
- **No versions and no `llms.txt`** were tried (site plan D2 and D4).
- **MDX comments** are mangled by Prettier, so the MDX has none.
- **The running server can get stuck.** After the commit hook ran, both dev servers answered
  `index.json` with a 500 ("Could not parse import/exports with acorn") for files that had not
  changed. Fresh builds of the same commit were clean. The cause was not found; a restart fixed
  it.

## Differs from the brief

- **The lab did change**, at the user's request: the Partial badge replaced Stable, and it now shows
  the reference pages, the notices, and a docs page for every interaction.
- **No full attribute table on an interaction page.** The notice names only what is partial or
  missing; the full table is on the QTI support page, with search and filter.

## What Astro can reuse

- As is: all JSDoc, `tools/host-api/host-api-reference.ts` (already used there),
  `tools/qti-support/generate.mjs` with `supportGaps()`.
- With a small rewrite: the notice and the support matrix. They are React blocks on generated data.
- Not tried: the stories as live examples in Astro (`composeStories`). This is the main thing
  Storybook gives for free.

## To decide

**Storybook, Astro, or both?** `.claude/rules/docs.md` says prose lives on the Astro site and that
`docs/*.mdx` moves there in phase 16. This spike went the other way, so one of the two has to change.
With both, the Theming and State pages show a way to keep one text.

## Dropping the docs version

Delete `.storybook/docs/` and the `storybook:docs` script in `package.json`. Nothing else uses them.
Checked on 2026-12-16 by taking both away: the lab builds with the same index (1219 entries), eslint
and the node specs pass, and there are no new type errors.

What then stays, because the lab uses it too: the JSDoc, the generators (`tools/`), the Partial badge
and the notice, the pages in `docs/reference/`, and the Theming and State pages.

## Loose ends

- PCI differs from QTI 3 in several places: https://github.com/Citolab/qti-components/issues/602.
- `docs/public-api.mdx` (lab only, hand-written) overlaps the generated Host API page.
- The Host API overview still mentions `qti-item`, which the docs version leaves out.
- The `qti-test` class JSDoc is long and needs an edit.

## Checks

- Docs Storybook, lab Storybook and the Astro site (45 pages, with its type and link checks): all build.
- Lint: clean. Visual regression: 17 of 17.
- Full suite (`pnpm run test`): 3139 passed, none failed, 4 marked to do (466 test files, 28 skipped).
- Once, a static build failed while copying the assets (`EEXIST`); six builds after it passed.
- Two type errors in `.storybook/manager.ts` and two in `basetype-string-vocabulary.stories.ts`,
  all older than this work.
