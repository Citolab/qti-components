# QTI support matrix: plan for roadmap 5 phase 17

Status: done 2026-12-10 (multi-part tests partial through Q-60); decided 2026-12-08 with the user
(the six decisions at the end). Phase: [roadmap-host-api.md](../roadmap-host-api.md) → 17. Decided
2026-12-04 with the user: 10.0 says exactly what it supports, and the table is generated, not
written.

## What comes out

One page on the site, generated and checked in, with two tables:

1. **Elements and attributes.** One row per element and per attribute of the QTI 3 XSD, with one
   status: `supported`, `partial` (links its `Q-` entry in [qti-decisions.md](../qti-decisions.md)) or
   `not supported`. A row also says how we support it: our own element, or read by another element
   (see "Read by another element").
2. **Conformance criteria.** One row per Basic and Advanced criterion of the 1EdTech delivery suite:
   `pass`, `todo`, `xfail` or `no assert`, linking its story and its criterion in the suite. A
   criterion with no story is a row too, `no story`. The suite folder (`Q2-ChoiceInteraction`) links the rows to the
   element of the first table.

Nothing in either table is typed by hand. What the generator reads besides the code are the inputs
below, each in the repo and each checked.

## The sources

### The XSD, pinned to the suite

The suite is pinned at commit `b058156e3d7c7bcc45e18b1c5cb334d8e556c5e2`
(`apps/e2e/src/stories/conformance/conformance-todo.ts`, the `SUITE` constant). Its fixtures in
`public/assets/qti-conformance/` name two item and test schemas:

| `xsi:schemaLocation`                                                            | Files |
| ------------------------------------------------------------------------------- | ----- |
| `https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/imsqti_asiv3p0_v1p0.xsd`   | 98    |
| `https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/imsqti_asiv3p0p1_v1p0.xsd` | 62    |

(Also the results schema, 8, the content-package manifest, 5, and MathML, 4.) The suite does not
ship an XSD, so "the suite's version" is one of these two (decision 1). The chosen file is
vendored under `tools/qti-support/xsd/` with its URL, the date it was fetched and its SHA-256 in a
`README`, so the table cannot move when 1EdTech republishes the URL. Roadmap G3 (fixtures validate
against the XSD) uses the same file.

Scope: the assessment item, test, section and stimulus schema only (`asi`). Results reporting, the
content-package manifest and the content vocabularies QTI imports (HTML5, MathML, SSML) are not rows:
we render that content as HTML, and the manifest is the loader's (`plans/qti-import.md`).

The generator reads the XSD with `fast-xml-parser` (a root dev dependency already): every
`xs:element` with a `qti-` name, and its attributes through its type, attribute groups and
extensions.

### The custom-elements manifest

`custom-elements.json`: our elements by `tagName`, their attributes by `attributes[].name`. Only tags
that are in the XSD join; our own elements (`test-*`, `item-*`, `qti-test`, `qti-item`) are not QTI
and are not rows. The manifest also holds noise to skip: a `PROBE_TAG` declaration from
`custom-state-set.ts`, and a second class for each tag the corrections package re-registers.

That every registered element is in the manifest is checked by the first PR of this phase
(`chore/cem-registration-check`, `tools/cem/registered-elements.spec.ts`). That every attribute an
element reads is in it is not: the manifest sees Lit's `@property` and JSDoc `@attr`, not
`getAttribute`. Of the 135 QTI tags in the manifest (`qti-*` without `qti-test` and `qti-item`), 69
list no attribute today. Many have none in QTI (`qti-and`, `qti-not`), but some read QTI attributes
by hand: `qti-variable`, `qti-correct` and `qti-set-outcome-value` (`identifier`), `qti-stylesheet`
(`href`), `qti-response-processing` (`template`), `qti-field-value` (`field-identifier`), each a
literal `'<name>'` in its module. `qti-number-presented` and `qti-number-selected` read
`section-identifier` through a shared helper (`selectionFrom`), so no literal is in their module.
Without a fix all of them show as `not supported` (decision 2).

### The conformance stories

`apps/e2e/src/stories/conformance/**`: one story per criterion, its ID in the story name
(`Q2-L1-D51`, `.claude/rules/tests.md`). About 210 IDs are named today (87 in `basic/`, 122 in
`advanced/`). Each story's status:

- `todo` and `xfail` from its tags (story or meta). The run excludes them, and `no-tests` too
  (`vitest.config.ts`), so it cannot report them.
- `pass` for a story that runs (none of those three tags) and has a play function. The `stories`
  project runs `apps/e2e/src/**` (`.storybook/main.ts`) and CI fails when one fails, so on a green
  `next` such a story passes: the tags are the status, and the run enforces it (decision 3).
- A story that runs but has no play function asserts nothing: `no assert`, not `pass`. A
  `no-tests` story likewise.

The generator reads the story files as text, the way `tools/testing/story-tags.spec.ts` does, so it
runs in the `node` project in a second, with no browser.

The criteria without a story need the suite's list of criteria at the pin:
`tools/qti-support/criteria.json` (ID, profile, folder, text, path of its README), extracted once by
a script from the suite at the pinned commit (`gh api` over its tree) and re-extracted only when the
pin moves.

## How the generator joins them

`tools/qti-support/generate.ts`, run as `pnpm run qti-support`:

1. XSD → every element and its attributes.
2. Per element: `supported` when a manifest declaration has its tag, or it is in the read-by list;
   else `not supported`. Per attribute: `supported` when the element's declaration lists it, or the
   read-by list names it; else `not supported`. An attribute of an unsupported element is not
   listed separately.
3. `partial` overrides `supported` when a `Q-` entry of kind `deviation` names the row in its `Rows:`
   field (decision 4). Known today: the built-in `duration` variables until roadmap 1 T9 (Q-50),
   `allow-review` until T7 (Q-38), and whatever phase 18 leaves as a deviation. Multi-part tests are
   partial until T7 too (the roadmap says so), but no `Q-` entry covers them yet: PR 5 adds one,
   marked **to confirm**.
4. Criteria: `criteria.json` left-joined with the stories by ID.
5. Write the page; sort rows by element, then attribute, so a fresh run is byte-identical.

## Read by another element

A QTI element or attribute we support without an element of our own: its parent or processing reads
it. One explicit list, `tools/qti-support/read-by.ts`: entries
`{ node: 'qti-mapping' | 'qti-response-declaration@base-type', reader: '<repo path>', note }`. A
check fails when an entry's reader file does not contain the name literally, so the list cannot
outlive the code that reads it. Candidates, XSD elements with no tag in the manifest whose name
appears in package source (found by name with grep, not yet each confirmed as read):

- response and outcome declarations: `qti-correct-response`, `qti-value`, `qti-default-value`,
  `qti-mapping`, `qti-map-entry`, `qti-area-mapping`, `qti-area-map-entry`,
  `qti-interpolation-table`, `qti-match-table`;
- the test: `qti-time-limits`, `qti-selection`, `qti-ordering`, `qti-weight`,
  `qti-assessment-section-ref` (merged on load, Q-13).

Not found in package source, so `not supported` unless the code turns out to read them:
`qti-template-default`, `qti-response-validity-constraint`, `qti-interaction-markup`,
`qti-variable-mapping`, and metadata (`qti-catalog-info`, `qti-outcome-maximum`,
`qti-outcome-minimum`, `qti-object-bank`).

Attributes of elements we do have that someone else reads (the response declaration's `base-type`
and `cardinality` by processing; session control by the test's computed context) go in the same list
only when the element's own declaration does not list them.

## The page and the drift check

- The page: `apps/site/src/content/docs/qti-support.md`, plain Markdown tables under a "generated by
  `pnpm run qti-support`, do not edit" line, in the sidebar next to "CitoLab QTI Landscape".
  Markdown, not MDX, so `astro check` and Prettier have nothing to say about it.
- Drift: `tools/qti-support/qti-support.spec.ts` in the `node` project generates the page in memory
  and compares it with the file. It runs in `pnpm run test` and in CI's `tests` job; no new CI job.
  The manifest it reads is generated first (`vitest.config.ts` does that). A change that adds an
  element, an attribute, a story or a `Q-` entry regenerates the page in the same commit.
- The site's own build (`astro check && astro build`) is roadmap G4; the drift spec does not wait
  for it.

## Issue #301: a story for every Basic and Advanced criterion

#301 was closed 2026-12-07 with its checklist open; planned work is a roadmap step, not an issue
(`plans/ROADMAP.md`). Its remaining work splits by owner:

- **Phase 17, one PR per suite folder**, fixtures copied unmodified and a story per criterion,
  `todo` where it does not pass: the item-level Advanced folders Q13 Match (14), I20 Shared
  vocabulary CSS (7), I17 Composite item (5), A13 and A15 Captions and glossary (3), I4 Shared
  stimulus (3), Q6, Q8 and Q12 (1 each); and the Basic gaps T4-L1-D2, Q20-L1-D112, Q5-L1-D101 and
  the T4 and T7 structure asserts. These are placeholders that exist today; the work is to make each
  assert or say why not.
- **Roadmap 1**: the test-level folders: S3 and S4 (5), T5 (1), T12 (5, needs the section-ref,
  Q-13), T2 time limits (T5b–T5c built; its criteria to check), and S5 rubric blocks (3, out).
- **Done for phase 17** when every criterion of `criteria.json` has a story; the generated page's
  `no story` count is the measure, so nothing has to keep counts by hand.

## Order of the PRs

1. The manifest check (`chore/cem-registration-check`, #482). Done.
2. This plan (`docs/phase-17-plan`, #480). Done.
3. Attribute completeness (decision 2): `@attr` JSDoc and the check, a `patch` changeset. Done
   (#485).
4. The XSD and `criteria.json` vendored, with the extraction script. Done (#504).
5. The generator, the read-by list, the page and the drift spec. Done (#504).
6. The #301 stories, one PR per suite folder, in any order after 4. Q13 needed none; Q20 (#507)
   and A1 done; T4/T7 (#516) done; Q5 done, seven of its criteria todo for 10.x (Q-58, counters);
   Q2 done, D52 todo on Citolab/qti-convert#1. Done: every criterion has a story (2026-12-10).

## Decisions

Decided 2026-12-08 with the user, each as recommended. The questions keep their wording; `Decided:`
is the answer.

1. **Which XSD.** The suite's fixtures use both 3.0 (98) and 3.0.1 (62).
   _Decided:_ 3.0.1 (`imsqti_asiv3p0p1_v1p0.xsd`), the later one; the generator marks a row
   that 3.0 lacks as "3.0.1". Keep the suite pin at `b058156e`; moving it is its own PR.
2. **Attributes the manifest cannot see.** (a) `@attr` JSDoc on each element that reads an attribute
   by hand, and a check that every literal `getAttribute`/`hasAttribute` name in an element's module
   is in its manifest entry; or (b) the generator scans `getAttribute` calls itself.
   _Decided:_ (a). The manifest then also serves Storybook and the editor, and the check is
   small. Its own PR before the generator; JSDoc only, no behaviour.
3. **Story status from tags, not from a run.** The roadmap says pass, todo, xfail "from the vitest
   run". _Decided:_ read the tags; the run already fails CI for a story that does not pass,
   so a stored run would add a browser to the generator and nothing to the table.
4. **How a `Q-` entry marks a row partial.** _Decided:_ one more field in the entry format,
   `- **Rows:** qti-order-interaction@min-choices, …`, for `deviation` entries; the generator
   reads it, and a `deviation` entry without rows fails the drift spec. The existing deviation
   entries get the field in PR 5.
5. **Our own elements on the page.** `qti-test`, `qti-item`, `test-*` and `item-*` are not QTI.
   _Decided:_ leave them out; they are on the API pages.
6. **#301.** _Decided:_ keep it closed and carry its open lines as the phase 17 step that
   already names it; the item-level folders as listed above, the test-level ones stay with roadmap 1.

Decided 2026-12-10 with the user, while building PR 5 and starting PR 6.

7. **Typos in the suite's criterion IDs.** `Q22-L1-D2`..`D7` and `Q2-L1-DI08` do not match the
   IDs the suite uses elsewhere. _Decided:_ `criteria.json` keeps them as the suite has them; an
   alias list in the generator (`tools/qti-support/aliases.mjs`) maps them, each with its evidence.
8. **Our story IDs that are not suite IDs.** _Decided:_ rename a story to the suite ID where the
   folder and the criterion text match (A1-L1-D1 was only missing its `name`). A story with no
   suite criterion stays, listed as "not in the suite at the pin"; nothing is deleted.
9. **Which criteria the page shows.** _Decided:_ Basic and Advanced DELIVERY. Import, export,
   authoring and Elective stay in `criteria.json`.
10. **Duration deviations (Q-5, Q-50).** _Decided:_ their `Rows:` name `qti-outcome-declaration`.
11. **Global attributes.** _Decided:_ ARIA (`role`, `aria-*`) and the HTML5 globals (`id`,
    `class`, `lang`, `xml:lang`, `xml:base`, `dir`, `data-*`) get no rows; the page says so. This
    drops the vocabulary `class` rows, with no separate table. `label` keeps its rows, as QTI
    defines it on several elements.
12. **When the #301 stories land.** _Decided:_ before 10.0 (phase 11 needs phase 17), one PR per
    suite folder. A criterion where the suite contradicts itself is a `todo` story pointing at the
    suite issue (Q20-L1-D112, qti-conformance#206).
13. **Alt text (A1).** _Decided:_ A1-L1-D1 stays on the matrix (the player keeps the author's
    `alt`); checking that an `img` has alt text belongs in import (A1-L1-I1), noted in the
    qti-import plan.
