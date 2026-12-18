# Host migration notes

What a host must do when it upgrades `@citolab/qti-components`, one file per host. Hosts are the
apps that run `@citolab/qti-components` (Cito's players, Kennisnet's, the qti-player cookbook). The API they may use is `plans/host-api.md`;
each file below says which members its host uses.

- [kennisnet.md](kennisnet.md): Angular, `@kennisnet/qti-components` 7.28.1
- [citotestuit.md](citotestuit.md): React, `@citolab/qti-components` 9.3.0
- [peilinglezen.md](peilinglezen.md): pinned 7.14, surveyed by imports only
- [examenkompas.md](examenkompas.md): React, `@citolab/qti-components` 7.27.4
- [qti-player.md](qti-player.md): plain HTML examples on `@next` builds
- [qti-editor.md](qti-editor.md): the item preview of the editor application; the packages only transform

[upgrades.md](upgrades.md) is the same changes by release: one section per `next` prerelease from
`10.0.0-next.91`, what to replace, with what and why. A change a host must act on adds its row
there under `Unreleased` too.

## Rule

A change that touches a member listed in `plans/host-api.md` adds or updates the entries here in
the same commit, and its changeset links to them.

## Entry format

```
### <change>  (since <commit> / PR #<n>)
Status: breaking | behaviour change | deprecated | recommended
Members: <host members it touches>
Do: <what the host must do>
Evidence: read from <file:line>, not run
```

Each file starts with a baseline (the version the host is on) and is appended in order, so a host
reads from its own version downward.

## Changes that hit every host

| Change                                                                                                                                                                                                                 | Since                        | Status                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------ |
| `qtiTest.state` + `qc-test-state-changed` (`qti-state-changed` on 9.x)                                                                                                                                                 | PR #225                      | recommended                                                              |
| Public test events renamed `cito-*`; new `cito-test-navigated`                                                                                                                                                         | PR #285                      | recommended, old names sent; removed in 10.0 (5·26)                      |
| Public events renamed `qc-*`; `cito-*` still sent for one major; the 7.x names (`qti-request-navigation`, `test-end-attempt`, …) are gone                                                                              | feat/parts-states-vocabulary | breaking (7.x names), aliases now; removed in 10.0 (5·26)                |
| `qti-test-context-updated`, `SessionContext.navItemLoading` / `navTestLoading`                                                                                                                                         | PR #225                      | deprecated, removed in next major; removed in 10.0 (5·26)                |
| Restored template values are kept                                                                                                                                                                                      | PR #226                      | behaviour change                                                         |
| Session context labelled `sessionContext`                                                                                                                                                                              | PR #227                      | devtools only                                                            |
| Interactions, feedback and `readonly` follow the item context; `qti-register-feedback` removed                                                                                                                         | PR #228                      | behaviour change                                                         |
| Tier-1 theme tokens (`--cito-color-*`, `--cito-radius-*`, `--cito-size-*`, `--cito-border-width`, `--cito-font-family`, `--cito-depth`); old names are aliases                                                         | feat/theme-tokens            | recommended                                                              |
| One vocabulary for parts and states (qti-theme `CONTRACT.md` §3); old names still set                                                                                                                                  | feat/parts-states-vocabulary | breaking in next major, aliases now; removed in 10.0 (5·26)              |
| Theme inputs `--cito-*` → `--qc-*`, `--test-button-*` → `--button-*`, `qti-variables.css` internal; CONTRACT §11 is the override contract                                                                              | feat/parts-states-vocabulary | recommended, old names read as fallbacks; removed in 10.0 (5·26)         |
| Validity messages timed like a native form: too few only after a submit; validity set from the first render                                                                                                            | feat/parts-states-vocabulary | behaviour change                                                         |
| `auto-score-items`, `reportValidityAfterScoring` and `test-end-attempt` `require-answer` deprecated (CTU, EK, PL set the first two); validity now reports when an attempt ends                                         | roadmap 5 phase 5            | deprecated; behaviour change on `qti-test`; removed in 10.0 (5·26)       |
| Delivery options are attributes on `qti-test` and `qti-item`; `configContext` a view that merges; `disableAtMaxChoices` replaces both disable keys; `test-navigation.configContext` an alias                           | roadmap 5 phase 6            | breaking (assigning merges), recommended; EK behaviour change            |
| `itemData` on `qti-test` (`initContext` an alias); `setOutcomes` on `qti-test` and `qti-item`; `qc-test-set-outcomes` (`qc-test-update-outcome` an alias); `updateOutcomeVariable` and `setOutcomeVariable` deprecated | roadmap 5 phase 6            | deprecated aliases, recommended; removed in 10.0 (5·26)                  |
| `src` on `qti-test`; `test-url` on `test-container` a deprecated alias                                                                                                                                                 | roadmap 5 phase 2            | deprecated alias, recommended move; removed in 10.0 (5·26)               |
| The test starts by itself (`navigate` defaults to `item`); `state` may be a promise and keeps the seed; `start-at`                                                                                                     | roadmap 5 phase 2            | breaking where a host navigates on load (CTU, EK); recommended elsewhere |
| What hosts import is listed in host-api.md (Types and helpers); element classes public as types; `TestContext`/`ItemContext` deprecated with `testContext`; PL's `QtiTest` subclass unsupported                        | roadmap 5 phase 10           | recommended; breaking for PL                                             |
| `testContext` and `sessionContext` on `qti-test` deprecated (removed in 11); `view` a property on `qti-test`; `computedContext` keeps its name                                                                         | roadmap 5 phase 10           | deprecated, removed in 11; `view` recommended; removed in 10.0 (5·26)    |
| `qti-multiple` and `qti-ordered` flatten containers and ignore NULL; a test's `qti-set-outcome-value` sets a container outcome; NULL into a container outcome stays NULL                                               | roadmap 5 phase 18           | behaviour change towards QTI                                             |
| Order reads only `min-choices` / `max-choices` (no association attributes or messages); without `min-choices` every choice is required                                                                                 | roadmap 5 phase 18           | behaviour change towards QTI                                             |
| A simultaneous part holds its scores until `submit()`; `pendingOutcomes` in each item's `state` (CTU, EK: call `submit()`)                                                                                             | roadmap 5 phase 18           | breaking without `submit()`, towards QTI                                 |
| An order's response has no gaps (`['A']`, not `['', '', 'A']`); its open slots are interaction state (`item.state`, `interactionState`)                                                                                | roadmap 5 phase 18           | breaking (10.0), towards QTI                                             |
| The test plugins are in the umbrella as `@citolab/qti-components/extended`; one custom-elements manifest, published (`customElements`)                                                                                 | #565                         | breaking (10.0 prerelease)                                               |
| Every 9.x and prerelease name removed: no alias, fallback or warning (host-api.md → Removed in 10.0); `testContext` / `sessionContext` internal; `processResponse()` internal                                          | roadmap 5 phase 26           | breaking                                                                 |

## Changes that hit one host

| Change                                                                                                                                     | Host                   | Since                        | Status                             |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ---------------------------- | ---------------------------------- |
| `disabled` follows the item context                                                                                                        | Kennisnet              | PR #229                      | behaviour change                   |
| `qtiContext` on `qti-test`; `test-navigation.qtiContext` is a deprecated alias                                                             | CitoTestUit            | PR #230                      | deprecated alias, recommended move |
| Item validity published by the item (`ComputedItem.valid` stays right after a restore)                                                     | PeilingLezen           | PR #231                      | behaviour change                   |
| Components find their `qti-test` through context (callback and `<template item-ref>` now work across shadow roots)                         | CitoTestUit            | PR #232                      | behaviour change                   |
| Position object records a `point` response; graphic associate `max-associations` defaults to 1                                             | CitoTestUit            | feat/parts-states-vocabulary | breaking                           |
| Text-to-speech and bookmark moved to `@qti-components/extended`, not in the umbrella                                                       | CitoTestUit            | feat/extended                | breaking                           |
| `qti-item` `src` / `xml` / `state`; `item-url`, `itemXML` and the internal `item-*` requests removed; `QtiTestStateItem` is `QtiItemState` | all                    | feat/qti-item-shape          | breaking                           |
| No `inline-choice-prompt`: the prompt is the item's `data-prompt`, set in a `qc-item-transform` listener                                   | CitoTestUit, Kennisnet | #611                         | breaking                           |
