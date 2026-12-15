# The docs site: versions, the API reference, and keeping it in sync

Plan for [qti-components.citolab.nl](https://qti-components.citolab.nl/) (`apps/site`, Starlight).
Roadmap 5 phase 25 builds it; phase 16 (prose out of Storybook) follows in 10.x. Proposed
2026-12-14; the design direction (D5) is still the user's to choose.

## Where it stands (2026-12-14)

- **The live site documents 9.x.** `deploy-site.yml` builds `main` and runs only after a stable
  release; prereleases are skipped on purpose. So the hosts testing `10.0.0-next.x` (Kennisnet,
  CitoTestUit, QTI-Editor, Examenkompas) have no docs online that match what they run; the content
  on `next` already describes 10 (`src` on `qti-test`, `test-url` deprecated).
- **When 5·11 merges `next` into `main`, the 9.x docs are gone**, unless something keeps them.
- Starlight `^0.30.6` (old), the default look plus a green home page, 41 pages, no API reference,
  no `llms.txt` (issue #252). (`astro check` was already a CI gate: the site's `build` script runs
  it, and CI's `package` job builds every workspace package, the site too, on any site change.)
- **D1 done (2026-12-15):** Astro 7.5, Starlight 0.43, `starlight-links-validator` fails the build
  on a broken internal link or anchor in a page. Current Starlight has no versions of its own; the
  community `starlight-versions` plugin snapshots the docs into the repo, the approach rejected
  below, so D2 builds from the lanes as proposed. For D2: the pages link with absolute paths
  (`/qti-test/…`), which Starlight does not prefix with a `base`, so `/next/` needs them rewritten
  (or made relative, which the link check then has to accept).
- `host-api.md` was 1985 lines: the reference sections (the surface), then the Decided log and
  Open decisions (our reasoning), split off into `host-api-decisions.md` on 2026-12-14. `tools/host-api/host-api-members.ts` already
  parses the reference sections, and the CEM (`custom-elements.json`) has every element's JSDoc.

## What the site is

One site per major version, each the docs of what is published on npm for that major:

| Section     | What                                                                          | Source                                     |
| ----------- | ----------------------------------------------------------------------------- | ------------------------------------------ |
| Start       | hello world, quick start, the Getting started test live                       | written                                    |
| Guides      | one task per page (build a player, feedback, persist and restore, theming, …) | written                                    |
| **API**     | one page per host element, plus events, hooks, tokens, types, helpers         | **generated**: `host-api.md` + CEM         |
| Elements    | the interactions and QTI elements, each with a live demo                      | written, the tables generated from the CEM |
| QTI support | the support matrix; "How we read QTI"                                         | generated (phase 17; `qti-decisions.md`)   |
| Upgrading   | 9 → 10: what was renamed, removed or changed, for any host                    | generated from "Deprecated names" + log    |
| For LLMs    | `llms.txt`, `llms-full.txt`, a `.md` of every page, `host-api.json`           | generated at build                         |

Not published: `host-api-decisions.md`, the Decided log and Open decisions (the reference links to the
decision where a reader needs the why), and `plans/host-migration/*` (they name hosts).

## Decisions proposed

1. **A docs version per major, not per release.** The host API is per major and a minor only adds;
   a member added in a minor says "since 10.2" on its row. Paths: `/` the current stable major,
   `/next/` the next lane (prerelease banner), `/9.x/` and older frozen.
2. **Built from the lanes, one Pages artifact.** The deploy builds `main` into `/`, `next` into
   `/next/`, and each frozen major from its last tag, each with its own Astro `base`, and merges
   them; a `versions.json` feeds a switcher in the header. `/` redeploys on a stable release,
   `/next/` on every prerelease, so a page always matches a published version. Rejected: a plugin
   that snapshots the docs into versioned folders in the repo (the copies drift and double every
   edit); D1 checks what current Starlight offers before this is final.
3. **The API reference is generated, never written.** `host-api.md` says what is public, the CEM
   says how it is typed and described (JSDoc). A member that is in one but not the other fails the
   build. The docs rule ("pages link to host-api.md rather than restate it") becomes: the reference
   is generated from it; guides link to the reference.
4. **LLMs read the same pages.** Per version: `llms.txt` (an index with one line per page),
   `llms-full.txt` (everything in one file), `<page>.md` next to every HTML page, and
   `host-api.json` (every public member: owner, kind, type, since, deprecated, replacement). The
   JSON also gives the "Upgrading" page by diffing two majors.

## Keeping it in sync

The rule: **what can be generated is generated, and what is written is checked**. Every check runs
in CI on a PR that touches the site, `host-api.md`, a package's public source or the CEM.

- **Generated and diffed**, as the support matrix is (phase 17): the API pages, `host-api.json`,
  the token list, the deprecations and "How we read QTI". CI regenerates and fails on a difference,
  so a PR that changes `host-api.md` or a JSDoc updates the site in the same PR.
- **Members match**: every member in `host-api.md` is in the CEM (or the functions and types
  list), has a description, and lands on an API page; an element the CEM registers that is public
  has a page (extends `host-api-stories.spec.ts` and G5's JSDoc check).
- **Code on the pages is checked**: every element and attribute in an `html` code block exists in
  the CEM and is not deprecated, unless the block is marked as showing the old name; the JS
  snippets of the guides live in files a test type-checks or runs.
- **Live demos** import the workspace packages (as now), so a demo that breaks breaks the build.
- **Links**: the build fails on a broken internal link or anchor.
- **The version matches**: each version is built from its lane, so `/next/` cannot document what
  `next` does not have, and `/` cannot run ahead of the release.
- **`astro check && astro build`** is a CI gate (the site part of G4, pulled into this phase).

## Phases (roadmap 5 phase 25)

- **D1 Upgrade and gate (done 2026-12-15).** Starlight to current; `astro check && astro build`
  in CI; a link checker. Done when: CI fails on a type error or a broken link in the site.
- **D2 Versions.** The deploy builds `main` → `/` and `next` → `/next/`, with the switcher and a
  prerelease banner; the release workflow of 5·11 freezes `/9.x/` from the last 9 tag. Must land
  before 5·11. Done when: `/next/` shows the docs of the latest `10.0.0-next.x`, and a dry run of
  the 5·11 cut gives `/`, `/9.x/` and `/next/`.
- **D3 API reference, generated.** The generator (`host-api.md` + CEM → pages + `host-api.json`),
  the sync checks above, the docs rule updated. Done when: every reference section of
  `host-api.md` has its pages and CI fails when they differ from a fresh run.
- **D4 For LLMs.** `llms.txt`, `llms-full.txt`, `.md` per page, per version (issue #252). Done
  when: an agent given only `/next/llms.txt` finds every public member of 10.
- **D5 Design.** A look of our own, chosen by the user (open below). Done when: the home page,
  a guide, an API page and a live demo are restyled, in light and dark.

D1–D4 before 10.0, so 10.0 ships with its reference and the 9.x docs are kept. D5 can land any
time; the prose move out of Storybook stays phase 16 (10.x).

## Open

- **Design direction.** Proposed: dogfood the library. The site's colours, radii and type come from
  the same tier-1 `--qc-*` inputs a host sets, and a theme picker restyles every live demo with the
  presets, so the site is also the theming demo. References to choose from: lit.dev (plain,
  code-first), Web Awesome / Shoelace docs (component library, live demos up front), Vite (clean
  Starlight-like with a strong home page). Cito's house style or our own?
- **The domain stays** `qti-components.citolab.nl`, with versions as paths (no subdomains).
