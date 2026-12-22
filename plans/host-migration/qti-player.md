# qti-player

Baseline: the examples in [Citolab/qti-player](https://github.com/Citolab/qti-player) (`examples/`), on
`@next` / pkg.pr.new builds of `@citolab/qti-components`. Plain HTML pages, one per example.

### `src` on `qti-test`; `test-url` on `test-container` deprecated (roadmap 5 phase 2)

Status: recommended (deprecated alias until 11) — removed in 10.0, see “10.0 without the 9.x names” below
Members: `test-container` `test-url`
Do: in each example, move `test-url="…"` from `<test-container>` to `<qti-test src="…">`
(`examples/adaptief-item/index.html:92, 101`, `examples/rekenen/index.html:92` and the others with
the same markup). `test-url` keeps loading the test until 11, with one console warning per
container. When both are set, `src` wins.
Evidence: read from qti-components source and the example pages, not run

### The test starts by itself: `state` may be a promise, `start-at`, `navigate` defaults to `item` (roadmap 5 phase 2)

Status: recommended
Members: `start-at` (new), `navigateTo`
Do: the examples already restore with `state` before load and set `navigate`, so they start as
before. The `#/<id>` deep link that navigates on the first `qc-test-navigated`
(`examples/adaptief-item/index.html:74-80` and the same in the other examples) opens the saved item
first and then jumps; set `start-at` from the hash before the test loads instead:
`if (location.hash) test.startAt = location.hash.slice(2)`. In a linear part `start-at` is ignored
with a warning, as the jump was refused before.
Evidence: read from qti-components source and the example pages, not run

### Time limits are measured and end what they limit (roadmap 1, T5b)

Status: behaviour change; nothing required
Members: `state`, `qc-test-state-changed`, `clock`, `computedContext`, `qc-test-time-up`,
`qc-test-part-submitted`, `timing-save-interval`, `pause-when-hidden`, `<test-time-up>`
Do: nothing. A test with `qti-time-limits` now saves the time spent in `state.session.timing` and,
while a limit is in force, sends `qc-test-state-changed` every 10 seconds and when the page is
hidden. When a `max-time` runs out the item on screen is scored as it stood, the items under the
limit close, and `qc-test-time-up` is sent; the test is not submitted. An example that wants the
player blocked places `<test-time-up submit>` inside `<test-navigation>`.
In a part with simultaneous submission nothing is scored at time-up (its answers were scored as
they changed): the items under the limit are submitted, each opened item's attempt counted, and a
limit on the test or the part sends `qc-test-part-submitted` (roadmap 1, T5 follow-up).
Evidence: no `qti-time-limits` in the example pages (grep), not run

### `setOutcomes` replaces `updateOutcomeVariable` and `setOutcomeVariable` (roadmap 5, phase 6)

Status: none; nothing to do
Members: `setOutcomes` (new, on `qti-test` and `qti-item`)
Do: nothing. No example calls `updateOutcomeVariable`, `setOutcomeVariable` or
`updateItemVariables`, or sends an outcome request.
Evidence: the example pages searched for those names, not run

### Delivery options are attributes (roadmap 5, phase 6)

Status: recommended
Members: delivery options on `qti-test` and `qti-item` (new attributes)
Do: nothing; the examples set no option. A delivery option can now be written in the markup, such
as `<qti-test src="…" disable-at-max-choices validation-display-mode="none">`.
Evidence: the examples searched for `configContext`, none found

### `itemData` and `setOutcomes` ship (roadmap 5, phase 6)

Status: none
Members: `itemData`, `setOutcomes` (new, on `qti-test` and `qti-item`)
Do: nothing; the examples set no `initContext` and call no outcome setter.
Evidence: the example pages searched for `initContext`, `updateOutcomeVariable` and `setOutcomeVariable`, not run

### `dispatchPublic` and `controlStyles` are public (roadmap 5, phase 10)

Status: recommended (nothing to change)
Members: `dispatchPublic`, `controlStyles` (`@qti-components/test/plugin-api`)
Do: nothing. host-api.md lists both (Types and helpers), so they are not stripped from the `.d.ts`.
Evidence: read from `examples/minimal/test-color-scheme.js`, not run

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
The examples call no outcome setter.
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
The examples' order items, if any, follow the same rule.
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

Status: breaking (10.0) for the examples, which do not call `submit()`, towards QTI
Members: item outcomes in `qti-test`'s `state` and `computedContext`, `qc-item-outcomes-changed`,
the test's outcomes, `qti-printed-variable`, `submit()` / `qc-test-submit`,
`QtiTestStateItem.pendingOutcomes` (new)
Do: in `examples/facet` and `examples/examen` (both simultaneous, both on `auto-score-items`),
hand the part in with `submit()` or a `<test-submit>`: neither calls it today, so their scores now
never appear. The overview that shows each item's score and the total mid-part
(`facet/index.html:178-196`) shows the defaults ("fout", total 0) until then; show answered or not
answered there (`item.valid && !item.isDefaultResponse`) and the scores after `submit()`. The
`state` they keep in sessionStorage holds `pendingOutcomes` already.
In a part with `submission-mode="simultaneous"` every answer change and an item's first
showing are still scored in the background, but the results are held until the part is submitted
(QTI 3 info model §2.8.2): before `submit()` or time-up, an item's outcomes (`SCORE`, feedback outcomes), a `qti-printed-variable` and the test's
outcomes keep their default values, and no `qc-item-outcomes-changed` is sent. The held outcomes
are kept per item in `state` under `pendingOutcomes`, so a part resumed from a saved `state` still
scores the items the candidate does not open again. `submit()` and time-up set them, with
`numAttempts` and `completionStatus`, and the test's outcome processing then runs on them.
Evidence: read from `facet/index.html:64-196` and `examen/index.html:60-113` (no `submit()` or
`<test-submit>` in either), not run

### Theme buttons read `--button-*` (roadmap 5, phase 10)

Status: recommended; old names read as fallbacks for one major
Members: `--test-button-*` (eleven names, set in the player's examples), `::part(button)`
Do: rename the `--test-button-*` values to `--button-*` (`--button-size`, `--button-border-radius`,
`--button-background-color`, `--button-color`, `--button-border-color`,
`--button-hover-background-color`, `--button-active-background-color`, `--button-primary-*`,
`--button-selected-*`); the same names as CitoTestUit and Kennisnet (see their entries). The slots
are host API (CONTRACT §8, `plans/host-api.md` → Styling item 3): a rename or removal is a major.
Evidence: the host survey in `plans/host-api-decisions.md` → Decided (2026-12-08), not re-read here; the
qti-player source is not in this checkout.

### Buttons and fields inherit the text size (roadmap 5 phase 10, tokens only)

Status: recommended; nothing breaks on upgrade
Members: `test-zoom-reset::part(button)` and `test-character-sheet::part(button)` `font-size`
Do: set `font-size` on the element (or `qti-test`) instead of on the part; buttons and the text
fields inherit it. Hosts style with tokens only (`plans/host-api-decisions.md` → Decided, 2026-12-10).
Evidence: read from `examples/examenkompas/index.html:63,66`, not run

### Hosts style with tokens only; plugin-api is internal (roadmap 5 phase 10)

Status: breaking in 10.0; supersedes "`dispatchPublic` and `controlStyles` are public" above
Members: `::part(button)`, `::part(feedback)`, `::part(sheet)`, `--qti-bookmark-color`,
`dispatchPublic`, `controlStyles` (`@qti-components/test/plugin-api`), `qc-item-rubric-placement`,
`qc-feedback-show`
Do: style the examples with tokens only (`plans/host-api.md` → Styling, decided 2026-12-10): the
buttons with the `--button-*` slots (rename `--test-button-*`), feedback colours with
`--qc-color-info`, `-success`, `-warning`; `--qc-color-bookmark` is a component token still to
build (`--qc-size-sheet` dropped 2026-12-14: set `font-size` on `test-character-sheet`). `plugin-api` is internal: move `test-color-scheme` into our
packages or drop it from the examples. `qc-feedback-show` and `qc-item-rubric-placement` are
renamed `qc-item-feedback-show` and `qc-item-rubric-place`: see the entry at the end (#603).
Evidence: read from `examples/*/index.html` and `examples/minimal/test-color-scheme.js`
(2026-12-10), not run

### `data-text-partially-correct` does nothing (roadmap 5 phase 10)

Status: bug in the examples
Members: `<test-scoring-feedback data-text-partially-correct>`
Do: drop it, or ask for it: `<test-scoring-feedback>` does not read it, so a partly correct answer
shows another text. It is not in `plans/host-api.md` → Test plugins.
Evidence: read from `examples/examenkompas/index.html:186` against
`packages/qti-extended/src/test-scoring-feedback/test-scoring-feedback.ts`, not run

### `maxAttempts` is not a stamp field (roadmap 5 phase 10)

Status: fixed in the examples (Citolab/qti-player#6, 2026-12-11)
Members: `activeItem.maxAttempts`, `activeItem.hasCorrectResponse` in `<test-stamp>` templates
Do: read `activeItem.sessionControl.maxAttempts`. `hasCorrectResponse` was there at runtime, once
the item is fetched, but not typed; it is typed and documented from this release (true when a
response declaration has something to mark against), so the `formatief` branch needs no change.
Evidence: read from `examples/formatief/index.html:172,179` and `adaptief-*`, `rekenen` against
`StampItem`, not run. Fixed: `formatief`, `adaptief-toets` and `rekenen` read
`sessionControl.maxAttempts`; `adaptief-item` shows only the attempt number, because its steps are
adaptive (QTI ignores `max-attempts` for them) and the stamp has no field that says so. Run:
qti-player `tests/Examples.test.ts`, the attempt counter on all four pages.

### Nakijken as the end of an attempt: `qc-item-attempt-ended` (roadmap 5, phase 21)

Status: done in the examples (Citolab/qti-player#12, 2026-12-12)
Members: `qc-test-end-attempt` (request), `qc-item-attempt-ended` (`{ item, numAttempts, completionStatus }`)
Do: `wikiwijs` treats a `qc-test-end-attempt` request as the moment a check happened, and clears the
item's "changed since the last check" mark there, before the item has processed the attempt. Listen to
`qc-item-attempt-ended` instead: it is sent after the attempt's outcomes are final, for every counted
attempt (Nakijken, Next in a linear part, a simultaneous submit), and not for a run that does not count
(Q-63). The request is still right for what it does (it asks the test to end the attempt).
Evidence: read from `examples/wikiwijs/index.html:162-168`, not run. Done: `wikiwijs` clears the
mark on `qc-item-attempt-ended`; `vraagtypen` opens its feedback dialog for the item whose attempt
just ended, where it held a one-second flag from the request; `formatief` stays on the request, since
it clears the old feedback copies before the new feedback shows. Run: qti-player
`tests/Wikiwijs.test.ts` and the new `tests/Vraagtypen.test.ts` (a restored session opens no dialog).

### The examenkompas workarounds for declarations and empty rubric blocks can go (#541, #542)

Status: done in the examples (Citolab/qti-player#12, 2026-12-12)
Members: none (theme and view behaviour)
Do: in `examples/examenkompas/index.html` remove the two rules the page adds to the container's
template: `qti-outcome-declaration { display: none !important }` (line 215), which hid declarations
that `view="scorer"` showed, and `qti-rubric-block:has(> qti-content-body:empty) { display: none }`
(line 213). A declaration is never shown, and an empty rubric block takes no space, in the theme
itself (Q-65, Q-66).
Evidence: read from `examples/examenkompas/index.html:213,215` and from the qti-components theme,
not run. Done: both rules removed; the page's own top margin on scorer rubric blocks now applies only
to a block with content. Run: qti-player `tests/Submitted.test.ts`, the scorer view of the open
question ITM-32gbg9 (no declaration shown, the empty rubric block 0 px high).

### A handed-in part is recorded (Q-64, issue #558)

Status: done in the examples (Citolab/qti-player#11 and #12, 2026-12-12)
Members: `<test-stamp>` `activeTestpart.submitted`, `computedContext` `testParts[].submitted`,
`state` `session.submittedParts`, `qc-test-part-submitted` (`items: []` when no item was opened)
Do: in `examples/examen` the hand-in heading and its checks read
`activeTestpart.items.some((i) => i.numAttempts > 0)` (`examen/index.html:260`, `:261`, `:266`,
`:278`) to tell whether the part was handed in. That is wrong when the hand-in opened no item. Read
`activeTestpart.submitted` instead. The per-item checks (`item.numAttempts > 0` in the overview
list) stay. Issue #558 counted six such checks across `examen` and `facet`; the grep finds four, all
in `examen`, and none in `facet`: check `facet` by hand, since its hand-in may read another signal.
Evidence: read from `examples/examen/index.html` (grep for `numAttempts > 0`) and the qti-components
`plans/host-migration/qti-player.md` entries; not run. Done: `facet` had three such checks after
all, so seven in all, as #558 nearly said: four in `examen`, three in `facet`, all now `activeTestpart.submitted`; `examenkompas` shows it after
Inleveren (#11). It needs `@qti-components/extended` `1.0.0-next.15` (the stamp field) with
`@citolab/qti-components` `10.0.0-next.80`. Run: qti-player `tests/Submitted.test.ts` and the examen
hand-in in `tests/Examples.test.ts`.

### A changed answer takes the verdicts away; an item shown again keeps them (#255)

Status: behaviour change (10.0); nothing to change for the examples
Members: `showCandidateCorrection` on `qti-test`
Do: nothing. A choice's or text entry's verdicts go when its answer changes, also by a host write
(`10.0.0-next.79`, #560); wikiwijs already turns the marks off on a change itself. `next.79` also
took them away from an item shown again in review, whose answer comes back from the state: fixed in
`10.0.0-next.80` (#562), which the examples run on (Citolab/qti-player#11). Drag-and-drop interactions keep 9's
behaviour (verdicts stay on a host write; decided 2026-12-11, to revisit).
Evidence: run in qti-player's `tests/Wikiwijs.test.ts` ("Resultaat ends the practice"): passes on
`next.78`, fails on `next.79`; the qti-components story "An item shown again keeps its verdicts while
candidate correction holds"

### The test plugins are in the umbrella: `@citolab/qti-components/extended`; one published manifest

Status: breaking (10.0 prerelease)
Members: the import `@qti-components/extended`; the custom-elements manifest
Do: in every example page replace `import '@qti-components/extended'` with `import '@citolab/qti-components/extended'` and drop `@qti-components/extended` from `package.json`. `wc.config.mjs` reads the manifest from the package: `manifestSrc: './node_modules/@citolab/qti-components/dist/custom-elements.json'`, one manifest for every element, no `libraries`. Needs the first `next` release with this change.
Evidence: read from `examples/*/index.html` and the wctools trial on branch `try/wctools`, not run against a release

### The corrections buttons' label attributes are kebab-case

Status: breaking (10.0 prerelease)
Members: `showcorrecttext`, `hidecorrecttext`, `nocorrectresponsetext` on `<test-show-correct-response>`
Do: in `examples/examenkompas/index.html` write `show-correct-text`, `hide-correct-text` and
`no-correct-response-text`. The old names are not read any more (no alias); the button then shows its
English default labels. `item-show-correct-response` and `item-show-candidate-correction` changed the
same way; the examples do not use them.
Evidence: read from `examples/examenkompas/index.html:183`, not run

### The corrections toggle's selected look is a slot (#572)

Status: recommended; nothing breaks on upgrade
Members: a page selector on the toggle's `shown` (`[shown]`) in `examples/examenkompas`, to paint its
selected look; `<test-show-correct-response>`'s `--button-selected-background-color` and `--button-selected-color`
Do: drop the `[shown]` rule and set `--button-selected-background-color` and `--button-selected-color`
on `<test-show-correct-response>` (or on `qti-test`); the control paints them while the key is shown,
and it reads `--button-background-color` and the other neutral slots too. Bump `@citolab/qti-components`
to the release that has this change. The toggle's `aria-pressed` is on its host, as before.
Evidence: read from the issue #572 text (the page's `[shown]` rule), not run; the qti-player source is
not in this checkout.

### A too-few message shows when the candidate ends an attempt (Q-26)

Status: behaviour change (10.0 prerelease); nothing required
Members: `configContext` (`reportValidityAfterScoring`, which the examples do not set),
`validation-display-mode`
Do: nothing. Since this change `qti-test` reports validity when an attempt ends (Nakijken, Next in a
linear individual part), so an interaction with too few answers shows its message under it then;
before, it reported nothing unless `reportValidityAfterScoring` was `true`. The pages with Nakijken
(`formatief`, `rekenen`, `vraagtypen`, `tijd`, `minimal`, both `adaptief-*`, `wikiwijs-formative`)
see it on an item that asks for more than it got; `wikiwijs-formative` refuses an invalid check already
(`validate-responses="true"`), so there Nakijken stays disabled and no message shows. A page that
wants none sets `validation-display-mode="none"` on `qti-test`. A part handed in does not report.
An attempt that closes the item (`max-attempts` used, or an adaptive item completed) does not either,
and takes away the message of an earlier attempt: nothing is left to correct. `minimal` showed one
there until this change.
Evidence: read from qti-components source (`test-navigation.ts`) and the examples' markup, not run

### `disabled` on `<test-item-link>` replaces `inert` (#569)

Status: recommended
Members: `<test-item-link>` `disabled` (new)
Do: in `examples/wikiwijs-formative/index.html` (272, 377) and `examples/wikiwijs-summative/index.html`
(261, 360) write `?disabled="{{ … }}"` on the links instead of `?inert="{{ … }}"`, and drop the
`.nav-row[inert] { opacity: 0.45; }` rule and its comment (formative 89-90, summative 91-92): a
disabled link paints the theme's disabled look itself, so the page's opacity would dim it twice.
Update the "Over dit voorbeeld" line that lists `?inert` (formative 425, summative 408). A disabled
link stays in the accessibility tree (`aria-disabled="true"`) where `inert` took it
out; a click on it goes nowhere. Every link now carries `role="button"` and `aria-disabled` (a role
the page sets itself is kept).
Evidence: read from the example pages and qti-components source, not run

### A column of its own for the reading texts: `qc-item-stimulus-place` (#573)

Status: done in the examples (Citolab/qti-player#18, 2026-12-14)
Members: `qc-item-stimulus-place` (cancelable, `{ identifier, href, element, item }`),
`updateStimulusRef(target)`
Do: `examen` can bring back its reading-text column. Listen to `qc-item-stimulus-place` on
`qti-test` (added before the test loads, in the page's module script), `preventDefault()`, and put
the text in the page's own column with `detail.element.updateStimulusRef(column)`, once per `href`
(the questions of one opgave share it; the method resolves the texts' relative stylesheets and keeps
their language). The items' own `data-stimulus-idref` slots then stay empty; the page hides their
empty `qti-layout-col6` with a rule in `test-container`'s template, so the question takes the row. It
replaces the earlier script on the internal `qti-assessment-stimulus-ref-connected`, which removed the item's slot so the player would fill the page's slot instead. The test does not
wait for the page's text: it can arrive after `qc-test-navigated`. Then update the page's "Over dit
voorbeeld" dialog and qti-player's CLAUDE.md, which say the column waits for this hook.
Evidence: read from `examples/examen/index.html:61-64` (now) and from Citolab/qti-player commit
7199ec2 (the column on the internal event), not run
Done: `examen` puts each text behind a tab of its own (an opgave can have two), and a `focusin` in a
question brings its text to the front; the new `peilinglezen` page uses the same hook. Both run in
qti-player's browser tests (`Examen.test.ts`, `Peilinglezen.test.ts`) on next.85.

### Tokens for the button box and for feedback (#571, roadmap 5 phase 23)

Status: recommended (10.0 prerelease; nothing breaks)
Members: `--button-padding-inline`, `--button-border-width`, `--button-min-inline-size`,
`--button-justify-content`, `--button-gap` (new slots); `--qc-color-feedback`,
`--qc-color-feedback-accent`, `--qc-shadow-feedback` (new optional inputs)
Do: bring back the looks the pages gave up with `::part()` (qti-player #15):

- Feedback (`formatief` 146, `rekenen` 115, `vraagtypen` 163, `adaptief-item` 113, `adaptief-toets`
  118): next to the `--fb` per class, set `--qc-color-feedback: color-mix(in oklab, var(--fb) 12%,
transparent)`, `--qc-color-feedback-accent: var(--fb)` and `--qc-shadow-feedback: none` on
  `qti-feedback-block`, the callout they had; on `qti-feedback-inline` the fill and `none` for the
  shadow. The text colour can stay or go.
- Question-list rows (`examenkompas` 84, `wikiwijs-formative` 87, `wikiwijs-summative` 88): set
  `--button-justify-content: flex-start`, `--button-padding-inline` and `--button-gap` on `.row` /
  `.nav-row` and drop the `.row-text` wrapper spans and their rule.
- The circles and tool buttons of `examenkompas`: `--button-min-inline-size`, `--button-padding-inline`
  and `--button-border-width: 2px` where it had `::part(button)` before.
- The character sheet (`examenkompas` 63): no `--qc-size-sheet`; its sheet is `20em` wide now, so the
  page's `test-character-sheet { font-size: 1.25rem; }` makes it 25rem (22rem before, through
  `::part(sheet)`); set the `font-size` that gives the width wanted.

Not in this change, 10.x: a disabled look of its own (`test-end-attempt[disabled]` in `vraagtypen`
before) and `--qc-color-bookmark`.
Evidence: read from the example pages and qti-player commit 4db6d37, not run

### The question number in `<template item-ref>`: `item.index`

Status: recommended (10.0 prerelease; nothing breaks)
Members: `<template item-ref>`'s `xmlDoc`, `identifier` and `item` (with the `StampItem` fields)
Do: `peilinglezen` can number its questions: `{{ item.index }}` in the page's `<template item-ref>`
prints each question's number, also with a whole section on screen, where a stamp's `activeItem`
cannot say which question it belongs to. Then take "the question number per item" off the page's
"Niet overgenomen" list and out of qti-player's CLAUDE.md. Pages that only place `{{ xmlDoc }}`
change nothing: that was already what the template rendered, and is now in the contract.
Evidence: read from `examples/peilinglezen/index.html` (Citolab/qti-player#18), not run

### Feedback and rubric events have their final names (#603)

Status: recommended (the old names are sent until 11)
Members: `qc-item-feedback-show`, `qc-item-feedback-hidden`, `qc-item-rubric-place`
Do: rename `qc-item-rubric-placement` to `qc-item-rubric-place` (`examples/vraagtypen`, `formatief`,
`adaptief-toets`, `adaptief-item`, `wikiwijs-formative`, `wikiwijs-summative`) and `qc-feedback-show` to
`qc-item-feedback-show` (`examples/vraagtypen`, `formatief`), in the listeners and in each page's
"Over dit voorbeeld" dialog. `preventDefault()` works as before. `detail.itemIdentifier` is now
`detail.item`; no example reads it.
Evidence: read from `examples/*/index.html`, not run

### The transform callbacks are events (#601)

Status: recommended (the callbacks work until 11, and warn once)
Members: `qc-item-transform`, `qc-test-transform`; deprecated `postLoadTransformCallback`, `postLoadTestTransformCallback`
Do: listen to `qc-test-transform` and `qc-item-transform` on `qti-test` instead of setting the
callbacks (`examples/wikiwijs-formative/index.html:141,156`, `wikiwijs-summative/index.html:138,151`,
`tijd/index.html:103`), in the same script, before `src` is set:
`test.addEventListener('qc-test-transform', ({ detail }) => detail.transformer.fn(xml => …))`. The
item-ref is `detail.itemRef`. Change the rows in each page's "Over dit voorbeeld" dialog too.
Evidence: read from `examples/*/index.html`, not run

### `<qti-item>` has the shape of `<qti-test>`; `item-container` loads nothing of its own (roadmap 5, phase 8)

Status: none; nothing to do
Members: `qti-item` `src`, `xml`, `state`, `disabled`, `readonly`, `endAttempt()`, `reset()`,
`getOutcome()`, `item`, `qc-item-state-changed`, `qc-item-loaded`, `qc-item-load-failed`,
`qc-item-transform`; removed: `item-url` / `itemURL` / `itemXML` on `item-container`, the internal
requests `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction`,
`item-switch-correct-response-mode`
Do: nothing: the examples use `<qti-test>` only, no `item-container`.
Evidence: searched `examples/` for `item-container`, `item-url` and `itemXML`: none, not run

### `QtiTestStateItem` is `QtiItemState`, from `@qti-components/base` (roadmap 5, phase 8)

Status: breaking (type only)
Members: `QtiTestStateItem` (removed), `QtiItemState`
Do: where the host names the type of an item in `state.test.items`, import `QtiItemState` from
`@citolab/qti-components` (or `@qti-components/base`) instead. The shape is the same, plus an optional
`seed` that only a standalone `<qti-item>` fills; a stored state needs no change. No alias.
Evidence: read from the `QtiTestStateItem.pendingOutcomes` entry above; the pages are plain JavaScript, not run

### 10.0 without the 9.x names (roadmap 5, phase 26 part A)

Status: breaking
Members: `qc-item-rubric-placement`, `qc-feedback-show`,
`postLoadTestTransformCallback`
Do: The rows of `plans/host-api.md` → Removed in 10.0 are the whole map. Nothing below warns any more:
an old name is not sent, not handled, not read; a removed property is simply not there.

- `qc-item-rubric-placement` (16 places) → `qc-item-rubric-place`, same `detail`.
- `qc-feedback-show` (7) → `qc-item-feedback-show`, same `detail` and still cancelable.
- `postLoadTestTransformCallback` (the two Wikiwijs pages) → a `qc-test-transform` listener;
  `detail.transformer` changes the XML in place.

Evidence: counted by searching `examples/` (2026-12-18), not run

### Feedback you took over is hidden too

Status: recommended
Members: `qc-item-feedback-show`, `qc-item-feedback-hidden`
Do: `examples/formatief` takes the inline feedback over and clears its copies on `qc-test-end-attempt`;
that still works. It can remove a copy on `qc-item-feedback-hidden` instead, which now also comes for
feedback the page took over, once it no longer applies. `examples/vraagtypen` shows the block in a
dialog the candidate closes: nothing to change.
Evidence: read from `examples/formatief/index.html:92-96` and `vraagtypen/index.html:97`, not run

### Modal feedback shows inline when the candidate comes back

Status: a change in behaviour, towards QTI
Members: `qc-item-feedback-show`, `qti-modal-feedback`
Do: nothing. In the review of `examples/wikiwijs-formative` a question with modal feedback opened its dialog
again on every visit; it now shows the feedback inline below the question.
Evidence: seen in the page with a modal feedback question (2026-12-22)

### An empty answer is valid unless the item sets a minimum

Status: a change in behaviour, towards QTI
Members: `valid` in `<test-stamp>` and `computedContext`, `isDefaultResponse`, `validate-responses`;
`qti-text-entry-interaction`, `qti-gap-match-interaction`, `qti-graphic-gap-match-interaction`,
`qti-associate-interaction`, `qti-match-interaction` (`qti-match-tabular`), `qti-upload-interaction`,
`qti-custom-interaction`, `qti-portable-custom-interaction`
Do: `examples/minimal` with `public/sessie`: Nakijken is enabled on an empty answer now, except for
order. `examples/wikiwijs-formative` sets `allow-skipping="false"` next to `validate-responses="true"`, so an
empty question is still refused; an emptied one is too. Its `ITEM010` (a matrix question, three rows) has no
`max-associations`, so its full answer is invalid and Nakijken stays disabled: add `max-associations="3"` in
the package or as it loads, as `ITEM007` has. The overviews count with `valid && !isDefaultResponse`: an item with two questions of which one is answered now counts as answered with
`valid && !isDefaultResponse`; before, an empty text entry, gap match, associate or PCI kept `valid` false.
An answer that was given and emptied counts as not answered again.
Evidence: read from the examples and packages, not run

### `submit()` closes an individual part (Q-60, 2026-12-22)

Status: recommended for `wikiwijs-formative`; a change in behaviour for `minimal` and `classroomready` (individual packages with a hand-in button), towards QTI
Members: `submit()` / `<test-submit>`, `qc-test-part-submitted`, `activeTestpart.submitted`
Do:

- `examples/wikiwijs-formative`: call `submit()` when Resultaat ends the practice, instead of setting
  `disabled` on each question in `qc-item-rendered` (`index.html` ~264-269). Every item then closes and
  shows the candidate's own responses, disabled; the marks and the answer key stay as they are. Its
  `needs-check` and `hide-check` markers do not change.
- `examples/minimal`: its `test-submit` "Inleveren" now closes the items of an individual package
  (`formatief`, `vraagtypen`, `adaptief-*`, `rekenen`, `wikiwijs`), so a candidate can not go on after it.
  This is the QTI reading; the example is a cookbook, so it shows that. Keep it, or say so in its About dialog.
- `examples/classroomready`: `<test-submit>` "See results" on the last question now closes the
  items of the individual part; the results page then shows as before. Not run in a browser.
- No change: `facet`, `examen`, `examenkompas` and `peilinglezen` hand in with `test-submit`, and their
  packages are `submission-mode="simultaneous"`; `wikiwijs-summative` is simultaneous too.
- Not read: `examples/tijd` disables `test-next` and `test-submit` by script; which package it loads
  was not found in the search. Check it.
  Evidence: searched `examples/` and `public/*/AssessmentTest.xml` (and `public/examen`, `public/examenkompas`) in qti-player, read from the source, not run

### Four item fields replace the lists you keep (Q-78, 2026-12-22)

Status: recommended (10.0)
Members: `StampItem` `changed`, `graded`, `externalScored`, `completionStatus`; `state`; `<test-scoring-buttons>`
Do: in `examples/wikiwijs-formative` and `examples/wikiwijs-summative`, replace `item.data.dirty` with `item.changed`,
`item.data.graded` with `item.graded`, `item.data.human` with `item.externalScored == 'human'` and `item.data.seen`
with `item.completionStatus != 'not_attempted'`, and remove the scripts and `sessionStorage` keys that keep them.
After a reload `externalScored` is unset until a question is opened again; for "still to grade" read
`item.graded === false`. Make the two `state.json` files of "Laad ingevulde toets" again, by answering: a state
stored before this release has no `graded`.
Evidence: read from the examples, not run
