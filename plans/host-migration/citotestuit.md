# CitoTestUit migration

Baseline: `@citolab/qti-components` 9.3.0 (vendored tgz). Survey is read-only (2026-10-05):
`frontend/packages/ui/src/assessment-player`, student store, admin review stats. Nothing here was
run.

## Unreleased after 9.3.0

### Inline choices are as wide as their widest option (inline-choice autosize)

Status: behaviour change
Members: `configContext` (`inlineChoiceAutosize`)
Do: nothing to keep working. An inline choice now measures its options and is as wide as the
widest from the start, so choosing no longer widens the field and reflows the sentence. Items with
a `qti-input-width-*` class are unchanged. To keep the old look (the field sized to the option shown),
set `inlineChoiceAutosize: false` in `configContext`. The host does not set this option today.
Evidence: read, not run

### `state` replaces the `testContext` round trip (PR #225)

Status: recommended; nothing breaks on upgrade
Members: `qti-test-context-updated`, `qtiTest.testContext`, `navigateTo`
Do:

- Save from `qc-test-state-changed` (`qti-state-changed` on 9.x) instead of `qti-test-context-updated`
  (`AssessmentPlayerView.tsx:663-725`). Its payload is built after the update, so the live
  `qtiTest.testContext` read for stale payloads (`:641-661`) is no longer needed. Keep the debounce
  and the awaited flush at hand-in.
- Restore once with `qtiTest.state = saved`, replacing the guarded `testContext` assignment plus
  `navigateTo(navItemId)` (`:1495-1530`). `navigate="section"` now starts at the restored section.
- From 10.0 assigning `testContext` restores nothing: see "`testContext` is read only" below.
  Evidence: read, not run

### Resume stored contexts with `stateFromContexts` (roadmap 1, T1e)

Status: recommended; nothing breaks on upgrade
Members: `stateFromContexts`, `state`, `qtiTest.testContext`, `navigateTo`
Do: where a saved session is still the 9.x `ExtendedTestContext` (`{ id, navItemId, items }`),
resume with `qtiTest.state = stateFromContexts(saved, { navItemRefId: saved.navItemId })`, assigned
before the test loads, instead of the guarded `testContext` assignment plus `navigateTo(navItemId)`.
From then on save `state` from `qc-test-state-changed`, so stored contexts run out. Replaces the
workaround of keeping the context round trip only to read old sessions.
Evidence: the stored-states spec restores three Checkmate demo states this way
(`apps/e2e/src/tests/stored-states.spec.ts`); the host itself was not run

### Hear about a state that cannot be read (roadmap 1, T1e)

Status: recommended; nothing breaks on upgrade
Members: `qc-test-state-refused`, `state`
Do: listen for `qc-test-state-refused` on the test and log `detail.message` (or tell the candidate)
where a stored session is restored. Today such a state is dropped with only a console warning, and
the candidate starts with empty answers without anyone knowing. The event is sent once the test has
loaded, so a state assigned before that is reported too.
Evidence: read from qti-components source; the host was not run

### Keep the seed and bookmarks where they are (PR #225)

Status: recommended
Do:

- `test-navigation.qtiContext` with `asSeed` (`:1481-1490`) keeps working. The seed is not in
  `state`: pass it on every load or the restored order changes.
- Bookmarks (`marked` on context items, `assessmentStore.ts:342-372`) are not in `state` yet. Keep
  `testContext` for them until `state.session` carries bookmarks (`feat/test-item-bookmark`). From
  10.0 this no longer works: see "`testContext` is read only" below.
  Evidence: read, not run

### Restored template values are kept (PR #226)

Status: behaviour change
Do: nothing if you restore through `state` or `testContext`. Review screens that set
`item.variables` for a student now see the template values the student answered.

### Interactions, feedback and `readonly` follow the item context (PR #228)

Status: behaviour change; no API removed, timing kept
Members: `item.variables` / `item.responses` setters, subclass `Qti*InteractionCorrection`
Do: check these flows before upgrading.

- Review and replay screens that assign `item.variables` or `item.responses` and read the
  interactions right after: rendered interactions still take the values synchronously, and one that
  registers later picks them up. An answer the candidate just gave is not overwritten.
- An unanswered item no longer overwrites a `response` attribute set on an interaction.
- `Qti*InteractionCorrection` subclasses and the deep shadow queries and MutationObservers in the
  admin stats: the base class now adopts values itself, so re-check what they patch.
- A `readonly` attribute set from the start now applies.
  Evidence: read, not run

### `qtiContext` is provided by `qti-test`; `test-navigation.qtiContext` is an alias (Phase 3, PR #230)

Status: deprecated (the alias works unchanged); recommended — removed in 10.0, see “10.0 without the 9.x names” below
Members: `test-navigation.qtiContext` (the `qtiContext={runtimeQtiContext}` prop and the
read-then-write that merges the seed), `asSeed`
Do:

- Nothing breaks on upgrade. React sets the prop on `<test-navigation>` before the element is
  attached to `<qti-test>`; the alias holds the value and hands it over when the navigation
  connects, so the seed is in place before `test-container` shuffles. A story builds the elements
  in React's order and passes on 9.3.0 and on the new code.
- Recommended: put `qtiContext={runtimeQtiContext}` on `<qti-test>`, next to
  `configContext={PLAYER_CONFIG_CONTEXT}`, and drop the effect that merges the seed in afterwards.
  `runtimeQtiContext` already carries the seed. This is the same lesson as config: write on the
  element that provides it. `<test-navigation>` still fills in `testIdentifier` on load, into the
  same value.
- Behaviour change: components inside `<qti-test>` but outside `<test-navigation>` now read the
  context. Before they got an empty default.
- Writing the alias prints one console warning per element naming the replacement; the recommended
  move above removes it. Removal of the alias is in the next major: use `qtiTest.qtiContext`.
  Evidence: read from `AssessmentPlayerView.tsx:1481-1490` and `:2173-2218`, not run

### Components inside a test find it through context (PR #232)

Status: behaviour change; nothing required
Members: `postLoadTestTransformCallback`, `<template item-ref>` on `qti-test`
Do: nothing. Both are still set on `<qti-test>`. They are now also honoured when `test-container` or
the item-refs are rendered inside a component's own shadow root, where they used to be skipped
silently. Also, the library attaches a `ContextRoot` to the page on load, so a component that
upgrades before the element providing its context still gets the value; nothing changes for code that
registers in order.
Evidence: read from `AssessmentPlayerView.tsx:2173-2186` (`<template item-ref>` and the test
elements in light DOM), not run

### Deprecated members (PR #225)

Status: deprecated, removed in next major — removed in 10.0, see “10.0 without the 9.x names” below
Do: stop depending on `qti-test-context-updated`; `navItemLoading` / `navTestLoading` were never
set.

### Public test events get the `cito-` prefix (public events)

Status: recommended; nothing breaks on upgrade (old names are sent and handled until the next major)
Members: `qti-request-navigation`, `on-test-switch-view`, `qti-test-loaded`, `qti-assessment-test-connected`,
`qti-state-changed`, `qti-navigation-loading-started`, `qti-navigation-error`
Do:

- Listen for `cito-test-navigated` where you used `qti-request-navigation` as "the item changed":
  it is sent only after the navigation succeeded and rendered. In linear mode a refused navigation
  still fires `qti-request-navigation` but never `cito-test-navigated`.
- Rename the rest as you touch them: `cito-test-navigate`, `cito-test-switch-view`,
  `cito-test-rendered`, `cito-test-loaded`, `cito-test-state-changed`,
  `cito-test-navigation-started`, `cito-test-navigation-failed`. Table: `docs/public-api.mdx`, "Public events".
- `qti-navigation-loading-ended` stays for now but also fires on failure and cancellation; use
  navigated / failed instead.
  Evidence: read, not run

### Public item events get the `cito-` prefix (public events)

Status: recommended; nothing breaks on upgrade (old names are sent and handled until the next major)
Members: `qti-interaction-changed`, `qti-assessment-item-connected`
Do: rename as you touch them: `cito-item-response-changed` and `cito-item-rendered`. `detail` is
unchanged. Listening for both names runs your handler twice; pick one.

- `qti-assessment-item-connected`: `ItemPreview.tsx:80,196`, `ScalingItemPreview.tsx:224`,
  `AssessmentPlayerView.tsx:1319`, `ScreenshotPreviewPage.tsx:440`.
- `qti-interaction-changed`: `AssessmentPlayerView.tsx:966` (interaction replay log).
  Evidence: read, not run

### Bookmarks: `<test-bookmark>` replaces `marked` (test plugin architecture)

Status: recommended; nothing breaks on upgrade
Members: `<test-bookmark>`, `bookmarkedItems`, `state.session.plugins.bookmarks`
Do: put `<test-bookmark>Bookmark</test-bookmark>` in the toolbar next to the navigation instead of the
`onMarkCurrentItem` handler (`ToolBar.tsx`), read the marks with `bookmarkedItems(computedContext)` where the
navigation shows marked items, and drop `marked` on the context items (`assessmentStore.ts`). Persist nothing
extra: the marks are part of `state`, which you already store. Replaces the workaround of keeping `marked`
next to the state.

### Section link in item mode has an active item (#332)

Status: behaviour change (fix); nothing to do
Members: `navigate="item"`, `navigateTo`
Do: nothing, unless the host sends a `section` request (`navigateTo('section', id)` or a
`test-section-link`) while `navigate="item"`. Then the section's first item is now the current
item: `test-next`/`test-prev` work from it, and `test-check-item`, `test-end-attempt` and the
scoring buttons act on it. The whole section still renders.
Evidence: read, not run

## Next major

### A test with a forbidden branch target does not load; test-part rules always count (roadmap 1, T8b)

Status: breaking for invalid tests only
Members: `qti-test` loading (`test-container`, `qtiTransformTest`), `qc-test-items-skipped`, `qc-test-end-reached`
Do: check your tests' `qti-branch-rule` targets. One that points back, into another test part, from a
test part to anything but a later test part, or inside a `qti-assessment-section-ref`'s section from
outside it (info model §2.8.3.2, §7.5; impl. guide §4.5.3 for "later") now stops the test loading, with the rule in the console
error; before, it was ignored with a warning. Fix the target. Also new: a test part's own
`qti-pre-condition` and `qti-branch-rule` count when the candidate moves on to the next part, also
after a nonlinear part, and on a fresh start; before, only in a linear part.
Evidence: not surveyed; whether this host's tests have branch rules is unknown

### Drag-and-drop interactions don't disable their targets at `max-associations` by default

Status: behaviour change; none for this host
Members: `configContext` (`disableAfterMaxReached`, `disableAfterIfMaxChoicesReached`)
Do: nothing. Without the option, match, gap match, associate and order now let the candidate go over
`max-associations` and show the max-selections message, as choice interactions already did. This host
sets `disableAfterIfMaxChoicesReached: true` (`frontend/packages/ui/src/assessment-player/AssessmentPlayerView.tsx:99`), which keeps targets disabled at the maximum.
Drop the option to get QTI's behaviour (go over, see the message).
Evidence: read from `frontend/packages/ui/src/assessment-player/AssessmentPlayerView.tsx:99`, not run

### A match interaction without `max-associations` allows one association (Q13-L2-D110)

Status: breaking
Members: `qti-match-interaction` `max-associations` / `min-associations`
Do: items that leave `max-associations` out now take QTI's default of 1, so the candidate can make
one pair without a message; a second is reported with the max-selections message. If your items rely on the old
unlimited default, add `max-associations="0"` (unlimited) or the real limit to them. `min-associations` now defaults to 0, so an untouched match is no longer reported as
"Please select at least 1 association."
Evidence: not surveyed; whether CitoTestUit's items set `max-associations` is unknown

### Response processing publishes once; outcome events carry only the final values (feat/processing-as-backend)

Status: none
Members: `qti-outcome-changed`
Do: nothing; CitoTestUit does not listen for it. The item context is now published once at the end of
an attempt instead of at every step, which the host only notices as fewer updates.
Evidence: grep of the PrototypesQTI checkout for `outcome-changed`, not run

### completionStatus follows QTI: no longer "answered" (feat/completion-status-qti)

Status: breaking
Members: `completionStatus` (item variables, test context, computed context)
Do: stop reading `completionStatus === 'completed'` as "the candidate answered". It is now `not_attempted`
until the item is shown, `unknown` while it is shown, and `completed` only after an attempt ended
(`processResponse()` or end attempt). For "answered", read `valid && !isDefaultResponse` of the item in the
computed context (or `itemContext.valid` on the item).

- `frontend/packages/ui/src/assessment-player/nav-list.tsx:150-157`, `questionHeader.ts:31`,
  `hasRecordedWork.ts:18-19`: nav pill, badge and recorded work read `completed`.
- `frontend/apps/student/.../stores/assessmentStore.helpers.ts:92` (`answered`) and the scorer-view
  templates `paging-template-{list,nav,thumbs}.html`: same.
- `frontend/apps/admin/.../review/utils/responseUtils.ts:136-138, 319`: review counts.
- Backend `AssessmentResultXmlBuilder.cs:81-83, 297-308` skips `not_attempted` items: still correct, a
  presented item is never `not_attempted`.
- `AssessmentPlayerView.tsx:2197` and `StudentAssessmentReviewDialog.tsx:99` use `'not-attempted'` with a
  hyphen, which is no QTI value: use `'not_attempted'`.
  Evidence: read from `frontend/` and `QtiBackend.Core/`, not run

### One vocabulary for parts and states (feat/parts-states-vocabulary)

Status: breaking in the next major; old names still set in this one
Members: `::part(button)`, `internals.states` (stats)
Do: `::part(button)` is unchanged. Where the stats code reads `internals.states` of a choice or chip,
the names it will see are the new ones from qti-theme `CONTRACT.md` §3 (`chip`, `lifted`, `used`,
`candidate-partial`, `answer-key`) next to the old ones; read the new ones. Any own CSS on
`::part(drag)`, `::part(drags)` or `::part(correction-*)` moves to `::part(chip)`, `::part(bank)`,
`::part(correction candidate-correct)`.
Evidence: read from `AssessmentPlayerView.tsx`, `ttsControls.ts`, not run

### Public events renamed `qc-*` (feat/parts-states-vocabulary)

Status: breaking for the 7.x names; `cito-*` deprecated, still sent for one major — removed in 10.0, see “10.0 without the 9.x names” below
Members: `qti-request-navigation`, `on-test-switch-view`, `qti-navigation-loading-started`, `qti-test-loaded`, `qti-assessment-test-connected`, `qti-interaction-changed`, `qti-outcome-changed`, `qti-state-changed`, and the `cito-test-navigation-started` listener
Do: listen to and dispatch the `qc-*` names (`cito-test-navigate` → `qc-test-navigate`, `cito-test-rendered` →
`qc-test-rendered`, `cito-item-response-changed` → `qc-item-response-changed`, …; same `detail`). The `cito-*`
names are still sent and handled for one major, so this can wait, but the 7.x names (`qti-request-navigation`, `on-test-switch-view`, `qti-navigation-loading-started`, `qti-test-loaded`, `qti-assessment-test-connected`, `qti-interaction-changed`, `qti-outcome-changed`, `qti-state-changed`) are no
longer sent or handled: the navigation fallback that dispatches `qti-request-navigation` and the loading spinner on `qti-navigation-loading-started` move to `qc-test-navigate` and `qc-test-navigation-started` in the same upgrade; `cito-test-navigation-started` keeps working until then.
Evidence: read from the event table of the public-API survey (C), not run

### Theme inputs renamed `--qc-*`; buttons read `--button-*` (feat/parts-states-vocabulary)

Status: recommended; old names read as fallbacks for one major
Members: `--test-button-*` (`ttsControls.ts:28-39`), `::part(button)`
Do: the seven `--test-button-*` values on `test-item-to-speech` become `--button-*` (`--button-size`,
`--button-border-color`, `--button-background-color`, `--button-color`,
`--button-hover-background-color`, `--button-selected-background-color`, `--button-selected-color`);
the selected TTS button also carries `:state(selected)`. `::part(button)` is unchanged. Brand colours,
when the player sets any, go in `--qc-*` on `:root` (CONTRACT §8, §11).
Evidence: read from `ttsControls.ts:28-55`, not run

### Validity messages are timed like a native form (feat/parts-states-vocabulary)

Status: behaviour change; nothing required
Members: `configContext` (`validationDisplayMode: 'none'`, `reportValidityAfterScoring: false`)
Do: nothing. With `'none'` no message is rendered, before or after. What changed underneath: a too-few
message (below `min-choices`, `min-associations`, `min-strings`) now shows only after a submit or end
attempt, too-many shows at once, and validity is set from the first render. The reason given for
`'none'` in `AssessmentPlayerView.tsx:80-108` (emptying a match interaction or tabbing out of an
untouched extended text popped "select at least one …") no longer happens with the default
`'inline'`, so `'none'` is now a choice, not a workaround. Keep it if students should never see a
message, also not after an end attempt.
Evidence: read from `AssessmentPlayerView.tsx:80-108`, not run

### Position object is a real interaction; graphic associate follows QTI (feat/parts-states-vocabulary)

Status: breaking (graphic associate `max-associations` default, position object response); review stats keep working
Members: `QtiPositionObjectInteraction` (subclassed by `StatsInteractionMixin`), `QtiGraphicAssociateInteractionCorrection`
Do:

- `qti-position-object-interaction` now extends `Interaction` and records a `point` response: one
  `"x y"` per placement, the object's centre in the stage image's own pixels, `max-choices` default 1.
  Before, it recorded nothing, so stored attempts have no value for it. Review stats will now see
  coordinates; group them into areas (the item's `qti-area-mapping`) before counting, or every
  placement is its own row. The `-stats` subclass in `genericInteractionStats.ts:54` still works:
  the class is still exported from `@citolab/qti-components` and `render()` still chains.
- `qti-graphic-associate-interaction` without `max-associations` now allows one line (the QTI
  default); an item that relied on unlimited lines needs the attribute. A pair is undirected, so
  "B A" is stored as the existing "A B", and a point cannot pair with itself. The review fixture
  `graphic-associate.xml` sets `max-associations="2"` and is not affected. The correction class keeps
  its name.
  Evidence: read from `genericInteractionStats.ts:1-60`, `reviewStatsModel.ts:64-74`,
  `withStats.ts:120-160`, `review-interactions/items/graphic-associate.xml:23`, not run

### The test plugins moved to `@qti-components/extended` (feat/extended)

Status: breaking
Members: `<test-item-to-speech>`, `test-tts-*`, `<test-item-link>`, `<test-scoring-buttons>`, `<test-scoring-feedback>`,
`<test-stamp>`, `<test-bookmark>`, `bookmarkedItems`, `ttsElements` (and every other plugin listed in the changeset)
Do: add `@qti-components/extended` as a dependency next to `@citolab/qti-components` (its peer, same major) and import it once
where the player registers the components (`import '@qti-components/extended';`, next to the import of
`@citolab/qti-components`). The umbrella and `/corrections` no longer register these tags, so without
the import `<test-item-to-speech>` and its buttons stay unknown elements and nothing is read aloud.
Tags, attributes, parts and `--test-tts-*` tokens are unchanged, so `ttsControls.ts` and its CSS stay
as they are. Import `bookmarkedItems` from `@qti-components/extended`, not the umbrella.

The same import registers `<test-stamp>`, which the player renders throughout (`AssessmentPlayerView.tsx:2220-2674`,
the outer one wrapping the stamped header and four nested ones), so without it the header renders nothing. It also
registers `<test-item-link>`, `<test-scoring-buttons>` and `<test-scoring-feedback>`, which
the student app's templates use (`apps/student/src/features/assessment/components/templates/paging-template-*.html:2`,
`scorer-template.html:10,21`). No code was found that loads those template files, so they may be unused.

The JSX types move too: the TSX in `AssessmentPlayerView.tsx:2319-2324` and `AssessmentOverviewScreen.tsx:46-54`
writes `<test-item-to-speech>` and `<test-tts-*>`, which `@citolab/qti-components/react` no longer lists. In
the `declare module 'react'` block (`AssessmentPlayerView.tsx:66-76`), add
`import type { CustomElements as ExtendedElements } from '@qti-components/extended/react';` and extend both:
`interface IntrinsicElements extends CustomElements, ExtendedElements`.
Evidence: read from `frontend/packages/ui/src/assessment-player/ttsControls.ts:1-31`,
`AssessmentPlayerView.tsx:30,66-76,2319-2324`, `questionHeader.ts`, `AssessmentOverviewScreen.tsx:46-54`,
`stimulus-references/applyStimulusReferences.ts`, not run

### Zoom: `<test-zoom-in>`, `<test-zoom-out>`, `<test-zoom-reset>` replace the own zoom (test plugin architecture)

Status: recommended; nothing breaks on upgrade
Members: `<test-zoom-in>`, `<test-zoom-out>`, `<test-zoom-reset>`, `zoomLevel`, `state.session.plugins.zoom`
Do: with `@qti-components/extended` imported (see above), put the three buttons in the toolbar instead of the `onZoomIn` / `onZoomOut` / `onResetZoom` and
`zoomLevel` props (`ToolBar.tsx:14-17, 124-142`); `test-zoom-reset` shows the percentage itself. Drop
the `zoomLevel` state, `clampZoom` and the handlers (`AssessmentPlayerView.tsx:215, 523-545`) and the
effect that sets `style.zoom` on the main content or the vertical document (`:411-434`): the plugin
sets `zoom` on each rendered `qti-assessment-item`, so the side pane stays unscaled in vertical mode
without the switch. `step="0.1" min="0.5" max="2"` are the defaults, the same as `clampZoom`. The level
is part of `state`, which you store, so it survives a reload; where the host needs it (the `zoom_in` /
`zoom_out` log lines, or chrome of its own in the content area that should scale along) read
`zoomLevel(computedContext)` on `qc-test-state-changed`. Replaces the workaround of zooming the
content element from React state.
Evidence: read from `frontend/packages/ui/src/assessment-player/ToolBar.tsx:14-17,124-142`,
`AssessmentPlayerView.tsx:213-216,411-434,523-545`, not run

### Nested sections and session control follow QTI (roadmap 1, T1a)

Status: behaviour change; nothing required unless the package nests sections or declares part of a
`qti-item-session-control` below another one
Members: `computedContext` (`testParts[].sections`, `ComputedItem.maxAttempts`, `showFeedback`,
`showSolution`, `allowSkipping`)
Do: nothing for a package with one level of sections and at most one `qti-item-session-control` per
path. Otherwise:

- A nested section is listed once in `computedContext.testParts[].sections`, with only its own
  item-refs; its outer section no longer lists them too, so every item is in the context once (item
  numbers no longer skip). An outer section that only holds subsections has `items: []`.
- Session control inherits per attribute: an item-ref that declares only `show-feedback` keeps its
  section's `max-attempts`, where it used to fall back to the defaults (implementation guide §4.4.2);
  a nested section inherits from its parent section, not from the test part.

Evidence: read from source, not run against the host's packages

### Session control as `item.sessionControl` (roadmap 1, T1b)

Status: breaking
Members: `computedContext` (`ComputedItem.maxAttempts`, `showFeedback`, `showSolution`,
`allowSkipping`)
Do: read `item.sessionControl.maxAttempts` (and `.showFeedback`, `.showSolution`,
`.allowSkipping`) instead of the flat fields, which are gone. `sessionControl` also carries
`allowReview`, `allowComment` and `validateResponses`, all resolved; type `SessionControl` from
`@qti-components/base`. A context the host builds itself (in tests) needs `sessionControl` on
every item. Stamp templates that print one of the four fields read `item.sessionControl.<name>`.
Evidence: searched the host source for the four names (stamp templates included): no reads of the computed item, not run

### Navigation and submission mode from the test part only (roadmap 1, T1d)

Status: breaking
Members: `computedContext` (`testParts[].sections[].navigationMode`, `submissionMode`),
`qti-assessment-section` (`navigationMode`, `submissionMode`)
Do: read `testParts[].navigationMode` and `submissionMode` instead of the section's, which are gone;
a context the host builds itself (in tests) drops them from its sections. The QTI 3 XSD defines both
attributes on `qti-test-part` only, so a `navigation-mode` or `submission-mode` on a
`qti-assessment-section` is now ignored: the part's mode decides Prev and Next, jumps between items
and the attempts lock. A package that relied on a linear section inside a nonlinear part moves
those items into a linear test part of their own.
Evidence: read from qti-components source; the host source was not searched, not run

### Next and Previous follow the test's order in nested sections (roadmap 1, T1)

Status: behaviour change (a fix); nothing required
Members: `<test-next>`, `<test-prev>`, `computedContext` (`testParts[].itemOrder`, new)
Do: nothing. Where a section's item-refs and subsections interleave, Next and Previous now go in
document order; before, they followed `computedContext.testParts[].sections` (depth first), and in a
linear part Next could get stuck. A host that walks the items itself reads them in order with
`itemsInOrder(testPart)` from `@qti-components/test` instead of flattening `sections`.
Evidence: read from qti-components source; the host source was not searched, not run

### A shuffled section keeps its subsections (roadmap 1, T4)

Status: behaviour change (a fix); nothing required
Members: `qti-ordering shuffle="true"` at load, `postLoadTestTransformCallback` (the test XML it gets)
Do: nothing. In a section with `<qti-ordering shuffle="true">`, a subsection now moves as one section
and stays in the test, with its rubric blocks and session control; before, its item-refs were
lifted into the parent and the subsection dropped. Only a subsection with `visible="false"` and
`keep-together="false"` still merges into the parent, and its items keep its session control. A
`visible="true"` subsection with `keep-together="false"` now stays together, as implementation
guide §4.5.2 says. A transform callback that expected only top-level sections after shuffling sees
the subsections.
Evidence: read from qti-components source; the host source was not searched, not run

### Tests with `qti-selection` present only the selected items (roadmap 1, T4)

Status: behaviour change (a fix); check stored sessions of tests that select
Members: `qtiContext` (`seed`), `state`, `postLoadTestTransformCallback` (the test XML it gets)
Do: a section with `<qti-selection select="n">` now presents `n` of its item-refs and subsections,
the required ones always, chosen by the seed in `qtiContext` (implementation guide §4.5.1); before,
every item was presented. Pass the same seed on resume, or other items are selected. A stored state
with answers for an item the selection leaves out (saved before this change) is restored without
them, with a console warning, and the next state leaves them out. `with-replacement="true"` can add
a clone of an item-ref with its own identifier (`item-3#2`). A selection QTI calls an error (fewer
than the required items, more than there are without replacement) stops the test loading. The
transform callback gets the test with the selection applied.
Evidence: read from qti-components source; the host source and content were not searched, not run

### `computedContext` is derived anew on every update (roadmap 1, T2c)

Status: behaviour change (a fix); nothing required
Members: `computedContext`, `initContext` (on `test-navigation`)
Do: nothing. `test-navigation` derives the whole context on every update from the test, the item
facts, the test and session contexts and `initContext`, instead of copying the previous context and
changing it. Two things can be seen: a field taken out of `initContext` is gone at the next update
(before, it stayed), and an item's `maxScore` follows its current `MAXSCORE` (before, it lagged one
update behind).
The `completionStatus`, `score` and `maxScore` that `initContext` passes
(`AssessmentPlayerView.tsx:2190-2216`) were already replaced by the computed values, and still are;
roadmap 1 T2b moves `initContext` under `item.data`.
Evidence: read from qti-components source and `AssessmentPlayerView.tsx`, not run

### Each item's `lifecycle` and `rules` in `computedContext` (roadmap 1, T3b2a)

Status: recommended
Members: `computedContext` (`ComputedItem.lifecycle`, `ComputedItem.rules`)
Do: nothing is required; the fields are new and nothing changes behaviour yet. A control or stamp
that works out from `numAttempts`, `sessionControl` or `done` whether the candidate may end an
attempt, skip, see feedback, review or see the solution can read `item.rules` instead
(`mayEndAttempt`, `maySkip`, `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`,
`attemptsLeft`), and `item.lifecycle` for the session's QTI state. T3b2b moves the built-in
controls to them and changes `done` to mean closed, with its own entry.
Evidence: added from the library change; the host's reads were not searched for this entry

### Item session control follows QTI: no "optimal" stop, linear Next ends the attempt (roadmap 1, T3b2b)

Status: behaviour change (a fix)
Members: `computedContext` (`ComputedItem.done`, `rules`), `<test-end-attempt>`, `<test-next>`,
`navigateTo`, `qc-test-navigation-failed`, `qti-feedback-*`, the attempts lock, the corrections
overlay (`show-solution`)
Do: check the flows below against the tests this host delivers; nothing in the API is removed.

- `done` means the item session is over: its attempts used (`max-attempts`, 0 unlimited) or a
  completed adaptive item. A right answer with attempts left is no longer `done`.
- `<test-end-attempt>` stays enabled after a right answer while attempts are left.
- In a linear part with individual submission, Next no longer waits for a right answer or a used
  attempt: it ends the attempt the candidate did not end and leaves the item. It waits only while
  `allow-skipping="false"` has no answer or `validate-responses` an invalid one; `navigateTo` is
  refused the same way, with `qc-test-navigation-failed` and `details: { reason, itemId }`.
- `allow-skipping="false"` no longer refuses an invalid answer, only a skipped one; use
  `validate-responses="true"` for that.
- A completed adaptive item is locked like any other closed item.
- With `show-solution`, the correct response shows once the attempts are used, not after a right
  answer with attempts left.
- In a simultaneous part `<test-end-attempt>` is disabled from roadmap 1, T6: see "A simultaneous part
  is a paper exam" below.

Evidence: from the library change; the host's tests and code were not searched for these flows

### The candidate's comment under `allow-comment` (roadmap 1, T3c)

Status: recommended; nothing breaks on upgrade
Members: `qc-test-update-comment`, `QtiTestStateItem.comment`, `computedContext` (`ComputedItem.comment`,
`rules.mayComment`)
Do: nothing is required. A host that lets candidates comment on an item (QTI `allow-comment`) sends
`qc-test-update-comment` `{ itemId, comment }` from inside `<test-navigation>` instead of keeping the
comment beside the state; it is then stored in `QtiTestState` and restored with it.
Evidence: added from the library change; the host's code was not searched for comments

### Host fields arrive under `item.data` (roadmap 1, T2b)

Status: breaking (10.0); nothing required
Members: `initContext` (on `test-navigation`), `computedContext` and `stampContext` items
Do: nothing. The fields passed through `initContext` (`AssessmentPlayerView.tsx:1031-1051`: `name`,
`seqNr`, `completionStatus`, `score`, `maxScore`) now arrive under `data` on each item, no longer at
its top level. None is read back: `nav-list.tsx` and `completionStatusMap`
with `isItemAnswered` (`AssessmentPlayerView.tsx:748-779`) read only computed fields (`active`,
`categories`, `response`, `completionStatus`, `numAttempts`, `identifier`, `label`), and `completionStatus`, `score` and `maxScore` were
already replaced by the computed values. Fields of the restored `testContext` beyond an item
context's own (`variables`, `state`, `readonly`, `disabled`) no longer reach the items either. The
`initContext` mapping can go, or stay for later use under `data`.
Evidence: read from qti-components source, `AssessmentPlayerView.tsx` and `nav-list.tsx`
(`packages/assessment-player/src`), not run

### `computedContext` is the tree of the test (roadmap 1, T2d)

Status: behaviour change; required only for a package with `with-replacement`
Members: `computedContext`, `<test-stamp>` (`activeTestpart.items`), `qti-stamp-context-updated`,
`<test-scoring-feedback>` (`data-informational`)
Do: nothing for a package without `with-replacement`. The player never walks `computedContext`
itself: it reads the stamp's `activeTestpart.items` from `qti-stamp-context-updated` (`AssessmentPlayerView.tsx:559-567, 1662`,
`nav-list.tsx:258`), which keeps its shape. Two things can be seen: `activeTestpart.items` now
follows the test's document order where a section's item-refs and subsections interleave (before,
depth first), and a `with-replacement` clone's `identifier` is the item-ref it copies (`item-3`),
with the id to navigate to in `instance` (`item-3#2`). Navigating with `item.identifier`
(`nav-list.tsx:387, 477`) is right for every item that is not such a clone; a package that uses
`with-replacement` navigates with `item.instance`. Roadmap 1 T2a reshapes the stamp's view, with its
own entry.
`<test-scoring-feedback>` (registered for `scorer-template.html`) shows `data-informational` only
for an item in `configContext.infoItemCategory`, which this host does not set: nothing changes.
Evidence: read from qti-components source and `frontend/packages/ui/src/assessment-player/`, not run

### The stamp's view and `qc-stamp-context-updated` (roadmap 1, T2a)

Status: recommended
Members: `qti-stamp-context-updated`, `qc-stamp-context-updated` (new), `StampContext`
Do: listen to `qc-stamp-context-updated` instead of `qti-stamp-context-updated`
(`onqti-stamp-context-updated` at `AssessmentPlayerView.tsx:2222`, handled at `:559-567`); the old
name is sent next to it until the next major, with the same `detail`. What the player reads,
`activeTestpart.items` (`AssessmentPlayerView.tsx:1662`, `nav-list.tsx:258`), is part of the
stamp's documented contract (`view`, `test.title`, `test.plugins`, `activeTestpart.items`,
`activeTestpart.sections`, `activeItem`) and keeps its shape; type it with `StampContext` from
`@qti-components/extended`. The fallback to a top-level `stampContext.items` (`:1663`) never
matched anything and can go.
Evidence: read from qti-components source and `frontend/packages/ui/src/assessment-player/`, not run

### Interaction replay listens to 7.x events and writes into the item's DOM (next major)

Status: breaking; the replay stops recording silently on upgrade
Members: `qti-interaction-changed`, `qti-test-context-updated`, `qti-request-navigation`,
`qti-assessment-test-connected`, `qtiTest.testContext`, `navigateTo`, interaction `response`,
`::part(textarea)` / `::part(input)`
Do:

- Recording (`AssessmentPlayerView.tsx:1005-1043`, `interactionReplayBuffer.ts`) listens to
  `qti-interaction-changed`, `qti-test-context-updated`, `qti-request-navigation` and
  `qti-assessment-test-connected`. `next` no longer sends these 7.x names, so no
  `interaction_changed` or `navigation` log is written and the replay of a 10.x delivery is empty.
  Listen to `qc-item-response-changed` (its `detail.response` is the value, so the read of
  `testContext` one `requestAnimationFrame` later can go), `qc-test-state-changed` (instead of
  `qti-test-context-updated`), `qc-test-navigate` / `qc-test-navigated` and `qc-test-loaded`.
- Only response identifiers starting with `RESPONSE` are recorded (`recordInteractionSnapshot`);
  items with other response identifiers are left out of the replay without a word. Record every
  response identifier.
- The replay player (`applyStudentResponsesToLiveRoot.ts`) writes into shadow-root
  `[part="textarea"]` / `[part="input"]` fields, sets a `data-replay-selected` attribute on
  `qti-simple-choice` and `-stats` elements, and walks shadow roots with `deepQuerySelectorAll`.
  None of that is host API (`plans/host-api.md` → The rule): it breaks on any change inside an
  interaction. Show a moment of the replay by assigning `qtiTest.state` (or `item.variables` in a
  review `qti-item`) with the values at that time, which every interaction restores itself.
- Snapshot times (`snapshots[].ms`) come from the frontend buffer's own clock, while navigation and
  other logs use the server's `CreatedAt`; the backend (`ReplayLogNormalizer`) mixes both, so the
  timeline can drift. Stamp every logged action with one clock.

Recommended direction (roadmap 2, the CitoTestUit pilot; not decided): the replay log becomes the
delivery engine's command log. `@qti-components/delivery` records coalesced commands
(`responseChanged { instance, responseIdentifier, value, at }`, navigation, end attempt, hand-in)
with `at` from its injected clock, using the same coalescing the replay buffer has today (500 ms,
long text at most every 1.2 s): never per keystroke. `DeliveryState` stays the snapshot for resume;
the log is an append-only side channel the host may store. Replay folds the log through the same
reducer up to time t, in the browser or on the backend, so it needs no DOM writes and keeps the
structured values (no comma- or `&`-joined strings).
Evidence: read from CitoTestUit `origin/main` (frontend `packages/ui/src/assessment-player`,
backend `DeliveryReplayService`, `ReplayLogNormalizer`, `ReplayInteractionSynthesizer`) on
2026-11-27; not run

### Options against QTI: `auto-score-items` and `reportValidityAfterScoring` deprecated (roadmap 5, phase 5)

Status: deprecated in 10.0 (both still work and warn once), removed in 11 — removed in 10.0, see “10.0 without the 9.x names” below
Members: `auto-score-items` (on `test-navigation`), `configContext` (`reportValidityAfterScoring`,
`inlineChoicePrompt`, `infoItemCategory`, `validationDisplayMode`, `disableAfterIfMaxChoicesReached`)
Do: nothing yet. Then:

- `auto-score-items` (`AssessmentPlayerView.tsx:2188`) is the player's only scoring in the browser;
  it uses no `test-end-attempt` or `test-submit`, and `assessmentStore.helpers.ts:72` reads `SCORE`.
  It is replaced by scoring that follows the test part's `submission-mode` (roadmap 1, T6). That
  phase's entry says what to change.
- `reportValidityAfterScoring: false` (`:100`): drop it once on 10.0. From 10.0 validity is reported
  when an attempt ends or a part is submitted, and `validationDisplayMode: 'none'` (`:106`) already hides
  every message.
- `inlineChoicePrompt: '&nbsp'` (`:101`) is set as text, not HTML (the trigger renders the prompt
  string through a Lit text binding), so it shows the literal characters `&nbsp`. For an empty prompt, use `''` (an empty placeholder is kept), or `'\u00a0'`.
  The option itself is gone in 10.0: see "No `inline-choice-prompt`" below.
- `infoItemCategory` and `validationDisplayMode` stay (10.0: attributes on `qti-test`). The T2d
  entry above says this host does not set `infoItemCategory`; it does now (`:109`,
  `infoItemCategory.ts`).
  Evidence: read from qti-components source and `frontend/packages/ui/src/assessment-player/`, not run

### A simultaneous part is a paper exam (roadmap 1, T6)

Status: behaviour change
Members: `auto-score-items`, `submit()` / `qc-test-submit`, `<test-end-attempt>`,
`<test-scoring-feedback>`, `qc-test-part-submitted` (new), `numAttempts` and `completionStatus` in `state`
Do: call `qtiTest.submit()` when the candidate hands in, before the last state is saved; drop
`auto-score-items` once every test part is simultaneous. Then:

In a part with `submission-mode="simultaneous"` (QTI 3 info model §2.8.2, §5.159):

- Every answer change, and an item's first showing, is scored in the background, `auto-score-items`
  or not, but no attempt ends:
  `numAttempts` stays 0 and `completionStatus` stays `unknown` until the part is submitted. The
  saved `state` holds the scores at any moment.
- No feedback shows before the part is submitted, and `<test-scoring-feedback>` shows only
  `data-in-progress`; after it `show-feedback` decides, and its default (`false`) keeps both so.
  `<test-end-attempt>` is disabled, `qc-test-end-attempt` is ignored, and items are not locked.
- An item whose `SCORE` is `external-scored` is not scored in the background, as with
  `auto-score-items`.
- `submit()` (or `qc-test-submit`, `<test-submit>`) submits the part: each opened item gets
  `numAttempts` 1 and `completionStatus` `completed` and is locked, then `qc-test-part-submitted`
  `{ testPart, items }`, then the test's outcome processing and `qc-test-submitted`.
- Adaptive items are invalid there (§5.159); they run once, without their loop.

- The fixtures under `apps/student/.storybook/storybook-assets` and `e2e/fixtures` use simultaneous
  parts, so this is CTU's case. The hand-in (`useAssessmentQueries.ts:300`) sets the session state
  only; nothing calls `submit()` today, so without it no item ever gets its attempt or `completed`.
- The navigation pills (`nav-list.tsx:154`) count `completionStatus === 'completed'` as done. Under
  `auto-score-items` every answer set it; now it comes only at hand-in, so an answered item shows
  `incomplete` (from its response) until then. Read the response, or `rules.done`, for "answered".
- `storybookReviewData.ts:143` defaults a missing `numAttempts` to `'1'`; a state saved before
  hand-in now holds `'0'`.

Evidence: read from `AssessmentPlayerView.tsx:2188`, `nav-list.tsx:150-171`,
`useAssessmentQueries.ts:290-310`, `storybookReviewData.ts:140`, not run

### Test outcome processing reads submitted responses only (roadmap 1, T8d3)

Status: behaviour change towards QTI (minor)
Members: the test's outcome processing (`submit()`, `outcomeProcessing()`, `getOutcome()`), branch
rules and pre-conditions; `testContext` and `state` are unchanged
Do: nothing, unless a test's outcome processing, branch rule or pre-condition reads an item's
response variable (`Q01.RESPONSE`, or `qti-test-variables` over one). That now reads the response
as the candidate last submitted it, NULL before the first submission (info model §7.47:
"unsubmitted responses are not available during expression evaluation"). An item's responses are
submitted when its attempt ends (end attempt, Next in a linear part, `auto-score-items` on every
change) or when its simultaneous part is submitted. A resumed `state` counts an item with
`numAttempts` above 0 as submitted. Outcomes such as `SCORE` read as before. A plain `Q01.RESPONSE`
on an item selected twice in a simultaneous part now reads the last instance, not NULL.
For this host (simultaneous parts): outcome processing after `submit()` reads the same values as
before, since the part is submitted first. New: when a time limit on the test or a part runs out,
the submitted items are followed by the test's outcome processing (§2.9), so the test outcomes in
the next `state` are current without `submit()`.
Evidence: read from qti-components source; the host's tests were not checked for response lookups, not run

### `src` on `qti-test`; `test-url` on `test-container` deprecated (roadmap 5 phase 2)

Status: recommended (deprecated alias until 11) — removed in 10.0, see “10.0 without the 9.x names” below
Members: `test-container` `test-url`
Do: move the URL from `<test-container test-url={…}>` (`AssessmentPlayerView.tsx:2272, 2492, 2515`)
to `<qti-test src={…}>`, and keep `<test-container>` empty. `test-url` keeps loading the test until
11, with one console warning per container. Two things to move along with it:

- The styles select the container by its attribute: `:host([test-url])` in `verticalItemCss.ts:11`
  and the media query at `AssessmentPlayerView.tsx:148`. Without `test-url` they no longer match;
  select `:host` (the container) instead.
- `custom-elements.d.ts:20` declares `'test-url'` on `test-container`; add `src` to `qti-test`.

When both are set, `src` wins.
Evidence: read from qti-components source and `AssessmentPlayerView.tsx`, not run

### The test starts by itself: `state` may be a promise, `start-at`, `navigate` defaults to `item` (roadmap 5 phase 2)

Status: breaking (10.0); required
Members: `navigate` (now defaults to `item`), `state` (a promise too), `start-at` (new), `testContext`
(assigning it is deprecated), `navigateTo`, `test-navigation` `qtiContext` (deprecated)
Do: today the player leaves `navigate` unset in item mode, assigns `testContext` in the
`qti-assessment-test-connected` effect (`AssessmentPlayerView.tsx:1501-1510`) and then navigates to
the saved item itself (`:1519-1552`, `navigateToItem` → `navigateTo`, `:792`). From 10.0 the test
starts by itself on its first item, so the player's own `navigateTo` comes second: item 1 shows
first, and in a linear part the jump to the saved item is refused unless it is item 2. Instead:

- assign `qtiTest.state = stateFromContexts(testContext, { navItemRefId: testContext.navItemId })`
  when the element is created, before it loads (the context is already fetched before mount,
  `assessmentLoader.ts:91`), and save `qc-test-state-changed` from then on;
- drop the first navigation (`initialNavigationDoneRef`, `:1519-1552`); the test opens the saved
  item, or the first reachable one for a new session. Keep `navigateToItem` for the candidate's
  own navigation and the watchdog (`:836`);
- set `navigate="section"` as an attribute in the JSX (`:2173`) for section and vertical mode,
  not in the effect (`:1047-1048`), which runs after the test may have started by item. Vertical
  mode's own section (`VERTICAL_SECTION_ID`) is opened by the saved `navSectionId`, or by
  `start-at` on its first item;
- set the seed on `qti-test` (`qtiTest.qtiContext`), not on `test-navigation` (`:242-249`,
  `:1483-1487`, deprecated alias). The state keeps it (`session.seed`), so a resume uses the seed
  the session started with.

Evidence: read from qti-components source, `AssessmentPlayerView.tsx` and
`apps/student/src/features/assessment/utils/assessmentLoader.ts`, not run

### `testContext` is read only: assigning it is ignored (roadmap 1, T8d2)

Status: breaking (10.0); required
Members: `testContext` (assigning it is ignored), `state`, `stateFromContexts`
Do: the effect that assigns `testRef.current.testContext = { ...testContext }`
(`AssessmentPlayerView.tsx:1508`, in `:1501-1510`) now restores nothing and logs a warning: the
test context is derived from the test's state after every change. Restore with
`qtiTest.state = stateFromContexts(testContext, { navItemRefId: testContext.navItemId })`, as the
entry above says. Reading `testContext` keeps working, and its values are strings, which
`hasRecordedWork.ts` and `interactionReplayBuffer.ts` already expect. The bookmarks (`marked`,
`assessmentStore.ts:340-372`) can no longer ride on `testContext`: keep them in the host's store,
or in `state.session.plugins` through the bookmark plugin. The stale copy under
`Prototypes/CitoTestUit` assigns it too (`AssessmentPlayerView.tsx:714`).
Evidence: read from qti-components source and `AssessmentPlayerView.tsx`, not run

### Time limits are measured; `state` holds the time spent (roadmap 1, T5b)

Status: behaviour change; nothing required
Members: `state`, `qc-test-state-changed`, `clock`, `computedContext`, `timing-save-interval`,
`pause-when-hidden`
Do: nothing. A test with `qti-time-limits` now measures the time spent and saves it in
`state.session.timing`, which you already store; a test without them saves no timing. While a
limit is in force, `qc-test-state-changed` also fires every 10 seconds and when the page is hidden:
if you send every state to a server, expect those saves, or set
`configContext.timingSaveInterval`. Time keeps running in a hidden tab unless you set
`configContext.pauseWhenHidden`.
`computedContext.time` gives the time spent and left. To count on the server's time, set
`qtiTest.clock = syncedClock(serverNow)` from `@qti-components/delivery`.
Evidence: no `qti-time-limits` in the host's source or packages (grep), not run

### When a time limit runs out, its items close and `qc-test-time-up` is sent (roadmap 1, T5b)

Status: behaviour change; nothing required
Members: `qc-test-time-up`, `qc-test-part-submitted`, `computedContext`
Do: nothing. In a test with `qti-time-limits`, when a `max-time` runs out (without
`allow-late-submission`) the item on screen is scored as it stood and every item under the limit is
closed and disabled; `qc-test-time-up` (`{ scope, identifier }`) is sent. The test is not submitted:
listen for the event and call `submit()`, or place `<test-time-up>`, if you want that.
In a part with simultaneous submission nothing is scored at time-up (its answers were scored as
they changed): the items under the limit are submitted, each opened item's attempt counted, and a
limit on the test or the part sends `qc-test-part-submitted` (roadmap 1, T5 follow-up).
Evidence: no `qti-time-limits` in the host's source or packages (grep), not run

### The correction paint is the corrections package's own sheet (roadmap 5, phase 3)

Status: breaking (10.0)
Members: `item.css`, `@citolab/qti-components/corrections-css`, `/corrections.css`
Do: the theme no longer paints the verdicts, the answer key or the correction badges. Where the host
shows corrections, add the corrections sheet to the `<template><style>` it already puts in
`test-container` (or `item-container`): `import correctionsCss from '@citolab/qti-components/corrections-css'`
and render `<style>${correctionsCss}</style>` there. A sheet in the page does not reach the items.
Without it, corrections work but show no colour. The rules themselves are unchanged, so any own CSS
on `::part(correction …)` and `:state(answer-key)` keeps working.
Evidence: read from the host's `Qti*InteractionCorrection` subclasses and `::part(correction …)` CSS, not run

### `showCorrectResponse(show)` and `showCandidateCorrection(show)` on `qti-test` and `qti-item` (roadmap 5, phase 3)

Status: recommended
Members: `showCorrectResponse`, `showCandidateCorrection`
Do: call `qtiTest.showCorrectResponse(show)` instead of dispatching `test-show-correct-response` and
walking `test-container`'s shadow root for every `qti-assessment-item-ref`: the method reaches every
rendered item, and an item rendered later (vertical mode, navigation) arrives with the key until you
call it with `false`. In the item preview, wrap the `item-container` in a `<qti-item>` and call
`qtiItem.showCorrectResponse(show)` instead of the deep query. Both need the corrections build
(`@citolab/qti-components/corrections`); the shadow walk keeps working.
Evidence: read from `frontend/packages/ui/src/assessment-player/AssessmentPlayerView.tsx:270-310` and `frontend/packages/ui/src/ScalingItemPreview.tsx:360-405`, not run

### `setOutcomes` replaces `updateOutcomeVariable` and `setOutcomeVariable` (roadmap 5, phase 6)

Status: none; nothing to do
Members: `setOutcomes` (new, on `qti-test` and `qti-item`), `<test-scoring-buttons>`
Do: nothing. The host calls none of `updateOutcomeVariable`, `setOutcomeVariable` or
`updateItemVariables` (searched). Its scorer template places `<test-scoring-buttons readonly>`
(`frontend/apps/student/src/features/assessment/components/templates/scorer-template.html:10`),
which sends `qc-test-update-outcome` when a score is chosen; that request becomes
`qc-test-set-outcomes` (`host-api.md` → `<qti-test>` events you send), and the plugin moves with
it. The template needs no change.
Evidence: read from the scorer template and `qti-extended/src/test-scoring-buttons`; the host
searched for the three members and the outcome requests, not run

### Delivery options are attributes; `configContext` merges (roadmap 5, phase 6)

Status: recommended; one deprecated key — removed in 10.0, see “10.0 without the 9.x names” below
Members: `configContext` on `qti-test` (`disableAfterIfMaxChoicesReached`, `reportValidityAfterScoring`,
`inlineChoicePrompt`, `validationDisplayMode`, `infoItemCategory`)
Do: nothing is required. Each option is now an attribute on `qti-test` with a reflecting property,
and `configContext` is a view over them: assigning it sets the keys it names and keeps the others,
so the spread in the connect effect (`AssessmentPlayerView.tsx:1472-1475`) is no longer needed, and
passing `configContext={PLAYER_CONFIG_CONTEXT}` on every render (`:2176`) sets the same values again.
`disableAfterIfMaxChoicesReached` (`:99`) still works and warns once; rename it to
`disableAtMaxChoices`, or drop `PLAYER_CONFIG_CONTEXT` for attributes on the element:
`<qti-test disable-at-max-choices validation-display-mode="none" info-item-category={INFO_ITEM_CATEGORY}>`
(the prompt: see "No `inline-choice-prompt`" below).
`reportValidityAfterScoring` (`:100`) stays as given and warns once (phase 5 entry above).
Evidence: read from `frontend/packages/ui/src/assessment-player/AssessmentPlayerView.tsx:80-110, 1465-1480, 2170-2177`, not run

### `itemData` on `qti-test` replaces `initContext`; `qc-test-set-outcomes` (roadmap 5, phase 6)

Status: deprecated; nothing breaks — removed in 10.0, see “10.0 without the 9.x names” below
Members: `initContext` (on `test-navigation`), `itemData` (new, on `qti-test`), `<test-scoring-buttons>`
Do: move the `initContext={items.map(…)}` prop (`AssessmentPlayerView.tsx:2190`) from
`<test-navigation>` to `<qti-test>` as `itemData={…}`, the same array. `initContext` is now an alias
of the test's `itemData` and warns once. The scorer template's `<test-scoring-buttons>` now sends
`qc-test-set-outcomes` (the score as a string); nothing to change there.
Evidence: read from `frontend/packages/ui/src/assessment-player/AssessmentPlayerView.tsx:2185-2195`, not run

### What you import is public; element classes as types (roadmap 5, phase 10)

Status: recommended (nothing to change)
Members: `asSeed`, `QtiContext`; `IQtiTest`, `QtiTest`, `TestContainer`, `QtiAssessmentItemRef` (`/qti-test`); `transformItemApi`, `transformTestApi`, `qtiTransformItem` (`/qti-transformers`); `CustomElements` (`/react`); the `Qti*Interaction` and correction classes your stats views use
Do: nothing. host-api.md now lists all of these (Types and helpers, Extending), so they are not
stripped from the `.d.ts` in 10.0. The element classes are public as types: type refs with them, and
use only the members host-api.md lists. Other members you see in TypeScript are `@internal`.
Evidence: read from `frontend/packages/ui/src/assessment-player/AssessmentPlayerView.tsx:19-30`,
`frontend/apps/student/src/features/assessment/pages/AssessmentPlayer.tsx:33`,
`frontend/packages/data/src/lib/qti.ts` and `frontend/apps/admin/src/features/review/qti-stats/*`, not run

### `testContext` and `sessionContext` deprecated; `view` on `qti-test` (roadmap 5, phase 10)

Status: deprecated — removed in 10.0, see “10.0 without the 9.x names” below
Members: `qtiTest.testContext` (read)
Do: nothing for 10.0: reading `testContext` works until 11, and editors strike it through. Before
11, read the values where `hasRecordedWork.ts` and `interactionReplayBuffer.ts` read `testContext`
from `qtiTest.state` (`state.items[].variables`, the same strings), and type stored data as
`QtiTestState`. `computedContext` keeps its name.
Evidence: read from the entries above, not run

### `item(id)` on `qti-test` reads one item (roadmap 5, phase 26 A0)

Status: recommended
Members: `qtiTest.item(identifier)`, replacing `qtiTest.testContext.items` for one item's values
Do: where the host reads one item's variables from `testContext` or keeps the item from
`qc-item-rendered`, call `qtiTest.item(itemRefId)`: the rendered item, or `undefined` when it is
not on screen. Write values through `qtiTest.setOutcomes(outcomes, itemRefId)`, which also reaches
an item that is not on screen; read a saved value of such an item from `qtiTest.state`.
Evidence: read from qti-components source, not run in the host

### `qti-multiple` and `qti-ordered` flatten; a test's `qti-set-outcome-value` sets a container (roadmap 5, phase 18)

Status: behaviour change towards QTI (patch)
Members: the item's response processing and the test's outcome processing (`processResponse()`,
`outcomeProcessing()`, `submit()`, `getOutcome()`, `state`)
Do: nothing, unless the host's items or tests build containers with `qti-multiple` or `qti-ordered`,
or set a `multiple` or `ordered` test outcome. A container argument now adds its values one by one
(`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments
are ignored and all-NULL gives NULL; a test's `qti-set-outcome-value` sets a container outcome
instead of appending to it. NULL set into a container outcome stays NULL instead of `[null]`.
Stored `state` from before keeps the old values until the item or test is processed again.
Evidence: read from qti-components source; the host's items and tests were not searched for these operators, not run

### Order reads only `min-choices` and `max-choices`; without `min-choices` every choice is required (roadmap 5, phase 18)

Status: behaviour change towards QTI (minor)
Members: `qti-order-interaction` (`min-choices`, `max-choices`, `minChoices`, `maxChoices`), its
validity (form validity, `validate-responses`, `allow-skipping="false"`, the message after an attempt)
Do: check the order items the host delivers. An order without `min-choices` is now valid only when
every choice is ordered (QTI 3 info model §5.97); before, one placed choice was enough. So with
`validate-responses` or `allow-skipping="false"` Next stays disabled until all choices are placed,
and ending an attempt with fewer shows the "at least" message. An item that wants fewer sets
`min-choices` (and `max-choices`). `min-associations`, `max-associations`,
`data-min-associations-message` and `data-max-associations-message` are no longer read on order:
hand-authored items that bound an order with them must use `min-choices`, `max-choices` and
`data-min/max-selections-message`.
Evidence: read from qti-components source; the host's items were not searched for order attributes, not run

### An order's response has no gaps; its open slots are interaction state (roadmap 5, phase 18)

Status: breaking (10.0), towards QTI; nothing required unless the host reads an order's response
Members: `qti-order-interaction`'s response as a host reads it (`response`, the
`qti-interaction-response` detail, the item's `RESPONSE` variable, the variables in `qti-test`'s
`state`), `item.state` and `interactionState` in `qti-test`'s `state`; the drag-drop mixin's
`saveResponse(value, state)`
Do: nothing, unless the host reads an order's response itself (its own scoring, reports or checks).
The response now holds only the placed choices in slot order, as QTI's ordered cardinality has no
gaps: a choice in the last of three slots gives `['A']`, not `['', '', 'A']`, and nothing placed gives
`[]`. Where a slot is left open before a placed choice, the positions are the order's interaction
state: a JSON array with `''` per open slot (`'["","","A"]'`) under the response identifier in
`item.state` and in `interactionState` of `qti-test`'s `state`, `null` when there is no gap. A host
that stores `state` whole gets the gaps back on resume. A stored 9.x state with `['', '', 'A']` still
restores with its gaps; its response is saved without them at the next change.
Evidence: read from qti-components source; the host's code was not searched for readers of an order's response, not run

### A simultaneous part holds its scores until it is submitted (roadmap 5, phase 18)

Status: breaking (10.0) for a host that does not call `submit()`, towards QTI
Members: item outcomes in `qti-test`'s `state` and `computedContext`, `qc-item-outcomes-changed`,
the test's outcomes, `qti-printed-variable`, `submit()` / `qc-test-submit`,
`QtiTestStateItem.pendingOutcomes` (new)
Do: call `qtiTest.submit()` at hand-in before the last `state` is saved, as the entry above says, and keep storing `state` whole. Without `submit()` a saved `state` now holds no scores at all: every `SCORE` stays at its default, and the scores sit unapplied in `pendingOutcomes`.
In a part with `submission-mode="simultaneous"` the background scoring of "A simultaneous part is
a paper exam" above still runs on every answer change and on an item's first showing, but its
results are held until the part is submitted (QTI 3 info model §2.8.2): before `submit()` or
time-up, an item's outcomes (`SCORE`, feedback outcomes), a `qti-printed-variable` and the test's
outcomes keep their default values, and no `qc-item-outcomes-changed` is sent. The held outcomes
are kept per item in `state` under `pendingOutcomes`, so a part resumed from a saved `state` still
scores the items the candidate does not open again. `submit()` and time-up set them, with
`numAttempts` and `completionStatus`, and the test's outcome processing then runs on them. This
replaces "The saved `state` holds the scores at any moment" in the entry above.

- The hand-in (`useAssessmentQueries.ts:300`) does not call `submit()` (entry above), so this
  is the case CTU is in today. The scorer view and anything that reads `SCORE` from a saved state
  needs the state saved after `submit()`.

Evidence: read from qti-components source and the entry above; the host's code was not searched again, not run

### Hosts style with tokens only; parts and states are internal (roadmap 5 phase 10)

Status: breaking in 10.0; supersedes the part and state advice in the entries above
Members: `::part(button)`, `::part(textarea)`, `::part(input)`, `:state(show-correct-response)`,
`::part(correction …)`, `:state(answer-key)`, `:state(selected)`
Do: style with tokens on `qti-test` (`plans/host-api.md` → Styling, decided 2026-12-10): item
typography is `--qc-font-family`, `--qc-line-height` and `font-size`; the student brand values are
`--qc-color-primary`, `--qc-color-border`, `--qc-border-width`; the TTS buttons the `--button-*`
slots. Turning off the answer-key outline is a corrections-sheet token still to build. The question
card on `qti-assessment-item-ref` stays: QTI element names may still be selected. Keep the
corrections sheet in the `<template><style>`.
Evidence: read from `PrototypesQTI/CitoTestUit/frontend/packages/ui/src/qti/item.css` and
`assessment-player/*.ts` (the host styling survey, 2026-12-10), not run

### React types: `ref` takes a `RefObject`; mixin members become props (issues #549, #551)

Status: `ref` recommended from the first release whose changelog lists #549 (later than
`10.0.0-next.77`); the mixin members once #551 ships; nothing breaks on upgrade
Members: `@citolab/qti-components/react`, `@qti-components/extended/react` (`ref`, `QtiTestProps`)
Do: from the release that ships #549, drop the `elementRef()` wrapper and pass a React ref straight
to `ref` (`<qti-test ref={useRef<QtiTest>(null)}>`). Up to `next.77` at least, the umbrella's
types lacked the `RefObject` arm the extended types have (a build bug, not a host one); the
release's consumer-types check now type-checks a React ref on an element of each package. Once
#551 ships, `state`, `view`, `startAt` and the other members declared in mixins can be JSX props
(React 19 sets them as properties); setting them in code stays fine.
Evidence: from the CitoTestUit upgrade report to `10.0.0-next.75` (2026-12-11), checked against the
published `.d.ts` files; the host itself not read or run

### `qc-item-rendered`: the item-ref id follows the event (issue #550, closed)

Status: nothing to do; keep what you have
Members: `qc-item-rendered`, the item's `assessmentItemRefId`
Do: keep `declarationTracker.ts`'s microtask and `renderedItem.ts`. The test sets the ref id right
after `qc-item-rendered`, in the same task, so the listener sees none and a microtask does. That
order is documented and stays (decided 2026-12-11; `host-api-decisions.md` → Decided). `detail` stays the
item; the `{ item, refIdentifier }` shape that `host-api.md` listed is dropped.
Evidence: from the CitoTestUit upgrade report (2026-12-11), the order read from qti-components
source (`qti-assessment-item.ts`, `test-base.ts`); the host not read or run

### Adaptive items: the end of an attempt through public events (roadmap 5, phase 21)

Status: recommended; the host relies on an internal event today
Members: `qti-item-context-updated` (internal), `qc-item-attempt-ended` (`{ item, numAttempts, completionStatus }`)
Do: switch `useAdaptiveItems` from `qti-item-context-updated` (internal: it can be renamed or stop
bubbling without notice) to `qc-item-attempt-ended`, now. It is sent after every counted attempt, once
its outcomes are final, whichever way the attempt ended (`<test-end-attempt>`, an end-attempt
interaction, Next in a linear part, `submit()` of a simultaneous part); not for a run that does not
count (Q-63). An item of a simultaneous part that was never rendered gets none: take those from
`qc-test-part-submitted` (`{ testPart, items }`). `qc-item-outcomes-changed` is no substitute: it is
sent when outcomes change, not when an attempt ends.
Evidence: from the CitoTestUit upgrade report (2026-12-11); the host not read or run

### The test plugins are in the umbrella: `@citolab/qti-components/extended`; one published manifest

Status: breaking (10.0 prerelease)
Members: the import `@qti-components/extended`, `@qti-components/extended/react`, `bookmarkedItems`
Do: import the plugins with `import '@citolab/qti-components/extended'` and `bookmarkedItems` from `@citolab/qti-components/extended`; drop `@qti-components/extended` as a dependency. The JSX types of the plugins are in `@citolab/qti-components/react` now: remove the `ExtendedElements` import from `@qti-components/extended/react` and its intersection.
Evidence: read from this file's entries "The test plugins moved" and the JSX types (lines 305–330, 915), not run

### `disabled` on `<test-item-link>` (#569)

Status: new; nothing required
Members: `<test-item-link>` `disabled` (new)
Do: nothing. A host that limits which items the candidate may open from its own list sets
`disabled` on the link (`?disabled="{{ … }}"` in a stamp template): a click goes nowhere and the link
paints the disabled look of the other test controls. Every link now carries `role="button"` and
`aria-disabled` (a role the host sets itself is kept).
Evidence: read from qti-components source, not run against the host

### Stimulus placement through `qc-item-stimulus-place` (#573)

Status: recommended (10.0 prerelease; the internal event keeps working until 11)
Members: `qc-item-stimulus-place` (cancelable, `{ identifier, href, element, item }`)
Do: where CitoTestUit places stimuli with its own code on the internal
`qti-assessment-stimulus-ref-connected` (`stimulus-references/applyStimulusReferences.ts`), listen
to `qc-item-stimulus-place` on `qti-test` instead and `preventDefault()` it: nothing of ours then
loads or places that text, and the test counts it as placed without waiting. `detail.item` is the
item's identifier (the old event carried the item element: `detail.element.closest('qti-assessment-item')`),
`detail.href` the URL the test would load; `detail.element.updateStimulusRef(target)` loads and
places the text (paths resolved, language kept). Not cancelled, the text goes where it does today.
Evidence: from the file name recorded in the extended-package entry above; the file itself was not
read or run

### The transform callbacks are events (#601)

Status: recommended (the callbacks work until 11, and warn once)
Members: `qc-item-transform`, `qc-test-transform`; deprecated `postLoadTransformCallback`, `postLoadTestTransformCallback`
Do: in `AssessmentPlayerView.tsx:1035-1043`, listen to both events instead and remove the listeners in
the effect's cleanup (a listener adds up, where the property was overwritten). `applyQtiTransformations`
is async and returns a new transformer, so put its document back, in `waitUntil`:
`detail.waitUntil(applyQtiTransformations(detail.transformer, detail.itemRef).then(result => detail.transformer.parse(result.xml())))`.
It ends without a `path()` today, so this renders the same. The same for the test, with
`markInfoItemRefs` applied to the result before its `xml()`.
Evidence: read from `AssessmentPlayerView.tsx` and `packages/data/src/lib/qti.ts:83-418`, not run

### `<qti-item>` has the shape of `<qti-test>`; `item-container` loads nothing of its own (roadmap 5, phase 8)

Status: recommended (the preview keeps working)
Members: `qti-item` `src`, `xml`, `state`, `disabled`, `readonly`, `endAttempt()`, `reset()`,
`getOutcome()`, `item`, `qc-item-state-changed`, `qc-item-loaded`, `qc-item-load-failed`,
`qc-item-transform`; removed: `item-url` / `itemURL` / `itemXML` on `item-container`, the internal
requests `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction`,
`item-switch-correct-response-mode`
Do: nothing is required: the previews (`packages/ui/src/ItemPreview.tsx:48`,
`ScalingItemPreview.tsx:171`, `StimulusPeek.tsx`) and the admin's screenshot page
(`apps/admin/src/features/screenshots/pages/ScreenshotPreviewPage.tsx:568`) set `itemDoc` on
`item-container` inside a `<qti-item>`, which still renders. `itemDoc` is internal, though (as is
the `itemDoc` typing in `packages/ui/src/custom-elements.d.ts:9-15`):

- move to `qtiItem.xml = serialized` (or `src`), with a `qc-item-transform` listener for the
  stimulus split (`stimulusOnly`, `withoutStimulus`);
- read the rendered item from `qtiItem.item` instead of the container's shadow root
  (`ScreenshotPreviewPage.tsx:234-237`, `ScalingItemPreview.tsx:360-405`);
- the screenshot page's ready signal can wait for `qc-item-loaded` on the `<qti-item>`;
- a preview that shows a saved answer can assign the stored `QtiItemState` (`state.test.items[i]`)
  to `qtiItem.state` as is.

Evidence: read from the files above; `item-url`, `itemXML` and the `item-*` request names not used
(searched `frontend/`), not run

### `QtiTestStateItem` is `QtiItemState`, from `@qti-components/base` (roadmap 5, phase 8)

Status: breaking (type only)
Members: `QtiTestStateItem` (removed), `QtiItemState`
Do: where the host names the type of an item in `state.test.items`, import `QtiItemState` from
`@citolab/qti-components` (or `@qti-components/base`) instead. The shape is the same, plus an optional
`seed` that only a standalone `<qti-item>` fills; a stored state needs no change. No alias.
Evidence: read from the `QtiTestStateItem.comment` and `.pendingOutcomes` entries above; the frontend does not import the type (searched), not run

### 10.0 without the 9.x names (roadmap 5, phase 26 part A)

Status: breaking
Members: `testContext` / `TestContext` / `ItemContext` / `SessionContext` / `sessionContext`,
`test-url`, the `--test-button-*` slots, `:state(correct-response)`, `reportValidityAfterScoring`,
`qti-stamp-context-updated`, `postLoadTransformCallback`, `postLoadTestTransformCallback`,
`initContext` and `qtiContext` on `test-navigation`, `disableAfterIfMaxChoicesReached`,
`auto-score-items`, `item.responses`, `qti-test-context-updated`
Do: The rows of `plans/host-api.md` → Removed in 10.0 are the whole map. Nothing below warns any more:
an old name is not sent, not handled, not read; a removed property is simply not there.

- `testContext` and `sessionContext` are gone from `qti-test`: reading gives `undefined`, and
  assigning sets a plain property that the test ignores. Persist and resume with `state` (a stored 9.x context:
  `stateFromContexts`), read one item with `qtiTest.item(id)`, set `view` on `qti-test`. The types
  `TestContext`, `ItemContext` and `SessionContext` stay exported, as the engine's shapes. Two
  effects, neither with an error from us:
  - every read of `qtiTest.testContext` (128 places) gives `undefined` until something assigns
    it, so code like `testContext.items` throws a TypeError of its own;
  - the restore effect (`packages/ui/src/assessment-player/AssessmentPlayerView.tsx:1501-1510`)
    restores nothing: `testRef.current.testContext = { ...testContext }` only sets a property, and
    its guard `hasRecordedWork(testRef.current.testContext)` then reads back the object it assigned,
    not the candidate's work. Assign `qtiTest.state = stateFromContexts(testContext)` once instead
    (the entry on `testContext` being read only, above, has the steps). The `testContext={…}` JSX
    props in the apps (`AssessmentPlayer.tsx:384`, `AsssessmentResult.tsx:312, 328`, …) are props of
    CitoTestUit's own `AssessmentPlayerView`, not of `qti-test`, so they are not affected themselves.
- `qti-test-context-updated` is not sent any more. The player saves on it
  (`AssessmentPlayerView.tsx:957-960`, `testContextUpdatedListener` → `handleTestContextChanged`), so
  saving stops with no error: save from `qc-test-state-changed` instead, whose `detail` is the state
  to store (the 9.x entry "`state` replaces the `testContext` round trip" above has the steps).
- `test-url` on `test-container` (7 places) → `src` on `qti-test`.
- `--test-button-*` (7 places) → the same `--button-*` slot.
- `:state(correct-response)` (3) → `:state(answer-key)`; parts and states are ours now, so prefer a
  token where one exists.
- `qtiContext={…}` on `test-navigation` (the per-session seed) → `qtiContext` on `qti-test`; the
  seed then reaches the shuffle the same way. `initContext` → `itemData` on `qti-test`. Silent
  if missed: with the property gone, React 19 sets `initContext={…}` on `test-navigation`
  (`AssessmentPlayerView.tsx:2190`) as an attribute, so the per-item data is lost with no error;
  the `auto-score-items` attribute two lines up is likewise ignored.
- `configContext` keys: `reportValidityAfterScoring` is ignored (validity reports when an attempt
  ends; `validation-display-mode="none"` hides it); `disableAfterIfMaxChoicesReached` →
  `disableAtMaxChoices`.
- `auto-score-items` → nothing: scoring follows `submission-mode`.
- `postLoadTransformCallback` / `postLoadTestTransformCallback` → a `qc-item-transform` /
  `qc-test-transform` listener; `detail.transformer` changes the XML in place, `detail.waitUntil`
  holds rendering for async work.
- `qti-stamp-context-updated` → `qc-stamp-context-updated`.
- `item.responses = [...]` on review screens → `item.variables`, or `qtiItem.state`.
- No `cito-*` event of ours: `data-cito-navigate` (`packages/data/src/lib/qti.ts:477-481`) is
  CitoTestUit's own attribute in its XML, which we do not read, so nothing changes for it.

Evidence: counted by searching `frontend/` (2026-12-18), not run

### No `inline-choice-prompt` (#611)

Status: breaking
Members: `inline-choice-prompt` / `inlineChoicePrompt` (removed, also as a `configContext` key), `qc-item-transform`
Do: `inlineChoicePrompt: '&nbsp'` in `PLAYER_CONFIG_CONTEXT` (`AssessmentPlayerView.tsx:101`) does
nothing in 10.0: the key passes through `configContext` and no inline choice reads it, so every
inline choice without its own `data-prompt` shows `select`. Set the prompt on the item as it loads,
where the player adds its other listeners:
`qtiTest.addEventListener('qc-item-transform', ({ detail }) => detail.transformer.fn(xml => xml.querySelectorAll('qti-inline-choice-interaction:not([data-prompt])').forEach(el => el.setAttribute('data-prompt', ''))))`.
`data-prompt=""` is an empty prompt, which is what `'&nbsp'` was meant to give (it showed the
literal characters); an item's own `data-prompt` is kept.
Evidence: read from `frontend/packages/ui/src/assessment-player/AssessmentPlayerView.tsx:101` (the survey above), not run

### An empty answer is valid unless the item sets a minimum

Status: a change in behaviour, towards QTI
Members: `valid` in `<test-stamp>` and `computedContext`, `isDefaultResponse`, `validate-responses`;
`qti-text-entry-interaction`, `qti-gap-match-interaction`, `qti-graphic-gap-match-interaction`,
`qti-associate-interaction`, `qti-match-interaction` (`qti-match-tabular`), `qti-upload-interaction`,
`qti-custom-interaction`, `qti-portable-custom-interaction`
Do: nothing in code. The question header reads `isDefaultResponse`
(`frontend/packages/ui/src/assessment-player/questionHeader.ts:15`): an answer that was given and emptied
(a cleared gap match) now shows as not started. For the rest, an item with two questions of which one is answered now counts as answered with
`valid && !isDefaultResponse`; before, an empty text entry, gap match, associate or PCI kept `valid` false.
An answer that was given and emptied counts as not answered again. A tabular match follows
`max-associations` (1 by default): an item with more rows sets it. To refuse an empty item use
`allow-skipping="false"`.
Evidence: read from the PrototypesQTI checkout, not run

## Not in the library, still in the host

- `item.resetInteractions` no longer exists; the host already calls it with `?.`.
- Deep shadow queries (39 `shadowRoot` uses) and `internals.states` reads in the admin stats are
  internal and may change in a minor.
