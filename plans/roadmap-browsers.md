# Roadmap B: browser compatibility and the readiness banner

**In short:** this roadmap is browser compatibility: the browsers we support, a fallback only where
a supported browser needs it, the readiness banner, and cross-browser tests in qti-player.

A sub-roadmap (see [ROADMAP.md](ROADMAP.md)), moved out of ROADMAP.md on 2026-12-14 without changes.
The rules in [ROADMAP.md](ROADMAP.md) → "In every phase" apply.

## Status

All of it is 10.x; none of it holds up 10.0. B6 to B8 are in qti-player.

| #   | Step                                                  | Needs  | Status            |
| --- | ----------------------------------------------------- | ------ | ----------------- |
| B1  | Safari 17.5 to 18 run every test (anchor fallback)    | none   | todo              |
| B2  | Check by hand on Safari 17.5, 18 and a real iPad      | B1     | todo              |
| B3  | `<test-feature-support-check>`, the readiness banner  | none   | done (2026-12-11) |
| B4  | The browser baseline as host API                      | B1     | todo              |
| B5  | Remove what exists only for browsers below the floors | B4, B6 | todo              |
| B6  | qti-player tests in Chromium, Firefox and WebKit      | none   | todo              |
| B7  | qti-player tests the qti-components about to ship     | B6     | todo              |
| B8  | Screenshot comparison in qti-player                   | B6     | todo              |

```mermaid
flowchart LR
  B3["B3 readiness banner"]:::done
  B1["B1 Safari 17.5 fallback"] --> B2["B2 by hand, iPad"]
  B1 --> B4["B4 floors as host API"] --> B5["B5 remove legacy code"]
  B6["B6 qti-player cross-browser"] --> B5
  B6 --> B7["B7 test @next and PR builds"]
  B6 --> B8["B8 screenshots"]
  classDef done fill:#d4edda,stroke:#2e7d32,color:#1b4d20
```

Plan: this file, added 2026-11-02, rewritten 2026-12-11 with the user (see [roadmap-found.md](roadmap-found.md)): we state
which browsers we support, keep a fallback only where a supported browser needs it, and test
across browsers in qti-player instead of here. B1 to B3 keep their numbers; B4 to B8 are new.
B1, B4 and B5 are PRs into `qti-components`; B6 to B8 are PRs in
[qti-player](https://github.com/Citolab/qti-player). All of it is 10.x: none of it holds up 10.0.

What a browser needs is what `<test-feature-support-check>` checks
(`packages/qti-extended/src/test-feature-support-check/feature-support.ts`). The version that has
every `required` feature, read from release notes and caniuse on 2026-12-11 (only Chrome was run):

| Browser        | Has every required feature | Set by                                                             | Floor we support (2026-12-11)    |
| -------------- | -------------------------- | ------------------------------------------------------------------ | -------------------------------- |
| Chrome, Edge   | 125 (run in CfT 125)       | anchor positioning, `round()`, `:state()`; 128 for the optional    | current or two before (proposed) |
| Safari, iPadOS | 26.0                       | anchor positioning; `@scope`, `:state()` 17.4; `light-dark()` 17.5 | 17.5, with B1's anchor fallback  |
| Firefox        | 147                        | anchor positioning; `@scope` 146; `:state()` 126                   | 147, which includes ESR 153      |

Decided with the user on 2026-12-11:

- **Safari and iPadOS from 17.5**, the first with `light-dark()`, `@scope` and `:state()`. Safari
  17.5 to 18 have no anchor positioning, so B1 builds a fallback for it. First-generation iPad Pros
  stop at iPadOS 16 and are not supported; the iPads that stopped at iPadOS 17 are.
- **Firefox from 147**, which includes the current ESR (153); ESR 140 is not supported. Firefox
  ships every two weeks since September 2026, so "two versions back" would be a month.
- **Chrome and Edge**: the rule ("current or two versions back", Cito's, the same as Trifork's
  Chromebook statement) is written into `host-api.md` in B4, not before.
- **The removal (B5) is 10.x**, on `main`: the custom-state shim keeps shipping in 10.0.
- The 2026-11-02 legacy floors (Safari 16.4, Chrome 111, Firefox 121) are dropped: they lack
  `light-dark()` and `@scope`, which the theme needs without a fallback. Every browser the
  custom-state shim was written for (Safari 16.4–17.3, Chrome before 125) is below the new floors.

- [ ] **B1** Safari 17.5 to 18 run every test (rewritten 2026-12-11; it was "close the gaps on the
      legacy baseline"). Needs nothing.

  Decided before it:

  - First measure: run the suites (or qti-player's flows) in Mobile Safari on the iOS 17.5 and 18
    simulator runtimes (Xcode), since Playwright ships only its current WebKit and cannot run an
    older one. The banner lists only CSS and DOM features; JavaScript the build does not transpile
    for 17.5 (the `.browserslistrc` targets) shows up here too.
  - A fallback for anchor positioning where a test needs it to work: the inline-choice dropdown and
    the graphic-order numbers (`qti-inline-choice-interaction.styles.ts`,
    `qti-graphic-order-interaction.ts` and its styles). The corrections badges in
    `qti-text-entry-interaction-correction.ts` and `qti-extended-text-interaction-correction.ts`
    (which already has an `@supports not (anchor-name)` fallback) are checked too.
  - Once the fallback lands, `anchor-positioning` moves from `required` to `optional` in
    `feature-support.ts`, so the banner is orange, not red, in Safari 17.5 to 18.
  - Issue #326 (a drag bank's placeholders in Chrome 120) closes: Chrome 120 is below the floor.

- [ ] **B2** Check by hand on Safari 17.5 and 18 and on a real iPad (rewritten 2026-12-11; it was the
      first-generation iPad Pro): answer selection, dropdowns, drag and drop, validation,
      navigation, submitting and restoring. Before each major, and once after B1. Known limitations
      go on B4's site page.
- [x] **B3** An optional `<test-feature-support-check>` in `qti-extended` (named `<test-browser-support>`
      until 2026-12-11) that shows a readiness banner once the polyfills have initialized:

  - green: every capability the test needs works, verified fallbacks included;
  - orange: optional functionality is missing, or compatibility is not verified;
  - red: a required capability is missing and the test cannot run reliably.

  It detects capabilities and behaviour, never browser names: `CSS.supports()`, API checks and
  small behavioural probes. `named-feature()` is an optional enhancement; its absence never rejects
  a browser.

  Built 2026-12-11. Green shows nothing; orange and red show a banner where the host places it.
  "Compatibility not verified" is not reported yet: nothing tells the element which browsers B2
  verified. The minimums it encodes come from running the suites in Chrome for Testing 120 and 125:
  125 runs every test once `setValidity` no longer anchors to the element itself (fix on `main`),
  128 runs everything as intended (`position-try-fallbacks`, standard CSS `zoom`). Placed on every
  qti-player example.

- [ ] **B4** The browser baseline as host API. Needs B1 (the Safari floor holds only with its
      fallback).

  - An entry in `host-api-decisions.md` → Decided with the floors above: Chrome and Edge current or two
    before (125 the lowest the code runs on, 128 the first that runs everything as intended),
    Safari and iPadOS 17.5, Firefox 147 with ESR 153.
  - A "Browser support" page on the Astro site, with B2's known limitations.
  - `.browserslistrc` set to the floors. It changes what autoprefixer and the build write: diff the
    built CSS and JS and run the kennisnet VRT before and after.
  - The floors and the banner's `required` list are one statement: a feature becomes `required`
    only together with a floor that has it. The PR says how a check keeps them together (a spec
    over `feature-support.ts` against the floors, or one table both read).
  - Not QTI behaviour, so no `qti-decisions.md` entry. No host-migration entries: no host runs a
    browser below the floors that works today.

- [ ] **B5** Remove what exists only for browsers below the floors, in 10.x on `main`. Needs B4 and
      B6's old-Chrome run (it takes over the one real-browser check that goes: the feature check's
      red banner).

  Goes:

  - The `legacy` Vitest project, the `*.legacy.spec.ts` exclude, `legacyChromePath` and
    `requireLegacyChrome` (`vitest.config.ts`); `test:legacy` and `test:legacy:install`
    (`package.json`); the `*-legacy-*.png` lines in `.gitignore`.
  - The three legacy specs:
    `packages/qti-corrections/src/stories/kennisnet/kennisnet.legacy.spec.ts`,
    `packages/qti-extended/src/test-feature-support-check/test-feature-support-check.legacy.spec.ts`,
    `tools/testing/legacy/state-fallback.legacy.spec.ts`.
  - `tools/testing/legacy-chrome.mjs` moves to qti-player (B6), not deleted; it extracts only on
    macOS (`ditto`), so it gains a linux64 path there.
  - The custom-state shim (`packages/qti-base/src/utils/custom-state-set.ts`, its spec, and where
    it is installed) and the PostCSS fallback (`tools/postcss/custom-state-fallback.mjs`, its spec,
    its line in `postcss.config.mjs`), so the theme's ~250 `:state()` selectors lose their
    `[data-state~=…]` arms. `:state()` becomes a `required` check in `feature-support.ts`, whose
    header says the shim covers it.
  - The `@supports (width: round(…))` guard in `qti-choice-interaction.styles.ts`: `round()` is in
    every floor (Safari 15.4, Firefox 118).
  - The Storybook baseline overlay's "Legacy Chrome 120" source
    (`.storybook/extensions/baseline-overlay.ts`, which names a `test:vrt:legacy` script that does
    not exist).
  - Mentions: `CLAUDE.md` (the `legacy` project), `.claude/rules/tests.md` ("Legacy Chrome is a
    manual `LEGACY=1` run"), `CONTRACT.md` §10 (the split of mixed `:state()` lists), the comments
    in the kennisnet `story-width.ts`, `register-globally.ts` and `with-correction.ts`, and the
    feature check's stories.

  Stays: `observable-polyfill` in the drag-drop core (Safari and Firefox have no Observable); B1's
  anchor fallbacks; testing in Chromium only here (`.claude/rules/tests.md`); the kennisnet VRT,
  which guards the theme. A `minor` changeset for each package it touches. The list was read on
  2026-12-11: search again for "Chrome 1", "Safari 1", "legacy" and `data-state` before the PR.

- [ ] **B6** qti-player runs its tests in Chromium, Firefox and WebKit, in its CI. Needs nothing.

  Decided before it:

  - Vitest browser `instances` for `chromium`, `firefox` and `webkit` (`vitest.workspace.js`,
    Playwright). A test that cannot run in one browser says why and names an issue; no browser is
    skipped as a whole.
  - Playwright pinned exactly (today `^1.58.2`), so a browser build changes only with a commit.
  - A `test` job in `.github/workflows/publish.yml` on push and pull request; deploy needs it and
    runs on `main` only. Today the workflow only builds and deploys.
  - An optional old-Chrome run: `legacy-chrome.mjs` (from qti-components, B5) downloads Chrome for
    Testing at 125 and at 120, and the run checks that every example shows the orange banner in
    125 and the red one in 120. By hand (`workflow_dispatch`) and locally, not on every PR.

- [ ] **B7** qti-player tests the qti-components that is about to ship. Needs B6.

  Decided before it:

  - `package.json` pins an exact prerelease (`10.0.0-next.75`), which stays what the deployed site
    runs. A job installs `@citolab/qti-components@next` and `@qti-components/extended@next` over
    the pin and runs the tests: nightly, and by hand.
  - The same job takes a pkg.pr.new URL pair as a `workflow_dispatch` input, so a qti-components PR
    is tried before it merges. Started by hand first; a `repository_dispatch` from qti-components'
    pkg.pr.new workflow needs a token with access to qti-player, decided once the hand-run is used.
  - A failure there is a qti-components bug (an issue there) or a cookbook change (a PR here),
    never a skipped test.

- [ ] **B8** Screenshot comparison in qti-player (`toMatchScreenshot`, Vitest browser). Needs B6.

  Decided before it:

  - Baselines per browser, rendered in the Playwright Docker image of the pinned version, locally
    (`docker run`) and in CI alike: macOS and Linux render fonts differently, so no baseline is
    made on a Mac.
  - A few stable pages, not every example: proposed `minimal` (no theme), one themed example's
    first item, `wikiwijs` after Nakijken (the marks) and `examenkompas` in the scorer view. Picked
    at the start of the step.
  - qti-components' kennisnet VRT stays and guards the theme in Chromium; qti-player's screenshots
    guard what a browser renders differently and the host pages. The same item is not
    screenshotted in both.
  - Re-blessing is a claim, as in `.claude/rules/tests.md`: every changed PNG is opened and the
    change named in the PR.

Done when: the floors are stated in `host-api.md` and on the site and agree with the banner, Safari
17.5 to 18 run every test, no code or tooling in qti-components exists only for browsers below the
floors, and qti-player's CI runs the cookbook flows and screenshots in Chromium, Firefox and WebKit
against `@next` and a PR's build.
