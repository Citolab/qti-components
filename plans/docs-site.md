# The docs site: versions, the API reference, and keeping it in sync

Plan for [qti-components.citolab.nl](https://qti-components.citolab.nl/) (`apps/site`, Starlight).
Roadmap 5 phase 25 builds it; phase 16 (prose out of Storybook) follows in 10.x. Proposed
2026-12-14; the design direction (D5) is still the user's to choose.

## Where it stands (2026-12-15)

- **The live site documents 9.x.** `deploy-site.yml` builds `main` and runs only after a stable
  release; prereleases are skipped on purpose. So the hosts testing `10.0.0-next.x` (Kennisnet,
  CitoTestUit, QTI-Editor, Examenkompas) have no docs online that match what they run; the content
  on `next` already describes 10 (`src` on `qti-test`, `test-url` deprecated).
- **When 5·11 merges `next` into `main`, the 9.x docs are gone**, unless something keeps them.
  Versions (D2) are parked (2026-12-15), so for now that is accepted.
- **D1 is done** (#588): Astro 7.5 and Starlight 0.43; `astro check && astro build` gates CI (it
  already did: the site's `build` script runs the check and CI's `package` job builds the site),
  and `starlight-links-validator` fails the build on a broken internal link or anchor in a page.
- **The home page is Starlight's own splash page** (hero, cards, one live demo), in the default
  look, until D5.
- **D3 has every page** (2026-12-18): every reference section of `host-api.md` under `/api/`, and
  `/host-api.json`, generated as the site builds (D3 → How the reference is built), and the code on
  the pages is checked (2026-12-18). D3 is done.
- **D4 is done** (2026-12-18): `/llms.txt`, `/llms-full.txt` and a `.md` next to every page,
  generated as the site builds; one set, not one per version, while D2 is parked.
- **"Extending interactions" is internal** (decided 2026-12-15): it lives only in Storybook
  (`packages/qti-interactions/src/guides/`), not on the site.
- `host-api.md` was 1985 lines: the reference sections (the surface), then the Decided log and
  Open decisions (our reasoning), split off into `host-api-decisions.md` on 2026-12-14.
  `tools/host-api/host-api-members.ts` already parses the reference sections, and the CEM
  (`custom-elements.json`) has every element's JSDoc.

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
  snippets of the guides live in files a test type-checks or runs. Built (2026-12-18) as checks in
  the site build, with node specs beside them (`tools/site-docs/`), since a PR that touches only
  the site runs the build and not the tests:
  - `html` blocks and the markup of the live demos: every custom element is registered (CEM) or a
    QTI element (XSD); on a registered one every attribute is in the CEM, global, or (on a `qti-*`
    element) a QTI attribute of the XSD. A QTI element the CEM does not register is the XSD's.
  - `html`, `js` and `ts` blocks name nothing from `host-api.md` → Removed in 10.0, read from that
    table (whole names; `cito-*` a prefix; a name still public elsewhere, as `configContext`, is
    left out). No block needs an "old name" mark yet, so there is none.
  - `js` and `ts` blocks are type-checked against the built packages where they stand, not moved
    into files: the pages stay as they read, and the check gives the same guarantee. Names a
    snippet does not declare are the host's (`any`); `qtiTest` is a `QtiTest`. An interface a page
    writes out that we export (`QtiTestState`, `ComputedTimeLimit`) must match the real one both
    ways.
  - The first run found two errors in the pages: `choice.mdx` showed `correct-response` and
    `show-correct-response` on the interaction (attributes of the corrections variants that hosts
    do not set; a host calls `showCorrectResponse()`), and `navigation.mdx` had `type: 'item' |
'section'` in a value.
- **Live demos** import the workspace packages (as now), so a demo that breaks breaks the build.
- **Links**: the build fails on a broken internal link or anchor.
- **The version matches**: each version is built from its lane, so `/next/` cannot document what
  `next` does not have, and `/` cannot run ahead of the release.
- **`astro check && astro build`** is a CI gate (the site part of G4, pulled into this phase).

## Phases (roadmap 5 phase 25)

- **D1 Upgrade and gate (done 2026-12-15).** Starlight to current; `astro check && astro build`
  in CI; a link checker. Done when: CI fails on a type error or a broken link in the site.
- **D2 Versions (parked 2026-12-15, by the user).** The deploy builds `main` → `/` and `next` → `/next/`, with the switcher and a
  prerelease banner; the release workflow of 5·11 freezes `/9.x/` from the last 9 tag. Must land
  before 5·11. Done when: `/next/` shows the docs of the latest `10.0.0-next.x`, and a dry run of
  the 5·11 cut gives `/`, `/9.x/` and `/next/`.
- **D3 API reference, generated.** The generator (`host-api.md` + CEM → pages + `host-api.json`),
  the sync checks above, the docs rule updated. Done when: every reference section of
  `host-api.md` has its pages, built as the site builds (so there is no committed copy to differ
  from a fresh run).
  - [x] The generator, the site loader and `/host-api.json`; pages for the rule, `<qti-test>`
        (with the item handle, events and delivery options) and `<qti-item>` (2026-12-15).
  - [x] Pages for the rest (2026-12-18): placement elements and `<template item-ref>`,
        `<test-stamp>`, the test plugins with `<test-lock>`, styling with the `--qc-*` tokens,
        types and helpers (with Extending and the experimental packages), and Removed in 10.0
        (the hooks were already on `<qti-test>`). Their tables stay host-api.md's text; only the
        `<qti-test>` and `<qti-item>` members take their JSDoc. The plan notes in those sections
        are HTML comments now. `/deprecations/` points at `/api/removed/` instead of keeping its own
        copy of the table, and the link checker skips `/api/` (it cannot see pages a loader adds;
        the generator checks them).
  - [x] The other sync checks (2026-12-18): code blocks against the CEM and the removed names, the
        guides' snippets type-checked (Keeping it in sync → Code on the pages).
- **D4 For LLMs.** `llms.txt`, `llms-full.txt`, `.md` per page (issue #252). Done when: an agent
  given only `/llms.txt` finds every public member of 10. One set while D2 (versions) is parked;
  `/next/llms.txt` comes with D2.
  - [x] Built (2026-12-18), `tools/site-docs/llms.ts` and three endpoints in `apps/site/src/pages`:
        `llms.txt` groups the pages (start, API reference, `<qti-test>`, interactions, guides,
        more), each line linking the page's `.md`; `llms-full.txt` is every page in that order.
        A page's `.md` drops the MDX imports and the cards, and a live demo becomes the `html`
        block of what it shows. The support matrix (125 KB, generated from the XSD) is under
        "Optional" and not in `llms-full.txt`. `llms.spec.ts` checks that every page is in
        `llms.txt` and every member name of the reference in `llms-full.txt`; since the API pages
        are built from those members, that holds as long as the API pages are in the file.
- **D5 Design, last.** A look of our own, chosen by the user (open below), once the content and
  the reference stand; until then the site keeps Starlight's default look. The home page should
  read as a stable, production-ready player. Done when: the home page, a guide, an API page and a
  live demo are restyled, in light and dark.

### How the reference is built (decided 2026-12-15, by the user)

- **At build time, nothing committed.** A content loader in `apps/site` (`src/api-loader.ts`) adds
  the `/api/…` pages to the docs collection, built by `tools/host-api/host-api-reference.ts` from
  `plans/host-api.md` and the custom-elements manifest; `/host-api.json` comes from the same run.
  The pages get Starlight's layout, search and the link check like any other.
  Rejected: committed pages diffed in CI (an extra copy to keep fresh).
- **`host-api.md` decides what is public**, its grouping, order and types, and the prose around
  the tables. **The text of a member is its JSDoc**, from the manifest; a built member without one
  fails the build and `host-api-reference.spec.ts`. A mixin documents its members on its
  interface, which the manifest reads through `tools/cem/interface-docs-plugin.mjs`.
  Exception: the item you get from `item(id)` keeps `host-api.md`'s text, since the manifest
  leaves out the non-attribute members of a QTI element on purpose (`public-members-plugin.mjs`).
- **A member that is not built yet is shown, marked "planned"**, with `host-api.md`'s text: a gap
  whose reason starts with "not built" (`GAPS`, now in `host-api-members.ts`, shared by the
  stories spec and the generator).
- **Plan notes in `host-api.md` are HTML comments** (dates, phases, Q- and issue numbers,
  CONTRACT §, links into `plans/`). The generator drops comments, and fails on a plan note or a
  repo link left in published text, also in a JSDoc it copies.
- **A member is a heading of its own** (its name, a line with attribute, type and `detail`, then
  its text): a table cell cannot hold a JSDoc of several paragraphs. Tables without members stay
  tables. The Now column is never published.

D3 and D4 before 10.0, so 10.0 ships with its reference; D2 when versions are picked up again. D5
comes last; the prose move out of Storybook stays phase 16 (10.x).

### What versions would take (researched 2026-12-15, for when D2 resumes)

- **Starlight has no versions of its own.** The community plugin `starlight-versions` (0.10.2,
  "early development") copies the current docs into `src/content/docs/<version>/` on a dev-server
  run, committed to the repo; the current docs are served at `/`, older ones at `/<version>/`, with
  a version menu, an "older version" banner and search per version. A version cannot point to a
  site deployed elsewhere.
- **With our lanes** it means building the site from `next` ("10 (prerelease)" at `/` until 10.0),
  or keeping 9 at `/` and the prerelease offline. An archived page's live demos import the
  workspace packages, so a 9.x demo would run 10's code; the 9.x archive has to be made once from
  the last 9 tag's content.
- **The alternative** is one build per lane or tag into its own path plus a `versions.json` for a
  small version menu of our own (as mkdocs' `mike` does; Vite and Vue do the same with a site per
  major): every version's demos run its own code and `/` always matches a release, at the cost of
  more deploy work.

## Open

- **Design direction.** Proposed: dogfood the library. The site's colours, radii and type come from
  the same tier-1 `--qc-*` inputs a host sets, and a theme picker restyles every live demo with the
  presets, so the site is also the theming demo. References to choose from: lit.dev (plain,
  code-first), Web Awesome / Shoelace docs (component library, live demos up front), Vite (clean
  Starlight-like with a strong home page). Cito's house style or our own?
- **The domain stays** `qti-components.citolab.nl`, with versions as paths (no subdomains).
