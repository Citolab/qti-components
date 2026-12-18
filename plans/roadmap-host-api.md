# Roadmap 5: the host API major

**In short:** this roadmap builds the host API in [host-api.md](host-api.md) and ships the major,
10.0 (phase 11).

The fifth sub-roadmap (see [ROADMAP.md](ROADMAP.md)): the order in which [host-api.md](host-api.md)
is built. It runs now, next to roadmap 1, and ships 10.0 (phase 11). Phases 4, 9 and 16 follow
in 10.x minors (ROADMAP.md → Releases; decided 2026-11-18, widened 2026-11-30, narrowed
2026-12-04; 8 moved back into 10.0 on 2026-12-18). It no longer waits for
roadmap 4: later roadmaps only add members and fields to the surface built here. `host-api.md`
says what the API is and holds every decision; this file says what is built when. The rules in
[ROADMAP.md](ROADMAP.md) → "In every phase" apply.

Phase numbers are kept from the single roadmap they came from (phases 0, 1 and 7 left it), because
the rules, plans and code comments name them.

## Dependencies

```mermaid
graph LR
  PG[G Guardrails] --> P13[13 Side-effect-free registration]
  PG --> P15[15 QTI 3 only]
  PG --> P16[16 Docs prose on the site]
  P2[2 src and start-up]
  P3[3 Corrections out]
  P5[5 Options research]
  P2 --> P4[4 Core stories plain]
  P3 --> P4
  P5 --> P6[6 Options as attributes]
  P2 --> P8[8 qti-item shape]
  P6 --> P8
  P2 --> P9[9 Hooks, loading, reset]
  P3 --> P9
  P6 --> P10[10 Enforcement]
  P10 --> P11[11 Ship the major]
  P12[12 Design tokens]
  P12 --> P11
  P17[17 QTI support matrix] --> P11
  P18[18 Deviations fixed] --> P11
  P11 -. "after 10.0, on a branch" .-> P19["19 Basic profile, roadmap 8"]
  P21[21 Backend scoring hook] --> P20[20 Kennisnet flow on QTI]
  P22["22 Hooks as events"]
  P18 --> P20
  P20 --> P10
  P24[24 Refused submit shows why; validity hook]
  P25[25 Docs site: versions, API reference] --> P11
  P26[26 No 9.x names; host-neutral tests] --> P11
  P26 --> P25
  P25 -. "then, 10.x" .-> P16
  P2 --> P11
  P3 --> P11
  P13 --> P11
  P15 --> P11
  P12 --> P23[23 Tokens: button box, feedback] --> P11
  R1["Roadmap 1: T0–T6, T8"] --> P18
  G5a["G5, part: every element in the CEM"] --> P17
```

Critical path: 26, 25 and then 11 are left before 10.0 (5, 6, 10, 17, 18, 20 and 23 are done,
2026-12-14; 8 on 2026-12-18). 26 was added 2026-12-18; 25's generated reference reads host-api.md, so it waits for
26's shorter one.
4, 9 and 16 are 10.x (narrowed 2026-12-04), 21 and 24 too (2026-12-14); 14 was dropped (2026-12-07);
8 came back into 10.0 and is done (2026-12-18).

## Status

| #   | Phase                                                      | Needs                  | Status  |
| --- | ---------------------------------------------------------- | ---------------------- | ------- |
| 2   | `src` on `qti-test` and start-up                           | none                   | done    |
| 3   | Corrections out of the core                                | none                   | done    |
| 4   | Core stories in the plain markup (10.x)                    | 2, 3                   | todo    |
| 5   | Options against QTI: research and docs page                | none                   | done    |
| 6   | Options as attributes, `configContext` as a view           | 5                      | done    |
| 8   | `<qti-item>` has the shape of `<qti-test>`                 | 2, 6                   | done    |
| 9   | Hooks, `:state(loading)`, `reset` (10.x)                   | 2, 3                   | todo    |
| 10  | Enforcement                                                | 6, 20                  | done    |
| 11  | Ship the major                                             | 10, 12, 17, 18, 25, 26 | todo    |
| 12  | Design tokens: one source for the tier-1 inputs            | none                   | done    |
| 13  | Side-effect-free registration                              | G1                     | done    |
| 14  | `qc-` names for our own elements                           | G1                     | dropped |
| 15  | QTI 3 only                                                 | none                   | done    |
| 16  | Docs prose on the Astro site (10.x)                        | G1                     | todo    |
| 17  | QTI support matrix, generated                              | none                   | done    |
| 18  | Every deviation in what we support fixed                   | T8                     | done    |
| 19  | The basic profile → [roadmap 8](roadmap-basic-profile.md)  | 11                     | parked  |
| 20  | Kennisnet's flow in the qti-player example                 | 18                     | done    |
| 21  | Backend scoring hook; requests as hooks (10.x)             | none                   | todo    |
| 22  | Hooks as events: transform, stimulus                       | none                   | done    |
| 23  | Design tokens update                                       | 12                     | done    |
| 24  | Refused submit shows why; validity hook (10.x)             | none                   | todo    |
| 25  | Docs site: versions, API reference, LLMs                   | none                   | todo    |
| 26  | 10.0 without the 9.x names; host-neutral tests and stories | none                   | done    |

"none" means nothing beyond roadmap 1's T0 and T1. Phase 11 (10.0) also needs roadmap 1's T8 and the
part of G5 that phase 17 needs; phases 4, 8, 9 and 16 and roadmap 1's T7 ship in 10.x (narrowed
2026-12-04). Roadmap 6 ships in 10.x and does
not hold up phase 11 (decided 2026-11-30); F-10 and F-11 moved into phase 18, and C2 landed
before 10.0 (#365).

## Phases

### 2. `src` on `qti-test` and start-up

**Done.** Done when: `<qti-test src="…"><test-container></test-container></qti-test>` loads and
starts, the #328 play functions pass (a sync state opens the saved item with one navigation; a
promise state resolving after load never shows item 1; `null` opens item 1; `start-at` wins;
`section` restores the section), and CitoTestUit's start-up is checked against the new contract (by
its team, online). The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#2-src-on-qti-test-and-start-up).

### 3. Corrections out of the core

**Done.** Done when: `grep` finds no correction member or package name in the core, and the core
builds and tests without `@qti-components/corrections` installed. The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#3-corrections-out-of-the-core).

### 4. Core stories in the plain markup

10.x (moved out of 10.0 on 2026-12-04). Plan: this file. Scope: core stories in `packages/qti-test`, `qti-elements`, `interactions/*`.

- [ ] Every core test story uses
      `<qti-test src="…"><test-container></test-container><nav><test-prev></test-prev><test-next></test-next></nav></qti-test>`,
      with no delivery option set.
- [ ] A story that needs an option moves to the options docs page (phase 5).
- [ ] The corrections package gets one overview story per correction interaction, in plain markup
      (no `play()` that calls methods): a panel per combination of candidate correction,
      `show-correct-response` and `show-full-correct-response`, and partial credit where it
      applies (issue #256). First one story, agreed, then the rest. Decide `extended-text`: QTI gives
      it no correct response, yet `QtiExtendedTextInteractionCorrection` exists; a `Q-` entry or
      remove the class.

Done when: no core story sets an option; any failure is a departure from QTI and gets a line under
Found, to be fixed or turned into an option.

### 5. Options against QTI: research and docs page

**Done.** Done when: every option has a decision in `host-api.md` and a section on the docs page.
That the core stories set no option and pass is phase 4's "Done when". The steps, findings and
decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#5-options-against-qti-research-and-docs-page).

### 6. Options as attributes, `configContext` as a view

**Done.** Done when: each option works set as an attribute and through `configContext`, and the
deprecated names warn once. The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#6-options-as-attributes-configcontext-as-a-view).

### 8. `<qti-item>` has the shape of `<qti-test>`

Done 2026-12-18, in 10.0 (moved out on 2026-12-04, back in on 2026-12-18 with the user: one PR
instead of an additive half now and the removals later). Plan: [host-api.md](host-api.md) →
`<qti-item>`, Decided "`<qti-item>` has the shape of `<qti-test>`" (#236) and "`<qti-item>` in
10.0, in one PR" (2026-12-18). Scope: `packages/qti-item`, `packages/qti-corrections`.

- [x] `src`, `xml` (wins over `src`), `state`, `view`, `configContext`, `qtiContext`, `disabled`,
      `readonly`, `qc-item-transform` on `qti-item`, no callback; `item-container` keeps only the
      registry and the `<template><style>`. `item-url`, `itemURL` and `itemXML` are gone.
- [x] `QtiItemState` (in `@qti-components/base`, replacing `QtiTestStateItem`, with an optional
      `seed`) round-trips between a test and a standalone item; `qc-item-state-changed` and
      `qc-item-loaded`, sent by the item itself, so in a test too. `qc-item-load-failed`.
- [x] `<qti-item>` handles its requests itself: `qc-item-set-outcomes` from a plugin beside the item
      (found in phase 10), `qc-item-end-attempt`, `qc-item-switch-view`; the corrections' `<qti-item>`
      handles `qc-item-show-correct-response` (`{ show, mode? }`) and
      `qc-item-show-candidate-correction`. The internal `item-*` names are gone, with no alias.
- [x] `<qti-item>`'s own `disabled`, `readonly`, `getOutcome()`, `endAttempt()`, `reset()` and `item`
      have their own `.api` stories (`qti-item.state.api.stories.ts`, `qti-item.load.api.stories.ts`).
- [x] No `showSolution` on `<qti-item>` (decided 2026-12-18 with the user): QTI's solution state
      follows `show-solution` on a `qti-item-session-control`, which a standalone item does not
      have (default false, info model §7.19). Replaces the step "`showSolution(show)` once it has an
      item session" (2026-12-10).

Done when: an item state saved in a test restores into a `qti-item` and back
(`apps/e2e/src/tests/item-state-test-and-item.spec.ts`).

### 9. Hooks, `:state(loading)`, `reset`

10.x (moved out of 10.0 on 2026-12-04). Plan: [host-api.md](host-api.md) → Hooks, Styling (#243), `<qti-test>` methods (#244).

- [ ] `qc-item-answer-key-shown` and `qc-item-correction-shown` (sent by the corrections package).
- [ ] A load's lifecycle, one story set in `apps/e2e` with msw delaying or failing item responses
      (`slow-loading-items.stories.ts` has the setup), see host-api-decisions.md → Decided "A load starts,
      then succeeds or fails, and a failure keeps the screen":
  - [ ] `:state(loading)` on `qti-test` and `qti-item`, from `qc-test-navigation-started` until
        the navigation ends.
  - [ ] `requestTimeout` aborts an item or stimulus load and sends `qc-test-navigation-failed`;
        `0` means no limit.
  - [ ] A failed navigation (timeout, an item that does not load, an unknown id) keeps the item
        on screen.
- [ ] `reset(itemId?)` on `qti-test`, `reset()` on `qti-item` (built with phase 8, 2026-12-18); and a
      reset control usable inside `<template item-ref>`, which resets that item (issue #244).
- [ ] `qc-test-load-failed` on `qti-test`, as `qc-item-load-failed` on the item: a test whose XML
      does not load or parse sends it, instead of only logging (`test-container`'s `#load`) and
      leaving a blank page (issue #19).

Done when: the Kennisnet table in Hooks has a story per row.

### 10. Enforcement

**Done.** Done when: CI fails on any change to the public surface that `host-api.md` does not list
(reworded 2026-12-10, user: no `.d.ts` trim). The steps are done; the phase waits on phase 20, which
shrinks what Kennisnet uses. The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#10-enforcement).

### 11. Ship the major

Plan: CLAUDE.md → Releasing.

- [x] Every host-migration file complete for the major (audited 2026-12-18 against "Removed in 10.0"
      and each host's source: the 10.0 entries of CitoTestUit and Kennisnet now name
      `qti-test-context-updated`, which both still listen to; `upgrades.md` has next.95 and next.96;
      the entries after "Not in the library, still in the host" (CitoTestUit, Kennisnet) and "Open"
      (Peilinglezen) moved under "Next major"). CitoTestUit's and Examenkompas's T8d
      entries ("state replaces `testContext`") become breaking (found 2026-12-04): T8d2 (#414) adds
      a breaking "`testContext` is read only" entry for CitoTestUit, Kennisnet, Examenkompas and
      Peilinglezen, and the 9.x entries point to it. In `citotestuit.md` and `kennisnet.md` the 10.0
      entries sit under "Not in the library, still in the host", not under "Next major".
- [ ] CitoTestUit, QTI-Editor and Examenkompas run a `10.0.0-next.x` prerelease before the release,
      so they can run 10.0 on the day it is released (decided 2026-11-30). For CitoTestUit and
      Examenkompas, check their host-migration entries against it; QTI-Editor's is
      `qti-editor.md`.
- [ ] The package READMEs (`packages/qti-components`, `packages/qti-extended`) link to `main`
      instead of `next`, and drop their prerelease note (added 2026-12-11).
- [ ] Leave pre mode, merge `next` into `main`, release 10.0; cut `9.x` first. `next` becomes 11.
- [ ] The docs follow the cut (phase 25, D2): `/` shows 10, `/9.x/` is frozen from the last 9 tag,
      `/next/` shows 11.

### 12. Design tokens: one source for the tier-1 inputs

**Done.** Done when: a tier-1 input is added by editing `qc.tokens.json` only, and it appears in the
CSS, both tables and the Theming page; VRT unchanged. The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#12-design-tokens-one-source-for-the-tier-1-inputs).

### 13. Side-effect-free registration

**Done.** Done when: the corrections and qti-extended subclasses register without a double-define
guard. The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#13-side-effect-free-registration).

### 14. `qc-` names for our own elements (dropped)

**Done.** The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#14-qc--names-for-our-own-elements-dropped).

### 15. QTI 3 only

**Done.** Done when: nothing in the published packages or the docs mentions QTI 2.x as supported.
The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#15-qti-3-only).

### 16. Docs prose on the Astro site

10.x (moved out of 10.0 on 2026-12-04). Plan: `.claude/rules/docs.md`. Scope: `docs/*.mdx`, `apps/site`.

- [ ] Every prose page lives in `apps/site`; Storybook keeps autodocs and live examples and links
      to the site. No page exists in both.
- [ ] Each qti-extended plugin has a site page.
- [ ] A hello-world page first. (`llms.txt`, issue #252, moved to phase 25, D4.)

Done when: `docs/` holds no prose page that the site also has, and every Storybook docs page that
remains is a live example.

### 17. QTI support matrix, generated

**Done.** Done when: every QTI 3 element and attribute has a row that says supported, partial (with
its `Q-` entry) or not supported, and nothing in it is written by hand. The steps, findings and
decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#17-qti-support-matrix-generated).

### 18. Every deviation in what we support fixed

**Done.** Done when: no story or spec in a feature phase 17 calls supported is xfail or skipped, and
every remaining deviation has a `Q-` entry. The steps, findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#18-every-deviation-in-what-we-support-fixed).

### 19. The basic profile, an experiment after 10.0

Moved on 2026-12-14 to its own sub-roadmap, [roadmap 8](roadmap-basic-profile.md) (phase 19 there,
unchanged). Parked (user, 2026-12-09): after 10.0, an experiment on a branch of its own.

### 20. The Kennisnet flow, shown in the qti-player wikiwijs example

**Done.** Done when: the example plays the flow on a released `10.0.0-next.N` and its browser test
passes (both true on 2026-12-11), and `kennisnet.md` has its entries. The steps, findings and
decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#20-the-kennisnet-flow-shown-in-the-qti-player-wikiwijs-example).

### 21. Backend scoring through a hook; requests as hooks

Plan: [host-api-decisions.md](host-api-decisions.md) → Decided "Backend scoring through a hook" (2026-12-10, a
proposal to design).
10.x (decided 2026-12-14, user): it only adds a hook, and a backend score goes in with `setOutcomes`
today.

- [ ] Design, in `host-api.md`: the cancelable event (plain verb, for example
      `qc-item-response-process`) with `detail.respondWith(promise of outcomes)`, against a
      callback property; where it fires (every ended attempt, and `submit()` of a simultaneous
      part, likely in a batch form).
- [x] `qc-item-attempt-ended` (`{ item, numAttempts, completionStatus }`, host-api.md → Hooks) is
      sent after every ended attempt: `<test-end-attempt>`, a QTI end-attempt interaction,
      `endAttempt()`, linear Next and `submit()` of a simultaneous part. Additive, and it does not
      wait for the hook design; an `.api` story per path. Done 2026-12-11 (`qti-item.attempt-ended`,
      `test-end-attempt.announces`, `qti-end-attempt-interaction.announces`, `qti-test.attempt-ended`
      stories).
- [ ] Not caught: the item's own response processing runs as now. Caught: the library waits,
      applies the outcomes, ends the attempt and sends `qc-item-attempt-ended`.
- [ ] An `.api` story per path, and the Kennisnet host test scoring through it.
- [ ] The request events are hooks (host-api-decisions.md → Decided, 2026-12-10): every request is
      cancelable, and `qti-test` and `qti-item` skip their default when a host called
      `preventDefault()`; an `.api` story per request.

Done when: a host scores through its backend with the hook alone, and `qc-item-attempt-ended`
is sent after every ended attempt.

Found (2026-12-11), the CitoTestUit upgrade to `10.0.0-next.75` (`host-migration/citotestuit.md`):
its adaptive items need the end of an attempt and listen to the internal `qti-item-context-updated`
for it. Sending `qc-item-attempt-ended` became its own step, ahead of the hook.

Found (2026-12-11), writing that step: the submit of a simultaneous part does not run response
processing; it applies the held outcomes through `updateItemVariables` and `submitItems`. So the
event for it is sent by the test after it applies them (`reportAttemptEnded()` on each rendered
submitted item), not by `processResponse()`. Q-63: a run that does not count is not announced.

### 22. Hooks as events: transform and stimulus placement

Plan: [host-api-decisions.md](host-api-decisions.md) → Decided "Hooks are events; the transform callbacks and stimulus
placement become events" (2026-12-12, user). Additive: the callbacks and the internal event keep
working through 10.x, so it is a minor. **Done**, for 10.0 (moved ahead 2026-12-15, user; #573, #601);
only `qc-item-transform` on `<qti-item>` is left, with the rest of its loading in phase 8.

- [x] `qc-test-transform` and `qc-item-transform` (not cancelable) on `qti-test`, with
      `{ transformer, itemRef?, waitUntil }`: every listener changes the transformer in place, we wait
      for every `waitUntil` promise, then render. They run where the callbacks are awaited (`test-container.ts` `#load`, `test-navigation.mixin.ts`
      `_loadSingleItem`); stories `qti-test.transform`.
- [x] `postLoadTestTransformCallback` and `postLoadTransformCallback` run after the listeners and warn
      once (deprecated, gone in 11); their rows in `host-api.md` and the site say so.
- [x] `qc-item-stimulus-place` (`{ identifier, href, element, item }`, cancelable) sent where
      `qti-assessment-stimulus-ref.ts` sends `qti-assessment-stimulus-ref-connected` now; not
      caught, the text loads into the item's slot as now. The old name stays an alias for one major.
      The delivery default (`test-navigation.mixin.ts` `_handleStimulusRefConnected`) moves onto the
      new event and still loads each `href` once. Built for 10.0 ahead of the rest (2026-12-14,
      user; #573): the internal event is sent after the public one and tells the test a host took
      the text, which then counts it as placed without waiting; `.api` stories
      `qti-test.stimulus-place` and `qti-item.stimulus-place`; hosts qti-player and CitoTestUit
      have their `recommended` entries.
- [x] An `.api` story per event (caught and not caught, a listener with `waitUntil`, two listeners
      adding up), and the JSDoc `@fires` entries for the CEM.
- [x] Host-migration entries (recommended, nothing breaks): Kennisnet, Examenkompas, Peilinglezen and
      qti-player (`wikiwijs` sets both callbacks) move to the transform events; qti-player's `examen` and CitoTestUit move
      their stimulus placement to `qc-item-stimulus-place`.
- [ ] Design with phase 21: `respondWith` (replace our default) and `waitUntil` (change it) as one
      helper for every cancelable hook; whether the "prepare" hook is `qc-test-prepare`.

Done when: the qti-player `wikiwijs` and `examen` examples use only the events, and the callbacks
warn.

### 23. Design tokens update (done 2026-12-14)

**Done.** Done when: qti-player's examples get the looks they gave up with `::part()` back from the
tokens (its host-migration entry; qti-player bumps qti-components after this ships). The steps,
findings and decisions:
[roadmap-host-api-done.md](archive/roadmap-host-api-done.md#23-design-tokens-update-done-2026-12-14).

### 24. A refused submit shows why; validation messages through a hook

Plan: [host-api-decisions.md](host-api-decisions.md) → Decided "A refused submit shows why; validation messages through
a hook" (2026-12-14, user proposal, to design here). 10.x (decided 2026-12-14, user): the hook only
adds; keeping the controls enabled changes what hosts see, so it ships with host-migration entries.

Why: with `validate-responses="true"` (or `allow-skipping="false"`) End Attempt and Next are disabled
while the response may not be submitted (`rules.maySubmit`). The candidate then never submits, so a
too-few message, which shows only after a submit (Q-26), never appears: a disabled button with no
reason. And a host that shows validation messages its own way has only `validation-display-mode="none"`
and the deprecated `reportValidityAfterScoring`, neither of which hands it the messages.

- [ ] Check against QTI (info model §4.4.2.6–7, `validate-responses`, `allow-skipping`): an enabled
      control that refuses the submit and reports why still "does not allow" it. Record it in
      `qti-decisions.md` (QTI says the submit is refused, not how the candidate learns why).
- [ ] `<test-end-attempt>` and `<test-next>` stay enabled while the item is interacting with
      attempts left, whatever the responses; they are disabled only when nothing can be submitted
      (attempts used, not interacting, a simultaneous part). `rules.mayEndAttempt` and `maySubmit`
      stay, as information a stamp can show.
- [ ] A refused request ends no attempt: no response processing, `numAttempts` unchanged. It reports
      validity as a submit (`reportValidity({ trigger: 'submit' })`), so a too-few message shows,
      and sends why: Next as now (`qc-test-navigation-failed`, `reason`), End Attempt with a new
      `qc-item-attempt-refused` (`{ item, reason: 'allow-skipping' | 'validate-responses' }`); the
      same for `endAttempt()` and `navigateTo`.
- [ ] Decide the message for `allow-skipping="false"` with no response: an empty response with no
      minimum is valid, so no interaction has a message to show. Where its text comes from (the
      host through the refusal event, a default of ours, an author attribute).
- [ ] `qc-item-validity-show` (cancelable) is sent by an interaction before it shows a validation
      message, on a change and on a submit, with `item`, `responseIdentifier`, `element`, `kind`,
      `message` and `trigger`. Caught (`preventDefault()`), the interaction shows nothing and the
      host shows it; not caught, `validation-display-mode` decides as now. `qc-item-validity-hide` (cancelable too)
      when the message clears. Per interaction, as interactions report now; it works in a bare
      `qti-item`. Validity itself is set either way, so `validate-responses` still refuses.
- [ ] Accessibility: a host that catches the event takes on announcing it (behaviour spec A2, the
      `role="alert"` region); the event's JSDoc and the site page say so.
- [ ] `host-api.md` rows for both events and `qc-item-attempt-refused` (with their `.api` stories,
      `host-api-stories.spec.ts`), `@fires` on the interactions, `public-events.spec.ts`; the site's
      delivery-options page.
- [ ] `reportValidityAfterScoring` (deprecated, gone in 11): its row and the host files point to the
      event as the way to choose which messages show (Examenkompas keeps too-many while answering
      and hides too-few with `false` today; after 11 it catches the event).
- [ ] Host-migration entries: every host that relies on a disabled Nakijken or Next (qti-player
      `wikiwijs-formative` sets `validate-responses="true"`; CitoTestUit, Kennisnet to check),
      read from source.

Done when: a candidate who presses End Attempt or Next with too few answers sees why and keeps the
attempt, and a host can show every validation message itself by catching one event.

### 25. The docs site: versions, the API reference, LLMs, in sync

Added 2026-12-14 with the user. Plan: [docs-site.md](docs-site.md). In 10.0 (D1–D4): the live site
documents 9.x, the hosts testing `10.0.0-next.x` have no docs online, and 5·11 would lose the 9.x
docs. Scope: `apps/site`, `tools/`, `.github/workflows/deploy-site.yml`, `.claude/rules/docs.md`.

- [x] D1 Starlight upgraded; `astro check && astro build` and a link check in CI (the site part of G4;
      done 2026-12-15: Astro 7.5, Starlight 0.43, `starlight-links-validator`).
- [ ] D2 Versions: `main` → `/`, `next` → `/next/`, a switcher and a prerelease banner; 5·11 freezes
      `/9.x/` from the last 9 tag. Parked 2026-12-15 by the user (docs-site.md → What versions
      would take).
- [ ] D3 The API reference generated from `host-api.md` and the CEM, with `host-api.json`, as the
      site builds (nothing committed, so nothing to differ from a fresh run); the sync checks of
      the plan; the docs rule updated. First slice (2026-12-15): the generator, `/host-api.json`
      and the pages for the rule, `<qti-test>` and `<qti-item>`.
- [ ] D4 `llms.txt`, `llms-full.txt` and a `.md` of every page, per version (issue #252).
- [ ] D5 Design: a look of our own (direction open, docs-site.md → Open); not needed for 10.0.

Done when: `/next/` documents the latest prerelease with a generated API reference an agent can
read from `llms.txt`, and CI fails when the reference, a code block or a link no longer matches the
code.

### 26. 10.0 without the 9.x names; host-neutral tests and stories

Added 2026-12-18 with the user. Lane `next` (breaking), before 5·11; a slice per PR, each with a
`major` changeset. Two parts that touch the same specs and stories, so one phase.

**Why.** 10.0 kept every renamed member as a deprecated alias "for one major", so 11 had only
removals left. The user chose to do 11's removals now: 10.0 ships the new API only, with no
alias, fallback or warning. And the tests and stories in qti-components that are written around a
named host move to qti-player (the cookbook) or are renamed after the behaviour they guard, so the
library is tested only through its public API and does not know its hosts. This replaces the
decision "a renamed member keeps its old name as a deprecated alias for one major"
(host-api-decisions.md → Decided, 2026-12-18).

**Part A: no 9.x names.** Done 2026-12-18, one PR (`feat/no-9x-names`). Each step removes the code, its warning, its `@deprecated` JSDoc, its
alias stories and its tests, and moves its row from host-api.md → Deprecated names to a table
"Removed in 10.0" (old → new, no "honoured until"), which is the map hosts migrate with.

- [x] A0 Decide the four whose replacement is not built yet (below, "To decide"); until then
      they are out of A1–A6. `item(id)` on `qti-test` built (2026-12-18, `feat/qti-test-item-handle`);
      `qti-item` `src` / `xml` / `qc-item-transform` built with phase 8 (2026-12-18, `feat/qti-item-shape`).
- [x] A1 Events: the `cito-*` aliases, `qti-stamp-context-updated`, `qc-feedback-show`,
      `qc-feedback-hide`, `qc-item-rubric-placement`, `qc-test-update-outcome` (the internal
      `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction` and
      `item-switch-correct-response-mode` went with phase 8); `deprecated` support in the event helper goes if nothing
      uses it.
- [x] A2 Theme: the `--cito-*` and `--test-button-*` fallbacks in `qti-theme` (variables, mixins,
      `qc.tokens.json`), the old part and state names set next to the CONTRACT §3 ones
      (`:state(drag)`, `::part(drags)`, `correction-correct`, `correct-response`, …); CONTRACT.md
      loses its alias notes. VRT baselines must not move; any that do are checked, not re-blessed.
- [x] A3 `qti-test` and the test controls: `test-url` / `testURL`, `test-navigation`'s
      `configContext`, `initContext`, `qtiContext` and `auto-score-items`, `test-end-attempt`'s
      `require-answer`, `reportValidityAfterScoring`, `navigate` unset or `null` as "do not start".
- [x] A4 Options and outcomes: `disableAfterIfMaxChoicesReached`, `disableAfterMaxReached`,
      `updateOutcomeVariable`, `setOutcomeVariable`.
- [x] A5 The inner item: `processResponse()` and `resetResponses()` leave the public surface
      (`@internal`; `qti-test` keeps using them). `testContext` and `sessionContext` are `@internal`
      and read only; their types stay exported because public declarations name them.
- [x] A6 Every other `@deprecated` in `packages/*/src` (13 files on 2026-12-18) is removed or, if
      it is not a 9.x name, gets a row and a reason in host-api.md. `warnDeprecated` goes if
      nothing calls it. The API reports (`pnpm run api:update`) and the CEM shrink accordingly.
- [x] A7 The documents follow: host-api.md (Deprecated names → "Removed in 10.0", the Size table,
      "How this is enforced" without the deprecation line), every `plans/host-migration/*.md` entry
      that says "alias", "still sent", "fallback" or "honoured until 11" says "removed, use …"
      and is marked breaking, the "Changes that hit every host" table likewise, CLAUDE.md's
      "`cito-*` names are one-major aliases", `.claude/rules/*` that mention aliases, and the site
      pages. ROADMAP.md → 11 has nothing planned.

**To decide (A0).** These have no replacement in 10.0 today. Recommended: build the small ones
into 10.0, keep none.

| Deprecated                                                   | Its replacement                          | Built?                                   | Recommended                                                       |
| ------------------------------------------------------------ | ---------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| `testContext`, `TestContext`, `ItemContext`                  | `state`, `item(id)`                      | `state` yes; `item(id)` yes (2026-12-18) | built: `item(id)` on `qti-test`, the rendered item or `undefined` |
| `sessionContext`, `SessionContext`                           | `state`, `view`                          | yes                                      | remove                                                            |
| `item-url`, `itemURL`, `itemXML` on `item-container`         | `qti-item` `src`, `xml`                  | yes                                      | removed with 5·8 (2026-12-18)                                     |
| `postLoadTransformCallback`, `postLoadTestTransformCallback` | `qc-test-transform`; `qc-item-transform` | yes (`qti-item`: 5·8, 2026-12-18)        | remove from `qti-test`; `qti-item` never had the callback         |
| `computedContext` on `qti-item`                              | none: internal                           | —                                        | `@internal`, off the public surface                               |

`updateItemVariables` stays (host-api.md: not deprecated, decided with the next item-tier change).

**Part B: host-neutral tests and stories.** Found 2026-12-18 (8 files written around a host).

- [x] B0 Before anything leaves: a CI job that runs qti-player's `pnpm test:browser` against the
      `next` build of a PR (pkg.pr.new), so a host flow still fails a qti-components change.
      Without it, coverage is lost until a release. Done 2026-12-18: here, the `host-flows` job in
      `pr-preview.yml`, after the preview publishes; it tests qti-player's branch of the same name
      when there is one (a deliberate break), else `main`. Informational first (user); make it
      required once it has run reliably, knowing it only runs when the preview's path filter
      matches.
- [x] B1 The host-shaped suite and the cookbook stories stay here, host-free (decided 2026-12-18,
      user: they drive only public API and qti-player has no page for most of it; moving them would
      leave that behaviour tested only through `host-flows`). `apps/e2e/src/tests/hosts/` is
      `apps/e2e/src/tests/delivery/` (`delivery.spec.ts`, `describe('qti-test in a delivery
    player')`, names after behaviour, the Kennisnet source cites kept in comments, "Origin:" in
      the header); the cookbook titles lose the host (`Implementation/Cookbook/Scoring on a
    backend`, …).
- [x] B2 `stored-states`, `submitted-values`, `with-replacement-resume` and
      `outcome-processing-lit` keep their file names (already the behaviour); their `describe`s
      lose the host, the host is an "origin" line in the header. The 9.x stored states stay while
      `stateFromContexts` is public.
- [x] B3 `qti-corrections/src/stories/kennisnet` is `stories/vrt` (`vrt.stories.ts`,
      `vrt.legacy.spec.ts`, id `corrections-vrt-suite`); the 17 baselines are renamed with the id,
      byte for byte; Kennisnet stays the theme preset the suite pins.
- [x] B4 Host comments stay as history where they say why; no title, story name or `describe`
      carries a host (also `ModalKennisnet` → `ModalShowAndHide`, `ItemWithKennisnetOverlay` →
      `ItemWithBrandOverlay`).
- [x] B5 `tools/testing/host-neutral-names.spec.ts` fails on a host name (Kennisnet, Wikiwijs,
      CitoTestUit, Checkmate, Examenkompas, Peiling…, ClassroomReady) in a story title, story name or
      export, `describe`, `it` or `test`; `.claude/rules/tests.md` and `stories.md` say so.

**Not in this phase:** `plans/host-migration/*.md` stay here (what a host must change is ours to
say); the old-browser code and `LEGACY=1` (roadmap B5, 10.x); `public/assets/api/kennisnet` stays
while the VRT suite uses it.

**Risk.** The day-one hosts (CitoTestUit, QTI-Editor, Examenkompas) and qti-player run the
prereleases: once A lands they must move off every old name before they take the next prerelease,
not during 10.x. Each slice's changeset links the host-migration entries it changes.

Done when: `grep -r '@deprecated' packages/*/src` finds only rows host-api.md explains, the API
reports and the CEM list no 9.x name, host-api.md has "Removed in 10.0" instead of "Deprecated
names", no story title or `describe` in qti-components names a host, and qti-player's browser
tests run against every `next` PR.
