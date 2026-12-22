# Host API: `<qti-test>` and `<qti-item>`

The main plan for what implementing parties may use, change and rely on. It is written as the
reference page hosts will read; the **Now** column says what exists today, so the gap is the work
(`next`, Next major). A name whose **Now** cell gives another name is not built yet: use the name in
**Now** until it ships. When it is built, the text becomes the docs page "Public API" (roadmap 5
phase 25 generates it from this file).

This file holds the design; every decision about it, and the decisions still open, are in
[host-api-decisions.md](host-api-decisions.md) (split 2026-12-14). Which host uses which member, and what each
must do to upgrade, is in [`host-migration/`](host-migration/README.md); the part and state names are
CONTRACT §3.

## The rule

You talk to one element: `<qti-test>` for a test, `<qti-item>` for one item on its own. Both have
the same shape. You set its properties, call its methods and listen to its
events. Everything else is either something you place (`test-navigation` with `test-container`
inside it, or `item-container`; our controls and plugins), something you style (the design tokens:
`--qc-*` and `--button-*`), or something you extend (base classes, transforms). Anything not on this
page is internal and may change in any release.

```html
<qti-test src="/packages/maths/assessment.xml" navigate="item">
  <test-navigation>
    <test-container></test-container>
    <nav><test-prev></test-prev><test-next></test-next></nav>
  </test-navigation>
</qti-test>
```

```js
const test = document.querySelector('qti-test');
test.state = await load(); // resume, before or after the test loads
test.addEventListener('qc-test-state-changed', e => save(e.detail));
```

## What you may and may not do

The contract for implementers, in one table. "May" is supported: it keeps working within a major and
changes only with a migration note. "May not" works today in places but is internal: it can break in
any minor, without notice.

|                  | You may                                                                                                                                                                                                                                                                                                            | You may not                                                                                                                                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Access**       | `<qti-test>` and `<qti-item>`; the item handle from `item(id)` / `qti-item.item`; read `qti-test.computedContext` (not built yet, see Functions) and pass it to the functions from `@qti-components/test`; the entry points this page names                                                                        | query our shadow roots; read `internals` or `internals.states` from script; consume `computedContext`, `computedItemContext`, `testContext`, `sessionContext`, `configContext` or `qtiContext` as a Lit context (write your own plugin element); import `/internal` or below an entry point |
| **Call and set** | the properties, attributes and methods on this page; `configContext` as a whole object                                                                                                                                                                                                                             | other public-looking members (`getLoadingProgress`, `updateAssessmentItemView`, `_testElement`, …); mutate `state`, `configContext` or a context object in place                                                                                                                            |
| **Listen**       | the `qc-*` events on this page, on `<qti-test>` or `<qti-item>`                                                                                                                                                                                                                                                    | `qti-*` and other internal events; `cito-*` after the next major                                                                                                                                                                                                                            |
| **Send**         | nothing: call the method; our plugins send the `qc-*` requests, and you may `preventDefault()` one to do it yourself (Hooks)                                                                                                                                                                                       | requests from the host page (call the method instead); internal events                                                                                                                                                                                                                      |
| **Style**        | the design tokens: `--qc-*` inputs, the `--button-*` slots, and the component tokens an element documents; `font-size` and `color-scheme` on `qti-test` / `qti-item`; QTI element names and the QTI shared vocabulary classes an item carries; our sheets (`corrections-css`) in a container's `<template><style>` | `::part()` and `:state()` (they are ours<!-- CONTRACT §3 -->); selectors on our tags; `--qti-*` variables; our class names or attributes (`.full-correct-response`, `[dragging]`, `data-draggable`, …); the structure inside our shadow roots; our cascade layers; `@mixin`s                |
| **Alter**        | item and test XML through the transform callbacks; which element renders a QTI tag (`extendElementName`); feedback and rubric placement through the cancelable events                                                                                                                                              | nodes inside our shadow roots: add, remove or rewrite them; attributes we set on our own elements                                                                                                                                                                                           |
| **Add**          | markup next to an interaction or item (in `qc-item-rendered`, `qc-item-answer-key-shown`, `qc-item-correction-shown`); per-item markup with `<template item-ref>`; our plugins (Test plugins)                                                                                                                      | markup inside an interaction; MutationObservers on our DOM (use a hook; if one is missing, that is our bug)                                                                                                                                                                                 |
| **Extend**       | subclass `Interaction`, `QtiFeedback`, a `Qti*Interaction` or `Qti*InteractionCorrection` class, overriding their documented members                                                                                                                                                                               | override private (`#`) or undocumented members; register your elements under a `qti-` or `qc-` name                                                                                                                                                                                         |

**Parts and states are ours.** Our elements expose them<!-- CONTRACT §3 --> for the theme and our own
sheets; they are documented, but they are not host API<!-- decided 2026-12-10, [host-api-decisions.md](host-api-decisions.md) → Decided "Hosts style
with tokens only" -->. Where a look cannot be had with the tokens, ask for a token.

## `<qti-test>` properties and attributes

| Property                | Attribute                 | Type                                            | What it is                                                                                                                                                                                                                                                                                                 | Now                                                                  |
| ----------------------- | ------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `src`                   | `src`                     | `string`                                        | URL of the `assessmentTest` XML. Changing it loads another test.                                                                                                                                                                                                                                           | exists; `test-url` on `test-container` removed in 10.0               |
| `state`                 | —                         | `QtiTestState \| Promise<QtiTestState \| null>` | The candidate's persistable state, including the shuffle `seed` (`session.seed`) and, when the test has time limits, the time spent (`session.timing`). Read it to save; assign it to resume. A promise means "a state is coming": the test waits for it before it starts, and `null` means a first start. | exists; promise and seed in state new (#328)                         |
| `navigate`              | `navigate`                | `'item' \| 'section'` (default `item`)          | The unit the test pages by. It no longer decides whether the test starts.                                                                                                                                                                                                                                  | exists; default and no `null` new (#328)                             |
| `startAt`               | `start-at`                | `string`                                        | The item-ref to start on (a deep link). Wins over the position in `state`.                                                                                                                                                                                                                                 | new (#328)                                                           |
| `view`                  | `view`                    | `View` (`candidate`, `scorer`, …)               | Who looks at the test. Shows the matching `[view]` elements and feedback.                                                                                                                                                                                                                                  | exists (phase 10); `qc-test-switch-view` sets it                     |
| `configContext`         | —                         | `ConfigContext`                                 | All delivery options as one object: a view over the option attributes (see Delivery options).                                                                                                                                                                                                              | a view since phase 6; the alias on `test-navigation` removed in 10.0 |
| `qtiContext`            | —                         | `QtiContext`                                    | Candidate, environment and the shuffle `seed` for a first start. On resume the seed in `state` wins.                                                                                                                                                                                                       | exists; alias on `test-navigation`                                   |
| `itemData`              | —                         | `{ identifier, …fields }[]`                     | Your own per-item fields, under `data` on each item that plugins and `<test-stamp>` templates read.                                                                                                                                                                                                        | exists (phase 6)                                                     |
| `requestTimeout`        | `request-timeout`         | `number` (ms, default 30000)                    | How long an item may take to load before `qc-test-navigation-failed`.                                                                                                                                                                                                                                      | does nothing yet; phase 9 (2026-12-08)                               |
| `clock`                 | —                         | `{ now(): number }`                             | Where the time spent under `qti-time-limits` is read from, in milliseconds since the epoch (default: the browser's monotonic clock). Set it to `syncedClock(serverNow)` from `@qti-components/delivery` to count on the server's time.                                                                     | new (roadmap 1, T5b)                                                 |
| `validationDisplayMode` | `validation-display-mode` | `'inline' \| 'native' \| 'both' \| 'none'`      | Where validity messages show (default `inline`).                                                                                                                                                                                                                                                           | attribute (phase 6)                                                  |
| `disableAtMaxChoices`   | `disable-at-max-choices`  | `boolean`                                       | Disable the other choices once `max-choices` is reached.                                                                                                                                                                                                                                                   | attribute (phase 6)                                                  |
| `allowReorder`          | `allow-reorder`           | `boolean \| undefined`                          | Let placed chips be reordered (default per interaction).                                                                                                                                                                                                                                                   | attribute (phase 6)                                                  |
| `inlineChoiceAutosize`  | `inline-choice-autosize`  | `boolean \| undefined`                          | Size an inline choice to its widest option (default `true`).                                                                                                                                                                                                                                               | attribute (phase 6)                                                  |
| `infoItemCategory`      | `info-item-category`      | `string`                                        | Items with this category are not numbered as questions.                                                                                                                                                                                                                                                    | attribute (phase 6)                                                  |
| `pciSandbox`            | `pci-sandbox`             | `string`                                        | The `sandbox` attribute of every PCI iframe.                                                                                                                                                                                                                                                               | attribute (phase 6)                                                  |
| `pciAllow`              | `pci-allow`               | `string`                                        | The `allow` attribute (permissions policy) of every PCI iframe.                                                                                                                                                                                                                                            | attribute (phase 6)                                                  |
| `timingSaveInterval`    | `timing-save-interval`    | `number` (s, default 10)                        | With time limits: how often the time spent is saved.                                                                                                                                                                                                                                                       | attribute (phase 6)                                                  |
| `pauseWhenHidden`       | `pause-when-hidden`       | `boolean`                                       | With time limits: stop the time while the page is hidden.                                                                                                                                                                                                                                                  | attribute (phase 6)                                                  |

**Start-up.** The test starts once: when the test has loaded and `state` has settled (a promise
has resolved). It starts at `startAt` if set, else at the position in `state`, else at the first
item. `navigateTo` is for moving during the test, not for starting it.

The rows from `validationDisplayMode` down are the delivery options: what each means, and how `configContext`
relates to them, is under Delivery options.

## `<qti-test>` methods

| Method                           | Returns                          | What it does                                                                                                                                                                                                                                                                                             | Now                                      |
| -------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `navigateTo(type, id?)`          | `void`                           | Go to an item or section. Linear tests may refuse; listen to `qc-test-navigated` or `-failed`.                                                                                                                                                                                                           | exists                                   |
| `endAttempt(itemId?)`            | `void`                           | End the attempt on the current (or given) item, as QTI defines it (§2.5): `numAttempts` + 1, response processing, feedback.                                                                                                                                                                              | request event `qc-test-end-attempt` only |
| `submit()`                       | `boolean`                        | Submit each test part (a simultaneous one as a whole; an individual one closes its item sessions), score the test (outcome processing from the declared defaults), then send `qc-test-submitted`.                                                                                                        | exists; parts from roadmap 1 T6          |
| `reset(itemId?)`                 | `void`                           | Reset the current (or given) item, as `qti-item.reset()` does: responses, outcomes and attempts back to their defaults; template values stay.                                                                                                                                                            | new (#244)                               |
| `item(identifier)`               | `QtiAssessmentItem \| undefined` | The rendered item for an item-ref, or `undefined` when it is not rendered.                                                                                                                                                                                                                               | new                                      |
| `showSolution(show, itemId?)`    | `void`                           | Enter or leave the solution state of the current (or given) item, as QTI defines it (§2.2.1, §2.3): only a closed item whose `show-solution` is true; the interactions show the correct response, disabled, and the candidate's responses come back on leaving. Anything else is refused with a warning. | new (10.0: the state; on screen in 10.x) |
| `setOutcomes(outcomes, itemId?)` | `void`                           | Apply scores from a backend or a human scorer: on the test, or on one item with `itemId`.                                                                                                                                                                                                                | exists (phase 6)                         |
| `getOutcome(identifier)`         | `OutcomeVariable`                | A test-level outcome.                                                                                                                                                                                                                                                                                    | exists                                   |
| `showCorrectResponse(show)`      | `void`                           | Show the answer key in every rendered item. Added by `@qti-components/corrections`, on the elements it registers; the core does not know it.                                                                                                                                                             | exists (corrections package)             |
| `showCandidateCorrection(show)`  | `void`                           | Mark the candidate's answers right or wrong in every rendered item. Added by `@qti-components/corrections`.                                                                                                                                                                                              | exists (corrections package)             |

`setOutcomes` takes `[{ identifier, value }]`, the shape `qc-item-outcomes-changed` sends, so a
backend result goes back in unchanged.

`showCorrectResponse` and `showCandidateCorrection` hold until the next call<!-- decided 2026-12-04 -->:
navigation and a view change keep them, and an item rendered later arrives with them. Scorer view
shows the answer key whatever was asked; a changed answer clears its item's verdicts (not yet on
the drag-and-drop interactions<!-- decided 2026-12-11 -->), and an item shown again, its answer restored from
the state, arrives judged.

### Functions from `@qti-components/test`

`qti-test` has no `computedContext` property yet, although the functions below take it: today only
`<test-navigation>` holds it, internally. Until it is built, read each item's values from `state`
(`test.items[]`, by item-ref `identifier`; also the `detail` of `qc-test-state-changed`), its `href`
from the `qti-assessment-item-ref` in `qc-test-loaded`'s `detail`, and what is derived (`valid`,
`isDefaultResponse`, `numAttempts`, the active item) from `<test-stamp>`: its template, or
`qc-stamp-context-updated`.

| Function                                          | Returns                         | What it does                                                                                                                                                                                              | Now                                           |
| ------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `stateFromContexts(testContext, sessionContext?)` | `QtiTestState`                  | Turns a `testContext` and `sessionContext` a 9.x host stored (plain JSON) into a `state` to assign: values as strings, no declaration metadata. A host that kept only the item passes `{ navItemRefId }`. | new (roadmap 1, T1e)                          |
| `itemsInOrder(testPart)`                          | `ComputedItem[]`                | Every item of a `computedContext` test part once, in the order the candidate takes them: document order through the nested sections, info items included.                                                 | new (roadmap 1, T1; reads the tree since T2d) |
| `sectionsInOrder(testPart)`                       | `ComputedSection[]`             | Every section of a test part once, nested ones included, a section before its subsections.                                                                                                                | new (roadmap 1, T2d)                          |
| `activeTestPart(computedContext)`                 | `ComputedTestPart \| undefined` | The test part the candidate is in.                                                                                                                                                                        | new (roadmap 1, T2d)                          |
| `activeSection(computedContext)`                  | `ComputedSection \| undefined`  | The section the candidate is in: the closest one around the active item, or the section shown.                                                                                                            | new (roadmap 1, T2d)                          |
| `activeItem(computedContext)`                     | `ComputedItem \| undefined`     | The item the candidate is on; undefined when a whole section is shown.                                                                                                                                    | new (roadmap 1, T2d)                          |

### The item you get from `item(id)` (and from `qti-item.item`)

| Member                  | What it is                                                                      | Now                   |
| ----------------------- | ------------------------------------------------------------------------------- | --------------------- |
| `identifier`            | The item's own identifier.                                                      | exists                |
| `refIdentifier`         | The item-ref identifier in the test; differs from `identifier`.                 | `assessmentItemRefId` |
| `disabled`              | Locks the item: no input, no focus.                                             | exists                |
| `readonly`              | Shows the answers, takes no input.                                              | exists                |
| `variables`             | Read or write all variables (review screens show a student's answers this way). | exists                |
| `processResponse()`     | Run response processing now.                                                    | exists (two flags)    |
| `setOutcomes(outcomes)` | Same as on the test, for this item.                                             | exists (phase 6)      |

## `<qti-test>` events you listen to

Every public event reaches `<qti-test>`: item events bubble out of `test-container` and items.
Listen on the test; `detail` is typed in `HTMLElementEventMap`.

| Event                        | When                                                                                                                                                                                                                                                                                      | `detail`                                                 | Cancelable | Now                                                 |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------- | --------------------------------------------------- |
| `qc-test-loaded`             | The test XML is parsed; structure and declarations are known.                                                                                                                                                                                                                             | `QtiAssessmentTest`                                      | no         | exists                                              |
| `qc-test-state-changed`      | `state` changed. The one event to persist on. While a time limit is in force, also every `timingSaveInterval` seconds and when the page is hidden.                                                                                                                                        | `QtiTestState`                                           | no         | exists                                              |
| `qc-test-state-refused`      | A value assigned to `state` is not a version 1 `QtiTestState`; it was ignored.                                                                                                                                                                                                            | `{ message, state }`                                     | no         | new (roadmap 1, T1e)                                |
| `qc-test-navigation-started` | A navigation began; show a spinner.                                                                                                                                                                                                                                                       | `{ type, id }`                                           | no         | exists                                              |
| `qc-test-navigated`          | A navigation succeeded and its items are rendered.                                                                                                                                                                                                                                        | `{ type, id, items: { identifier, element }[] }`         | no         | exists without `items`; `qc-test-rendered` has them |
| `qc-test-navigation-failed`  | Refused (linear; `details.itemId`: the item kept) or an item did not load.                                                                                                                                                                                                                | `{ message, itemId?, sectionId?, details? }`             | no         | exists                                              |
| `qc-test-time-up`            | A `max-time` ran out without `allow-late-submission`: the item on screen is scored as it stood (in a simultaneous part: the items under it submitted) and every session under it closed. Once per limit, again after restoring a state whose time was up. Submitting is yours.            | `{ scope, identifier }`                                  | no         | new (roadmap 1, T5b)                                |
| `qc-test-items-skipped`      | A pre-condition or branch rule passed over items.                                                                                                                                                                                                                                         | `{ ids }`                                                | no         | exists                                              |
| `qc-test-end-reached`        | A linear test has no next item.                                                                                                                                                                                                                                                           | `{}`                                                     | no         | exists                                              |
| `qc-test-submitted`          | `submit()` finished; test outcomes are final.                                                                                                                                                                                                                                             | `{}`                                                     | no         | exists                                              |
| `qc-test-part-submitted`     | A part was handed in: by `submit()` (an individual part closes its sessions, no attempt ends), or a limit on a simultaneous part; its opened items' attempt ended. Sent once per part, also with `items: []` when no item was opened (Q-64). `items` lists the items that had an attempt. | `{ testPart, items }`                                    | no         | new (roadmap 1, T6)                                 |
| `qc-item-rendered`           | An item is in the page. Decorate it here. In a test the ref id and stored values follow in the same task: read `assessmentItemRefId` in a microtask, write values through the test.                                                                                                       | `QtiAssessmentItem`                                      | no         | exists                                              |
| `qc-item-response-changed`   | The candidate changed an answer.                                                                                                                                                                                                                                                          | `{ item, responseIdentifier, response }`                 | no         | exists                                              |
| `qc-item-outcomes-changed`   | Scoring applied outcomes, with their final values.                                                                                                                                                                                                                                        | `{ item, outcomes: { identifier, value }[] }`            | no         | exists                                              |
| `qc-item-attempt-ended`      | A counted attempt ended; outcomes are final (Q-63: not for a run that does not count, nor `setOutcomes()`). Gap: an unrendered item of a simultaneous part gets none, see `qc-test-part-submitted`.                                                                                       |
| `qc-item-feedback-show`      | Feedback is about to show. `preventDefault()` keeps it hidden so you can show it.                                                                                                                                                                                                         | `{ kind, identifier, outcomeIdentifier, element, item }` | yes        | exists                                              |
| `qc-item-feedback-hidden`    | Feedback that was shown is hidden again, also feedback you took over: take it away then. Not when the item leaves the page: clear on `qc-test-navigation-started`.                                                                                                                        | same                                                     | no         | exists                                              |
| `qc-item-answer-key-shown`   | The answer key has rendered (`showCorrectResponse`, or after scoring). Decorate it here.                                                                                                                                                                                                  | `{ item, elements }`                                     | no         | new                                                 |
| `qc-item-correction-shown`   | The candidate's verdicts have rendered (`showCandidateCorrection`, or after scoring).                                                                                                                                                                                                     | `{ item, elements }`                                     | no         | new                                                 |
| `qc-item-rubric-place`       | A rubric block is about to be placed. `preventDefault()` keeps it where it is.                                                                                                                                                                                                            | `{ className, element }`                                 | yes        | exists                                              |
| `qc-item-stimulus-place`     | A stimulus (`qti-assessment-stimulus-ref`) is about to be loaded into its item, once per reference. `preventDefault()` and place the text yourself; the test does not wait for it.                                                                                                        | `{ identifier, href, element, item }`                    | yes        | new (10.0, #573)                                    |
| `qc-test-transform`          | The test XML loaded, before it renders. Change it through `detail.transformer`; `detail.waitUntil(promise)` for async work. Add the listener before the test loads, where you set `src`.                                                                                                  |
| `qc-item-transform`          | An item's XML loaded, before it renders. The same, with `detail.itemRef`.                                                                                                                                                                                                                 |

**Naming.** `qc-<test|item>-<word>`. A notification is past tense (`navigated`, `hidden`). A
cancelable event that asks before something happens is the plain verb (`feedback-show`,
`rubric-place`, `stimulus-place`, `transform`). There is nothing else, except `<test-stamp>`'s `qc-stamp-context-updated`
(see `<test-stamp>`)<!-- decided 2026-11-27 -->.

**Old names.** `qc-feedback-show`, `qc-feedback-hide` and `qc-item-rubric-placement` from the 10.0
prereleases, and every `cito-*` name from 9.x, are neither sent nor handled in 10.0 (Removed in 10.0)<!-- roadmap 5 phase 26 -->.

**Gone from the host API** (they stay internal or fold into the table above):
`qc-test-rendered` (into `qc-test-navigated`), `qc-item-ref-connected` (into `qc-item-rendered`),
`qc-item-outcome-changed` (one per outcome; use `qc-item-outcomes-changed`).

## `<qti-test>` events you send

Hosts call methods. Request events are for **plugins**: elements placed anywhere inside `<qti-test>`
that only see the DOM. A plugin dispatches the request on itself; it bubbles to the test.

| Request                       | Method it stands for             | `detail`                |
| ----------------------------- | -------------------------------- | ----------------------- |
| `qc-test-navigate`            | `navigateTo(type, id)`           | `{ type, id }`          |
| `qc-test-end-attempt`         | `endAttempt(itemId?)`            | `{ itemId? }`           |
| `qc-test-submit`              | `submit()`                       | `{}`                    |
| `qc-test-set-outcomes`        | `setOutcomes(outcomes, itemId?)` | `{ outcomes, itemId? }` |
| `qc-test-switch-view`         | `view = …`                       | `View`                  |
| `qc-test-update-plugin-state` | — (plugins only)                 | `{ plugin, value }`     |
| `qc-test-update-comment`      | — (plugins only)                 | `{ itemId, comment }`   |

`qc-test-update-outcome` became `qc-test-set-outcomes`; the old request is not handled in 10.0<!-- phase 6, phase 26 -->.
`qc-item-set-outcomes` stays: it is the item's own request, which its response processing sends.

## Delivery options

How items and interactions behave: scoring, validation, input limits. The same options exist on
`<qti-test>` and on `<qti-item>`, and the element hands them to everything inside it.

**Attributes are the source of truth.** Each option is an attribute with a camelCase property that
reflects to it, so a value set from script shows in the markup and in devtools. `configContext` is a view
over them, not a second store:

- **Reading** `configContext` returns an object built from the current attributes.
- **Assigning** sets the attributes for the keys you pass; a key set to `undefined` removes its
  attribute; keys you leave out keep their value. `configContext = { disableAtMaxChoices: true }` does not undo
  `validation-display-mode` written in the markup.
- **Items and interactions** read the options through context, built from the attributes. Nothing
  inside reads the attributes directly.

```html
<qti-test src="…" navigate="item" disable-at-max-choices validation-display-mode="none"></qti-test>
```

```js
test.configContext = { disableAtMaxChoices: true, validationDisplayMode: 'none' }; // the same two attributes
```

| Attribute                 | Property / `configContext` key | Values                                   | Default         | What it does                                                                                                                                                                                             | Now                 |
| ------------------------- | ------------------------------ | ---------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `validation-display-mode` | `validationDisplayMode`        | `inline` \| `native` \| `both` \| `none` | `inline`        | Where a validity message shows: under the interaction, as the browser's bubble, both, or not at all. Validity is set either way.                                                                         | attribute (phase 6) |
| `disable-at-max-choices`  | `disableAtMaxChoices`          | boolean                                  | off             | Disable the remaining choices once `max-choices` is reached.                                                                                                                                             | attribute (phase 6) |
| `allow-reorder`           | `allowReorder`                 | `true` \| `false`                        | per interaction | Let a placed chip be dragged to another position in an order or sortable interaction.                                                                                                                    | attribute (phase 6) |
| `inline-choice-autosize`  | `inlineChoiceAutosize`         | `true` \| `false`                        | `true`          | Size an inline choice to its widest option.                                                                                                                                                              | attribute (phase 6) |
| `info-item-category`      | `infoItemCategory`             | category name                            | none            | Items with this category are not numbered as questions. `qti-test` only.                                                                                                                                 | attribute (phase 6) |
| `pci-sandbox`             | `pciSandbox`                   | iframe `sandbox` tokens                  | none            | The `sandbox` attribute of the iframe every portable custom interaction runs in; `allow-scripts` gives it an opaque origin. Read when the frame is created.                                              | attribute (phase 6) |
| `pci-allow`               | `pciAllow`                     | permissions policy                       | none            | The `allow` attribute of that iframe (`microphone; autoplay`).                                                                                                                                           | attribute (phase 6) |
| `timing-save-interval`    | `timingSaveInterval`           | seconds                                  | `10`            | In a test with `qti-time-limits`, save the time spent (`qc-test-state-changed`) this often, besides when the page is hidden; `0` saves only then. A crash loses at most this much time. `qti-test` only. |
| `pause-when-hidden`       | `pauseWhenHidden`              | boolean                                  | off             | In a test with `qti-time-limits`, stop the time while the page is hidden (another tab, a minimised window), as while it is closed. Off, switching tabs does not stop the clock. `qti-test` only.         |

Why each option exists, what QTI says where it departs, and which host asked for it is on the
site page "Delivery options" (`apps/site`, `qti-test/delivery-options`). With no option set, the
core does what QTI says. `configContext.pciIframe` stays as the object over `pci-sandbox` and `pci-allow`.

**Booleans that default to on** take `true` or `false` as their value (`inline-choice-autosize="false"`),
because a bare attribute can only switch something on; their property is `boolean | undefined`, and no
attribute is `undefined` (the interaction decides). The others are plain boolean attributes.

**The corrections package adds its own** to its elements, the same way: `correct-response-mode`
and `solution-display` (`replace`, the default, or
`overlay`: how the solution state shows; 10.x<!-- [show-solution.md](show-solution.md) -->) (its documentation lists them).

## `<qti-item>`: one item on its own

The same shape as `<qti-test>`, one level down: you talk to `<qti-item>`, you place `item-container`
and the item controls inside it, and every item event reaches it. A host that knows one knows the
other: `src`, `state`, `view`, `configContext`, `qtiContext`, `endAttempt()`, `setOutcomes()`, `item`,
`qc-…-state-changed` mean the same thing on both.

```html
<qti-item src="/items/fractions-1.xml">
  <item-container></item-container>
  <item-show-correct-response></item-show-correct-response>
</qti-item>
```

```js
const qtiItem = document.querySelector('qti-item');
qtiItem.state = await load();
qtiItem.addEventListener('qc-item-state-changed', e => save(e.detail));
document.querySelector('#check').onclick = () => qtiItem.endAttempt();
```

### `<qti-item>` properties and attributes

| Property                | Attribute                 | Type                                       | What it is                                                                                                                                 | Now                           |
| ----------------------- | ------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| `src`                   | `src`                     | `string`                                   | URL of the `assessmentItem` XML. Changing it loads another item.                                                                           | built (10.0)                  |
| `xml`                   | —                         | `string`                                   | The item XML itself, when you have it in hand instead of a URL.                                                                            | built (10.0); wins over `src` |
| `state`                 | —                         | `QtiItemState`                             | The candidate's persistable state of this item: responses, outcomes, template values, attempts. Assign it to resume, before or after load. | built (10.0)                  |
| `view`                  | `view`                    | `View` (`candidate`, `scorer`, …)          | Who looks at the item. Shows the matching `[view]` content, such as a scorer's rubric.                                                     | exists                        |
| `configContext`         | —                         | `ConfigContext`                            | The same view over the same option attributes as on `qti-test` (see Delivery options).                                                     | a view since phase 6          |
| `qtiContext`            | —                         | `QtiContext`                               | Candidate, environment and the shuffle `seed` for a first load. On resume the seed in `state` wins.                                        | exists                        |
| `disabled`              | `disabled`                | `boolean`                                  | Locks the item: no input, no focus.                                                                                                        | built (10.0)                  |
| `readonly`              | `readonly`                | `boolean`                                  | Shows the answers, takes no input.                                                                                                         | built (10.0)                  |
| `validationDisplayMode` | `validation-display-mode` | `'inline' \| 'native' \| 'both' \| 'none'` | Where validity messages show (default `inline`).                                                                                           | attribute (phase 6)           |
| `disableAtMaxChoices`   | `disable-at-max-choices`  | `boolean`                                  | Disable the other choices once `max-choices` is reached.                                                                                   | attribute (phase 6)           |
| `allowReorder`          | `allow-reorder`           | `boolean \| undefined`                     | Let placed chips be reordered (default per interaction).                                                                                   | attribute (phase 6)           |
| `inlineChoiceAutosize`  | `inline-choice-autosize`  | `boolean \| undefined`                     | Size an inline choice to its widest option (default `true`).                                                                               | attribute (phase 6)           |
| `pciSandbox`            | `pci-sandbox`             | `string`                                   | The `sandbox` attribute of every PCI iframe.                                                                                               | attribute (phase 6)           |
| `pciAllow`              | `pci-allow`               | `string`                                   | The `allow` attribute of every PCI iframe.                                                                                                 | attribute (phase 6)           |

The rows from `validationDisplayMode` down are the delivery options, the same as on `qti-test` (see
Delivery options).

`QtiItemState` (from `@qti-components/base`) is one item's state, in a test (`state.test.items`) and
on a `qti-item` alike: `{ identifier, variables, state?, comment?, pendingOutcomes?, seed? }`,
variables typed `response` / `outcome` / `template` / `context`, `state` the per-interaction state
such as a PCI's, `comment` the candidate's under `allow-comment`, `pendingOutcomes` the outcomes held
in a simultaneous part until it is submitted<!-- [host-api-decisions.md](host-api-decisions.md) →
Decided "A simultaneous part is a paper exam" -->, `seed` the seed a `qti-item` shuffled the choices
with (a test keeps its seed in `session.seed`). An item stored from a test restores into a `qti-item`
and back without conversion: the `qti-item` keeps reporting the item-ref identifier it was saved under. `xml` wins over `src` when both are set.

### `<qti-item>` methods

| Method                          | Returns                          | What it does                                                                                                                     | Now                          |
| ------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `endAttempt()`                  | `boolean`                        | End the attempt as QTI defines it (§2.5): `numAttempts` + 1, response processing, feedback. `false` without response processing. | built (10.0)                 |
| `setOutcomes(outcomes)`         | `void`                           | Apply scores from a backend or a human scorer.                                                                                   | exists (phase 6)             |
| `getOutcome(identifier)`        | `OutcomeVariable`                | One outcome.                                                                                                                     | built (10.0)                 |
| `reset()`                       | `void`                           | Back to the declared defaults: responses, outcomes, attempts. Template values stay.                                              | built (10.0)                 |
| `showCorrectResponse(show)`     | `void`                           | Show the answer key. Added by `@qti-components/corrections`, on the elements it registers; the core does not know it.            | exists (corrections package) |
| `showCandidateCorrection(show)` | `void`                           | Mark the candidate's answers right or wrong. Added by `@qti-components/corrections`.                                             | exists (corrections package) |
| `item` (getter)                 | `QtiAssessmentItem \| undefined` | The rendered item: the same handle `qti-test.item(id)` returns.                                                                  | built (10.0)                 |

A standalone item has no `showSolution`: QTI's solution state follows `show-solution` on a
`qti-item-session-control`, which exists only in a test<!-- decided 2026-12-18, roadmap 5 phase 8 -->.

### `<qti-item>` events you listen to

The item events from the `<qti-test>` table, plus the ones a standalone item needs. Inside a test
they reach `<qti-test>`; on their own they reach `<qti-item>`.

| Event                      | When                                                                                                                | `detail`                                                 | Cancelable | Now                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `qc-item-loaded`           | The item XML is parsed; declarations are known.                                                                     | `{ identifier }`                                         | no         | built (10.0); sent by the item                                     |
| `qc-item-load-failed`      | The XML could not be loaded or parsed.                                                                              | `{ src, message }`                                       | no         | built (10.0)                                                       |
| `qc-item-rendered`         | The item is in the page. Decorate it here; read the ref id in a microtask.                                          | `QtiAssessmentItem`                                      | no         | exists                                                             |
| `qc-item-state-changed`    | `state` changed. The one event to persist on.                                                                       | `QtiItemState`                                           | no         | built (10.0); sent by the item                                     |
| `qc-item-response-changed` | The candidate changed an answer.                                                                                    | `{ item, responseIdentifier, response }`                 | no         | exists                                                             |
| `qc-item-attempt-ended`    | A counted attempt ended; its outcomes are final. Not for `setOutcomes()`, nor for a run that does not count (Q-63). | `{ item, numAttempts, completionStatus }`                | no         | exists (10.0; see the gap below the table)                         |
| `qc-item-outcomes-changed` | Scoring applied outcomes, with their final values.                                                                  | `{ item, outcomes }`                                     | no         | exists                                                             |
| `qc-item-feedback-show`    | Feedback is about to show; `preventDefault()` keeps it hidden.                                                      | `{ kind, identifier, outcomeIdentifier, element, item }` | yes        | exists                                                             |
| `qc-item-feedback-hidden`  | Feedback that was shown is hidden again, also feedback you took over. Not when the item leaves the page.            | same                                                     | no         | exists                                                             |
| `qc-item-answer-key-shown` | The answer key has rendered (`showCorrectResponse`, or after scoring). Decorate it here.                            | `{ item, elements }`                                     | no         | new                                                                |
| `qc-item-correction-shown` | The candidate's verdicts have rendered (`showCandidateCorrection`, or after scoring).                               | `{ item, elements }`                                     | no         | new                                                                |
| `qc-item-rubric-place`     | A rubric block is about to be placed; `preventDefault()` keeps it.                                                  | `{ className, element }`                                 | yes        | exists                                                             |
| `qc-item-stimulus-place`   | A stimulus is about to be loaded into the item; `preventDefault()` and place it yourself.                           | `{ identifier, href, element, item }`                    | yes        | new (10.0, #573); replaces `qti-assessment-stimulus-ref-connected` |
| `qc-item-transform`        | The item XML loaded, before it renders; change it through `detail.transformer`, `waitUntil` for async work.         | `{ transformer, itemRef?, waitUntil }`                   | no         | built (10.0); `qti-test` sends it too                              |

`qc-item-loaded`, `qc-item-state-changed` and `qc-item-attempt-ended` are sent inside a test too; there
`qc-test-state-changed` still carries the whole test.

`qc-item-attempt-ended` is sent once per counted attempt, by the item that ended it. Known gap: an item
of a simultaneous part that was never rendered gets none; `qc-test-part-submitted` (`{ testPart, items }`)
covers it.

### `<qti-item>` events you send

For item plugins, the controls placed inside `<qti-item>` (`item-show-correct-response`,
`item-show-candidate-correction`, `item-correct-response-mode`). Hosts call the methods. The two
answer-key requests are the corrections package's: its `<qti-item>` handles them.

| Request                             | Method it stands for            | `detail`          | Now                                         |
| ----------------------------------- | ------------------------------- | ----------------- | ------------------------------------------- |
| `qc-item-end-attempt`               | `endAttempt()`                  | `{}`              | built (10.0)                                |
| `qc-item-set-outcomes`              | `setOutcomes(outcomes)`         | `{ outcomes }`    | built (10.0): from a plugin beside the item |
| `qc-item-switch-view`               | `view = …`                      | `{ view }`        | built (10.0)                                |
| `qc-item-show-correct-response`     | `showCorrectResponse(show)`     | `{ show, mode? }` | built (10.0), corrections                   |
| `qc-item-show-candidate-correction` | `showCandidateCorrection(show)` | `{ show }`        | built (10.0), corrections                   |

The item plugins are ours. They read `computedItemContext`, which `<qti-item>` provides; it is
internal (`@qti-components/base/internal`), not host API.

## Hooks

A hook is a point where you step into our process: change what we are about to render, stop it and
take over, or decorate what we just rendered. Methods are commands; notifications only report; hooks
are the third kind. Everything on this list is also in the tables of properties and events; this chapter groups it.

**Which form a hook takes:**

- It **changes what we are about to do** (the XML before render): an event named with the plain verb
  (`qc-item-transform`), whose `detail` holds what to change; every listener changes it in place, and
  `detail.waitUntil(promise)` makes us wait for async work. Listeners add up; there is nothing to
  cancel.
- It **replaces what we do** (backend scoring<!-- , phase 21 -->): a cancelable event, with `preventDefault()`
  and `detail.respondWith(promise)`; one listener answers.
- It may **stop us**: a cancelable event, named with the plain verb (`feedback-show`).
- It lets you **decorate after we render**: a notification event, past tense (`rendered`, `shown`).
- It **injects markup or CSS**: a `<template>` child.

| Hook                                                       | Kind              | When                                   | What you can do                                                                                       |
| ---------------------------------------------------------- | ----------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `qc-test-transform`                                        | event + waitUntil | the test XML loaded, before render     | Change the test XML.                                                                                  |
| `qc-item-transform`                                        | event + waitUntil | each item's XML loaded, before render  | Change the item XML; with `extendElementName`, render your own subclass of one of our elements.       |
| `qc-item-stimulus-place`                                   | cancelable event  | a stimulus is about to load            | Place it yourself: `detail.element.updateStimulusRef(target)`, once per `href`<!-- (#573) -->.        |
| `qc-item-feedback-show`                                    | cancelable event  | feedback is about to show              | Stop it and show the content yourself.                                                                |
| `qc-item-rubric-place`                                     | cancelable event  | a rubric block is about to move        | Keep it where it is.                                                                                  |
| `qc-item-rendered` (and `qc-test-navigated`'s `items`)     | event             | an item is in the page                 | Decorate or annotate the item, once per render.                                                       |
| `qc-item-answer-key-shown`                                 | event             | the answer key has rendered            | Decorate the answer key: a heading, an icon.                                                          |
| `qc-item-correction-shown`                                 | event             | the candidate's verdicts have rendered | Decorate the verdicts.                                                                                |
| `<template item-ref>` in `qti-test`                        | template          | each item renders                      | Your markup per item, with the fields in "`<template item-ref>` in `<qti-test>`".                     |
| `<template><style>` in `test-container` / `item-container` | template          | the container's shadow root is created | Our sheets that must reach inside it, such as `corrections-css` (see Styling).                        |
| `qc-item-attempt-ended`                                    | event             | an attempt ended, outcomes are final   | Act on the result: switch the view, show the answer key, log the attempt.                             |
| the requests (`qc-test-*`, `qc-item-*` you send)           | cancelable event  | one of our plugins asks for an action  | `preventDefault()` and do it yourself: ask before `qc-test-submit`. Not built yet<!-- (phase 21) -->. |

Not hooks: `qc-test-state-changed`, `qc-item-response-changed` and `qc-item-outcomes-changed` report
only; a method you call yourself sends no request; subclassing `Interaction` or `QtiFeedback` is
Extending. There is deliberately no hook that puts markup inside an interaction's shadow root: what a
host wants there is a token (a `--qc-*` icon) or belongs next to the interaction.

**After an attempt: `qc-item-attempt-ended`** (replaces `<test-check-item>`<!-- , 2026-10-28 -->). The
removed `<test-check-item>` ended the attempt of the item on screen and then switched the test to the
`scorer` view, with none of the guards `<test-end-attempt>` has, and it switched before the outcomes
were final. A host that wants that behaviour listens for the end of the attempt instead:

```js
// After every ended attempt, show the scorer's view (rubrics, answer key).
qtiTest.addEventListener('qc-item-attempt-ended', () => {
  qtiTest.view = 'scorer';
});
```

It covers every way a counted attempt ends: `<test-end-attempt>`, a QTI end-attempt interaction,
`processResponse()` from script, Next in a linear part and `submit()` of a simultaneous part. It runs
once the outcomes are final, and not for a run that does not count (`processResponse(false)`, a
`count-attempt="false"` button<!-- ; Q-63 -->) or for `setOutcomes()`. With `auto-score-items` every change is
an attempt, so the example above switches to the scorer's view on the first click: listen for it only
where that is wanted. A host never listens to the internal `qti-item-context-updated` for this.
An item of a simultaneous part that was never rendered gets none<!-- (see the gap under the table) -->.

Stopping a navigation ("you have unanswered questions") is `preventDefault()` on the
`qc-test-navigate` request a plugin sends<!-- (decided 2026-12-10, "The request events are the hooks") -->;
a cancelable `qc-test-navigation-started` is not needed.

### Checked against Kennisnet

Every place Kennisnet patches our DOM today, read from `projects/shared/src/lib/qti` and
`projects/player` (not run), and what replaces it:

| Kennisnet today                                                            | How                                                                                                                           | With this API                                                                                          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Own CSS for the test                                                       | appends a `<style>` to `test-container`'s shadow root (`player.ts:189-226`)                                                   | tokens on `qti-test`; `<template><style>` only for `corrections-css`                                   |
| Modal feedback as a Bootstrap modal                                        | `extendElementName('qti-modal-feedback', 'custom')` and a subclass                                                            | still works; simpler: cancel `qc-item-feedback-show` (today `qc-feedback-show`) and open its own modal |
| Delivery options                                                           | writes `configContext` once the shadow root exists (`qti-test.ts`)                                                            | attributes on `qti-test`                                                                               |
| Font Awesome drag handle on chips                                          | inserts an `<i>` into each chip (`draggables.ts`)                                                                             | `--qc-icon-drag`; no markup                                                                            |
| Verdict classes and check / cross / minus icons on chips and extended text | reads `internals.states`, adds classes, injects icons (`draggables.ts`, `qti-extended-text-interaction.ts`)                   | the verdict tokens (`--qc-color-success`, `-warning`, `-error`); icons in `qc-item-correction-shown`   |
| Select-point marker drawn as a pin with a verdict icon                     | one MutationObserver per interaction inside its shadow root (`select-point-interaction.ts`)                                   | `--qc-icon-marker` and the verdict tokens; a pin per verdict needs icon inputs (open)                  |
| "Juiste antwoord" heading above the answer key                             | inserts an `<h2>` (`response-heading.ts`)                                                                                     | add it in `qc-item-answer-key-shown`                                                                   |
| Usage text next to every select-point interaction                          | inserts a `div.select-point-info` after it (`select-point-interaction.ts:77-85`)                                              | add it in `qc-item-rendered`: the text never changes, so once per render is enough (below)             |
| Re-run all of the above when scoring reveals verdicts                      | an Angular effect on its store plus a timed rescan, because verdicts change states without adding nodes (`test-container.ts`) | gone: `qc-item-answer-key-shown` and `qc-item-correction-shown` say when                               |

With these, Kennisnet's MutationObservers (on `qti-test`, `test-navigation`, `test-container` and each
select-point interaction) can all go. What stays open is the verdict-specific marker icon for select
point.

The usage text, for example:

```js
test.addEventListener('qc-item-rendered', e => {
  e.detail.item.querySelectorAll('qti-select-point-interaction').forEach(addInfoMessage);
});
```

The text lands next to the interaction, in the item's content, never inside our shadow root.

## Placement elements

`test-container` and `item-container` render the test or item in their shadow root. You place them;
you do not talk to them. They keep one property and one slot:

| Member                             | What it is                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `customElementRegistry` (property) | A scoped registry for the shadow root. Set it before the element connects. |
| `<template><style>` (child)        | Our sheets (`corrections-css`), adopted into the shadow root (Styling).    |

## `<template item-ref>` in `<qti-test>`

A `<template item-ref>` child of `<qti-test>` is your markup around every item: each
`qti-assessment-item-ref` renders it instead of the bare item, and again whenever the test changes.
It is what a page needs when a whole section shows at once (`navigate="section"`): a stamp's
`activeItem` cannot say which of the questions on screen a number or a mark belongs to. A template
may rely on:

| Member       | What it is                                                                                                                                                     |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `xmlDoc`     | The item. The template places it itself (`{{ xmlDoc }}`); a template without it renders no item.                                                               |
| `identifier` | The item instance: the item-ref identifier, `#2` for a `with-replacement` clone; the same as `item.instance`.                                                  |
| `item`       | This item, with the fields of a stamp item (`StampItem`, see `<test-stamp>`): `{{ item.index }}` is its question number. Unset until the test has computed it. |

Other keys in the template's data (`href`, `category`, `itemRef`, and the keys of `item` that
`StampItem` does not list) are kept but not part of this contract.

## `<test-stamp>` (`@qti-components/extended`)

`<test-stamp>` renders its `<template>` child again on every change, with a flat view of the test
part the candidate is in (`StampContext`). A template, or a host listening to the event, may rely on:

| Member                     | What it is                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<template>` (child)       | What it renders, with the view above as its data (`{{ … }}`, `repeat`, `if`).                                                                                             |
| `debug` (attribute)        | Prints the whole view above the template, for building one.                                                                                                               |
| `view`                     | Who is looking: `candidate`, `scorer`, …                                                                                                                                  |
| `test.title`               | The test's title.                                                                                                                                                         |
| `test.plugins`             | What test plugins keep, by plugin name (`test.plugins.bookmarks`, `test.plugins.zoom`).                                                                                   |
| `activeTestpart.items`     | Every item of the part once, in the order the candidate takes them, with the fields below.                                                                                |
| `activeTestpart.sections`  | Every section of the part once, flat, a section before its subsections: `identifier`, `title`, `visible`, `active`, `completed`, `parentId`, `depth` and its own `items`. |
| `activeTestpart.submitted` | The part was handed in: `submit()` (both submission modes), or a time limit on a simultaneous part. `false` until then. Read it, not `numAttempts`<!-- Q-64 -->.          |
| `activeItem`               | The item the candidate is on, the same shape; `{}` when a whole section is shown.                                                                                         |
| `StampContext` (type)      | The view's type, with `StampItem` and `StampSection`; from `@qti-components/extended`.                                                                                    |
| `qc-stamp-context-updated` | Sent after every update, `detail` the view; bubbles, not composed.                                                                                                        |

The fields of an item (`StampItem`), in `activeTestpart.items`, a section's `items` and
`activeItem`<!-- decided 2026-12-10 --> (a template decides what to show from them):

| Field                        | What it is                                                                                                                                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index`                      | Its question number in document order; `null` for an info item (`info-item-category`).                                                                                                                                                                         |
| `active`                     | The candidate is on it.                                                                                                                                                                                                                                        |
| `instance`                   | The item-ref instance (`#2` for a clone), for `<test-item-link item-id>`.                                                                                                                                                                                      |
| `data`                       | The host's own fields from `itemData`.                                                                                                                                                                                                                         |
| `title`                      | The item's title.                                                                                                                                                                                                                                              |
| `categories`                 | The item-ref's `category` values.                                                                                                                                                                                                                              |
| `numAttempts`                | Attempts ended so far.                                                                                                                                                                                                                                         |
| `sessionControl.maxAttempts` | The attempts allowed, resolved from its `qti-item-session-control`; `0` is unlimited.                                                                                                                                                                          |
| `valid`                      | Its responses meet the interactions' constraints. An empty one does, unless the item sets a minimum.                                                                                                                                                           |
| `isDefaultResponse`          | Every response still has its default or is empty (again): the candidate has not answered.                                                                                                                                                                      |
| `changed`                    | An answer changed since the last ended attempt, or before the first: not scored yet. Stays `true` when the same answer is put back. Saved in `state`<!-- Q-78 -->.                                                                                             |
| `hasCorrectResponse`         | A response declaration has a correct response or a mapping: something to mark against. Unset until fetched.                                                                                                                                                    |
| `score`                      | `SCORE`; `null` before it is set.                                                                                                                                                                                                                              |
| `maxScore`                   | `MAXSCORE`; `null` when the item declares none.                                                                                                                                                                                                                |
| `optimal`                    | The last ended attempt reached the best achievable outcome (`SCORE` = `MAXSCORE`, or the correct response).                                                                                                                                                    |
| `done`                       | The item session is closed, or in review or solution; never decided by the score.                                                                                                                                                                              |
| `completionStatus`           | QTI's `completionStatus`: `not_attempted` until the candidate opens the item, then `unknown`, `incomplete` or `completed`.                                                                                                                                     |
| `externalScored`             | Who scores the item, from `external-scored` on its `SCORE`: `human`, `externalMachine`, or `null` (it scores itself). Unset until fetched.                                                                                                                     |
| `graded`                     | An externally scored item: `true` once `setOutcomes` set its `SCORE`, `false` while it still has to be, also after the answer changed or another attempt ended. Unset for an item that scores itself, and for one never opened. Saved in `state`<!-- Q-78 -->. |

Other keys in the view (`activeSection`, the part's `identifier`, `navigationMode`,
`submissionMode` and `active`, and `test.identifier`) are kept but not part of this contract.

The links a template stamps (from `@qti-components/extended`; a click sends `qc-test-navigate`, so a
host needs no script of its own):

| Element                              | What it does                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `<test-item-link item-id="…">`       | Goes to that item instance: `item-id="{{ item.instance }}"` in a repeat over `activeTestpart.items`.   |
| `<test-section-link section-id="…">` | Goes to that section: `section-id="{{ item.identifier }}"` in a repeat over `activeTestpart.sections`. |

## `<test-lock>` (`@qti-components/extended`)

`<test-lock>` locks the test when the candidate leaves the page. Its attributes, events and parts
are on the element's documentation; a host calls one method on it:

| Member     | What it is                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `unlock()` | Unlocks the test whatever the code, for a host that unlocks from its own screen (a proctor's action elsewhere). Sends `unlock` when it was locked. |

## Test plugins

The controls a host places inside `<test-navigation>`: every element qti-player places is
public<!-- decided 2026-12-10 -->. Each acts on the test through a request, which you may stop (Hooks). Their other
attributes are on the element's documentation; a host relies on these. The ones from
`@qti-components/extended` are imported with `@citolab/qti-components/extended`, which registers them
all<!-- host-api-decisions.md → Decided, 2026-12-12 -->:

| Member                               | From                          | What it is                                                                                                      |
| ------------------------------------ | ----------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `<test-end-attempt>`                 | `@qti-components/test`        | Ends the attempt on the item on screen (`qc-test-end-attempt`).                                                 |
| `<test-submit>`                      | `@qti-components/test`        | Submits the test (`qc-test-submit`).                                                                            |
| `<test-feedback>`                    | `@qti-components/test`        | Shows the test feedback that applies where it is placed; hidden while none does.                                |
| `access`                             | its attribute                 | `atEnd` (default): after `submit()`; `during`: after each outcome processing run.                               |
| `<test-bookmark>`                    | `@qti-components/extended`    | Marks the item on screen; the marks are in `state` (`session.plugins.bookmarks`).                               |
| `<test-item-link>`                   | `@qti-components/extended`    | Goes to an item, from a stamp template (see `<test-stamp>`).                                                    |
| `disabled`                           | its attribute                 | Reflected: a click does not go to the item (`?disabled` in a template).                                         |
| `<test-view-toggle>`                 | `@qti-components/extended`    | Switches `view` between candidate and scorer (`qc-test-switch-view`).                                           |
| `<test-zoom-in>`                     | `@qti-components/extended`    | Zooms the items in.                                                                                             |
| `<test-zoom-out>`                    | `@qti-components/extended`    | Zooms them out.                                                                                                 |
| `<test-zoom-reset>`                  | `@qti-components/extended`    | Back to the normal size.                                                                                        |
| `<test-character-sheet>`             | `@qti-components/extended`    | A sheet of characters the candidate can type into a text field.                                                 |
| `characters`                         | its attribute                 | The characters it offers, separated by spaces.                                                                  |
| `<test-feature-support-check>`       | `@qti-components/extended`    | Banner when the browser lacks what a test needs; slots `unsupported`, `limited`.                                |
| `status`                             | its attribute                 | Reflected, set by the check: `supported`, `limited` or `unsupported`.                                           |
| `missing`                            | its property                  | The missing features (`id`, `label`, `level`), required first.                                                  |
| `<test-scoring-buttons>`             | `@qti-components/extended`    | Lets a scorer give the item on screen its score. Its template reads `scores`, `score`, `disabled` and `graded`. |
| `<test-scoring-feedback>`            | `@qti-components/extended`    | Says how the item on screen scored, in the texts below.                                                         |
| `data-text-correct`                  | its attribute                 | The text for a correct answer.                                                                                  |
| `data-text-incorrect`                | its attribute                 | For an incorrect answer.                                                                                        |
| `data-text-no-response`              | its attribute                 | When the candidate gave no answer.                                                                              |
| `data-informational`                 | its attribute                 | For an item that earns no points.                                                                               |
| `data-score-unknown`                 | its attribute                 | When the score is not known yet (hand-scored).                                                                  |
| `data-in-progress`                   | its attribute                 | While the score is being worked out.                                                                            |
| `<test-show-correct-response>`       | `@qti-components/corrections` | Shows or hides the answer key of the item on screen.                                                            |
| `show-correct-text`                  | its attribute                 | Its label while the key is hidden.                                                                              |
| `hide-correct-text`                  | its attribute                 | Its label while the key is shown.                                                                               |
| `no-correct-response-text`           | its attribute                 | Its label when the item has no correct response.                                                                |
| `--button-selected-background-color` | its slots                     | The box and label while the key is shown.                                                                       |

The component token `--qc-color-bookmark` (on `<test-bookmark>`) is decided, not built<!-- CONTRACT §8 -->.
`<test-character-sheet>` has no width token: its sheet is `20em` wide, so `font-size` on the element
scales it<!-- 2026-12-14 -->.

## Styling

What you style with, nothing else: the design tokens (qti-theme `CONTRACT.md` §8, §11).

1. **`--qc-*` variables** on `:root`, or on any element with `data-qti-theme` for a subtree. The
   tables below are all of them; the 9.x `--cito-*` names are not read. Most hosts
   need nothing else.
2. **The `--button-*` slots** on the `test-*` controls and plugins<!-- decided 2026-12-08 --> (below):
   `--button-size`, `--button-color`, `--button-background-color`, `--button-border-color`,
   `--button-border-radius`, `--button-hover-background-color`, `--button-active-background-color`,
   `--button-selected-color`, `--button-selected-background-color`, `--button-primary-color`,
   `--button-primary-background-color`, `--button-primary-hover-background-color` and
   `--button-primary-active-background-color`; the 9.x `--test-button-*` names are not read. The box
   (below)<!-- 2026-12-14 -->: `--button-padding-inline`,
   `--button-border-width`, `--button-min-inline-size`, and on the `test-*` controls only, where their
   content sits, `--button-justify-content` and `--button-gap`.
3. **Component tokens** an element documents with `@cssprop` (`--qc-color-bookmark` on
   `<test-bookmark>`; decided, not built).
4. **Inherited CSS properties** on `qti-test` or `qti-item`: `font-size` (fields and buttons follow
   it), `font-family` through `--qc-font-family`, and `color-scheme` for light and dark.
5. **QTI element names and the QTI shared vocabulary classes.** `qti-assessment-item-ref`,
   `qti-item-body`, `qti-feedback-block`, `qti-rubric-block`, and the `qti-*` classes an item's XML
   carries (`.qti-well`, `.qti-layout-row`, …): the item's content and 1EdTech's names, so they do
   not change with us. Classes an author invents are the author's. Not an interaction's own box:
   that is ours.
6. **The correction paint is not in the theme.** A host that shows corrections puts the corrections
   package's sheet in a `<template><style>` inside `test-container` or `item-container`, which it
   adopts into its shadow root: `@citolab/qti-components/corrections-css` is it as a string
   (`/corrections.css` as a file). Without it corrections work, unpainted.

Not host API<!-- decided 2026-12-10, "Hosts style with tokens only" -->: `::part()` and `:state()`, which
are ours<!-- CONTRACT §3 -->; selectors on our tags; `--qti-*` variables; class names and structure inside
our shadow roots; the theme's layers, `@layer qti-components.interactions.brand` included. When a
host needs a look the tokens cannot give, that is a missing token: ask for it. It comes as a new
input, a sheet or a component token<!-- CONTRACT §8 -->, never by making a `--qti-*` or a part public.

### What we promise

| Kind of change                                                                                     | Released as                                                    |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Rename or remove a `--qc-*` input, a `--button-*` slot or a component token; change what one means | Major, with a migration note naming the new one; no alias      |
| Stop reaching a QTI element or vocabulary class                                                    | Major                                                          |
| A new `--qc-*` input, slot or component token                                                      | Minor                                                          |
| A different default look (a tier-2 value, a default shadow, spacing)                               | Minor, named under "Look" in the changeset; VRT baselines move |
| Paint that was wrong (a state not painted, a token not read)                                       | Patch                                                          |

Always true, in every release:

- **States paint, they never lay out.** Checking, dragging, a verdict or the answer key changes
  colour, border and shadow, never a box's size or place<!-- CONTRACT §7 -->.
- **The components work without the theme.** Load no `item.css` and every interaction is still laid
  out and usable; only the paint is gone.
- **A token you set wins** over the theme's default, on `:root` or on a `data-qti-theme` subtree.
- **Light and dark follow `color-scheme`**, and `prefers-reduced-motion` turns motion off.

Not promised: the exact pixels of the default look, parts and states, the specificity of our own
rules, `--qti-*`, our layers and mixins, and anything inside a shadow root.

**States of the host elements.** `qti-test` and `qti-item` carry `:state(loading)` while the test
or an item loads, so a loading indicator needs CSS only (it replaces the never-set
`navItemLoading` / `navTestLoading`)<!-- #243; Kennisnet and CitoTestUit use it. Open: the one `:state()` a
host may still select under tokens only, or internal with a `qc-test-navigation-started` /
`qc-test-navigated` pair to drive a host's own indicator. -->.

### `--qc-*` variables

Set the core groups for a complete brand; the optional ones only when the brand needs that detail.
"light / dark" means the default follows `color-scheme`.

**Surface**

| Variable                  | What it sets                   | Default                 |
| ------------------------- | ------------------------------ | ----------------------- |
| `--qc-color-base-100`     | Background of items and fields | white / near black      |
| `--qc-color-base-content` | Text on that background        | near black / near white |

**Brand**

| Variable                     | What it sets                                  | Default                 |
| ---------------------------- | --------------------------------------------- | ----------------------- |
| `--qc-color-primary`         | Selected choices, primary buttons, focus ring | near black / near white |
| `--qc-color-primary-content` | Text on primary                               | white / near black      |
| `--qc-color-neutral`         | Neutral buttons and controls                  | near black / near white |
| `--qc-color-neutral-content` | Text on neutral                               | white / near black      |
| `--qc-color-chip`            | Background of a drag chip                     | `--qc-color-base-100`   |
| `--qc-color-chip-content`    | Text on a chip                                | inherited               |

**Verdicts**

| Variable             | What it sets                              | Default |
| -------------------- | ----------------------------------------- | ------- |
| `--qc-color-info`    | The answer key                            | blue    |
| `--qc-color-success` | A correct answer                          | green   |
| `--qc-color-warning` | A partly correct answer                   | amber   |
| `--qc-color-error`   | An incorrect answer, a validation message | red     |

**Shape**

| Variable               | What it sets                                             | Default             |
| ---------------------- | -------------------------------------------------------- | ------------------- |
| `--qc-radius-field`    | Corners of fields and buttons                            | `0.2rem`            |
| `--qc-radius-selector` | Corners of chips, checkboxes, hottext and small controls | `--qc-radius-field` |
| `--qc-radius-box`      | Corners of drop zones, banks and panels                  | `--qc-radius-field` |
| `--qc-border-width`    | Every border                                             | `1px`               |
| `--qc-border-style`    | Every border's style (`solid`, `dotted`, …)              | `solid`             |

**Size and rhythm**

| Variable             | What it sets                                            | Default    |
| -------------------- | ------------------------------------------------------- | ---------- |
| `--qc-spacing`       | The spacing unit; gaps and paddings derive from it      | `0.5rem`   |
| `--qc-size-selector` | Checkbox and radio size: the control is four times this | `0.25em`   |
| `--qc-size-field`    | Vertical padding inside inline fields                   | `0.125rem` |
| `--qc-line-height`   | Line height inside fields                               | `1.5`      |

**Type**

| Variable                   | What it sets   | Default            |
| -------------------------- | -------------- | ------------------ |
| `--qc-font-family`         | Reading text   | the page's font    |
| `--qc-font-family-heading` | Headings h1–h6 | `--qc-font-family` |

**Feel**

| Variable      | What it sets                                                       | Default |
| ------------- | ------------------------------------------------------------------ | ------- |
| `--qc-depth`  | Shadow strength, `0` (flat) to `1`                                 | `0`     |
| `--qc-motion` | Animation, `0` (off) to `1`; `prefers-reduced-motion` turns it off | `1`     |

**Optional: edges and focus**

| Variable            | What it sets                   | Default                                |
| ------------------- | ------------------------------ | -------------------------------------- |
| `--qc-color-border` | Every edge in one brand colour | text mixed 45% into the background     |
| `--qc-color-focus`  | The focus ring                 | `--qc-color-primary` if set, else blue |

**Optional: drag and drop**

| Variable                 | What it sets                           | Default                          |
| ------------------------ | -------------------------------------- | -------------------------------- |
| `--qc-color-chip-border` | A chip's edge                          | the component border             |
| `--qc-shadow-chip`       | A chip's shadow at rest                | a line under it, by `--qc-depth` |
| `--qc-icon-drag`         | The drag handle's icon, a `url()` mask | three dots                       |
| `--qc-size-drag-icon`    | The handle's width                     | `0.25em`                         |
| `--qc-color-drag-icon`   | The handle's colour                    | `currentColor`                   |

**Optional: select point**

| Variable             | What it sets                                       | Default   |
| -------------------- | -------------------------------------------------- | --------- |
| `--qc-icon-marker`   | The marker's icon, a `url()`                       | a map pin |
| `--qc-marker-anchor` | Where the icon sits on the point (vertical offset) | `-100%`   |

**Optional: feedback**

Set on the page, or on one `qti-feedback-block`, `qti-feedback-inline` or `qti-modal-feedback`
through the item's own class, for a look per verdict.

| Variable                     | What it sets                                    | Default                 |
| ---------------------------- | ----------------------------------------------- | ----------------------- |
| `--qc-color-feedback`        | The fill of feedback                            | the bubble's light grey |
| `--qc-color-feedback-accent` | A bar on the start side, in this colour         | no bar                  |
| `--qc-shadow-feedback`       | The shadow under feedback; `none` for no shadow | a hard line below it    |

Plus `color-scheme` (a CSS property, not a variable): every light / dark default follows it.

## Extending

| You want to                           | Use                                                                                                                               |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| change item or test XML before render | `postLoadTransformCallback`, `postLoadTestTransformCallback`, `transformer.extendElementName`                                     |
| write your own interaction            | subclass `Interaction` from `@citolab/qti-components/qti-base` (guide: Extending interactions)                                    |
| replace feedback rendering            | subclass `QtiFeedback`, or cancel `qc-item-feedback-show`                                                                         |
| add a review or stats view            | subclass a `Qti*Interaction` or `Qti*InteractionCorrection` class                                                                 |
| build a navigation or overview        | `<test-stamp>` with a template; or read `qti-test.computedContext` (not built yet) with the functions from `@qti-components/test` |
| render a per-item template            | `<template item-ref>` inside `qti-test`                                                                                           |

Writing a plugin element of your own, one that consumes `computedContext` or `computedItemContext`
as a Lit context and sends requests, is not supported<!-- decided 2026-12-10 -->: the plugins are ours,
and a host places them. A host sets the test, session, config and QTI contexts through the properties
of `<qti-test>`.

## Types and helpers

Hosts also import these by name. They are public: within a major they keep working as described
here, and changing one needs a migration note<!-- found by reading what the hosts import, 2026-12-07 -->.
A package's root entry exports only what the host API lists<!-- 2026-12-07, roadmap 5 phase 10 -->, and its
`exports` map names every entry point, with no `./*` into `dist`<!-- 2026-12-07 -->. Internals other
packages of ours share are in `<package>/internal`, which carries no compatibility promise: a host
that imports from it can break in any release. `@qti-components/utilities` has no public names and
is internal as a whole.

**Element classes are public as types.** Every element class (`QtiTest`, `TestContainer`,
`QtiAssessmentItemRef`, `QtiRubricBlock`, a `Qti*Interaction`, …) stays exported, so a host can type
a ref, a cast or an event detail with it, and `HTMLElementTagNameMap` and the JSX types can name
it. The class name is public; of its members, only the ones the host API lists are. The rest are
internal, though TypeScript shows them and they carry no tag. Subclassing is supported only for the classes under
Extending; `qti-test` is not one of them. The base classes elements share (`QtiRule`,
`QtiConditionBase`, `QtiConditionIfBase`, `QtiConditionBranchBase`, `QtiConditionElseBase`,
`TestZoomControl`, `TtsButtonBase`) are exported as types only, the same way, and are not for
subclassing.

### Helpers

| Name                                                                                                                            | From                                                  | What it is                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `qtiTransformItem()`, `qtiTransformTest()`                                                                                      | `@qti-components/transformers`                        | The chainable item and test XML transformers, for use outside the transform callbacks.                                                                                   |
| `transformItemApi`, `transformTestApi`                                                                                          | `@qti-components/transformers`                        | Their types: what the `postLoadTransformCallback` and `postLoadTestTransformCallback` receive.                                                                           |
| `getManifestInfo(url)`, `ManifestInfo`                                                                                          | `@qti-components/loader`                              | Reads an `imsmanifest.xml`: the test and its items.                                                                                                                      |
| `configurePci()` on `transformItemApi`, `ModuleResolutionConfig`                                                                | `@qti-components/transformers`                        | Points an item's PCIs at their modules; the config type the callback returns<!-- CitoTestUit uses both (found 2026-12-10, so `ModuleResolutionConfig` stays public) -->. |
| `asSeed(value)`                                                                                                                 | `@qti-components/base`                                | Checks a stored seed and types it as a `Seed`; `undefined` when it is not one.                                                                                           |
| `registerCustomOperator(definition, operator)`, `unregisterCustomOperator(definition)`, `CustomOperator`, `CustomOperatorValue` | `@qti-components/base`                                | Supplies what a `<qti-custom-operator definition="…">` does, or overrides a built-in; the operator gets the child expressions' values.                                   |
| `CustomElements`                                                                                                                | `@citolab/qti-components/react` (generated JSX types) | Every element and its attributes, for `JSX.IntrinsicElements`.                                                                                                           |

### Types

| Name                                                                                | From                          | What it is                                                                                                                                                       |
| ----------------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IQtiTest`, `ITestNavigationMixin`                                                  | `@qti-components/test`        | The members of `<qti-test>` as an interface, for typing the element where the class is not at hand.                                                              |
| `ComputedContext`                                                                   | `@qti-components/base`        | What `computedContext` holds.                                                                                                                                    |
| `VariableValue`, `VariableDeclaration`                                              | `@qti-components/base`        | One variable's value, and its declaration.                                                                                                                       |
| `QtiTestCorrection`, `QtiItemCorrection`, `CorrectionConfig`, `CorrectResponseMode` | `@qti-components/corrections` | `qti-test` and `qti-item` with the corrections methods, and the corrections keys of `configContext`<!-- public since roadmap 5 phase 10, decided 2026-12-09 -->. |

### Types that public signatures use

Public because a public member takes or returns them; they change only with a migration note. The
`Stored*` types are what `stateFromContexts` reads: a session a 9.x host stored. `SessionContext`,
`TestContext` and `ItemContext` are exported because public declarations name them; they are the
engine's own shapes, not host API.

| From                                 | Types                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@qti-components/base`               | `BaseType`, `Cardinality`, `ResponseVariable`, `QtiContextType`, `SessionContext`, `TestContext`, `ItemContext`, `ComputedItemContext`, `ComputedTimeLimit`, `ItemRules`, `ItemLifecycleState`, `InteractionContext`, `ValidatableInteraction`, `FormAssociatedInteraction`, `ChoiceRole`, `ValidityKind`, `ValidityTrigger`, `ValidationDisplayMode`, `QtiMapping`, `QtiMapEntry`, `QtiAreaMapping`, `QtiAreaMapEntry`, `areaShape`, `InterpolationTableEntry`, `QtiExpression`, `QtiExpressionBase`, `QtiConditionExpression`, `QtiRuleBase`, `QtiVariableDeclaration`, `Calculate`, `TemplateVariable`, `SubmittedTestContext`, `RegisteredInteraction`, `ResponseInteraction`, `ResponseInteractionElement`, `ReadonlyInteraction`, `ResettableInteraction`, `ResponseValue`, `RecordValue`, `DeliveryOptionsInterface`, `ComputedItem`, `ComputedSection`, `ComputedTestPart`, `SessionControl`, `ConfigContext`, `QtiContext`, `Seed`, `View`, `OutcomeVariable`, `QtiItemState` |
| `@qti-components/test`               | `QtiTestStateSession`, `QtiTestStateValue`, `QtiTestTiming`, `QtiTestStopwatch`, `QtiTestPluginState`, `QtiTestState`, `StoredTestContext`, `StoredSessionContext`, `StoredVariable`, `StoredValue`, `ItemVariableValue`, `TestTransformDetail`, `Condition`, `ITestStateMixin`, `ITestProcessingMixin`, `IMyQtiTest` (the parts of `IQtiTest`); the event details `NavigationTarget`, `NavigationFailure`, `StateRefusal` and their map `PublicEventMap`, `PublicEventName`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `@qti-components/elements`           | `PublicItemEventName`, `PublicItemEventMap`, `ItemTransformDetail`, `ItemLoadedDetail`, `PublicEventDeclaration`, `FeedbackEventDetail`, `RubricPlacement`, `StimulusPlaceDetail`, `OutcomeEntry`, `OutcomeChangedDetails`, `OutcomesChangedDetails`, `SetOutcomesDetails`, `InteractionChangedDetails`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `@qti-components/processing`         | `QtiRule`, `QtiConditionBase`, `QtiConditionIfBase`, `QtiConditionBranchBase`, `QtiConditionElseBase`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `@qti-components/item`               | `ItemLoadFailure`, `PublicQtiItemEventMap`, `PublicQtiItemEventName`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `@qti-components/corrections`        | `Correctness`, `ShowCorrectResponseRequest`, `PublicCorrectionEventMap`, `PublicCorrectionEventName`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `@qti-components/extended`           | `StampContext`, `StampItem`, `StampSection`, `TimerScope`, `TestZoomControl`, `TtsButtonBase`, `FeatureLevel`, `FeatureResult`, `SupportStatus`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `@qti-components/interactions-core`  | `DropzoneAutoSize`, `DropzoneAutoSizeTargets`, `MenuAutoSize`, `Choice`, `ChoiceInterface`, `ChoicesInterface`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `@qti-components/choice-interaction` | `Orientation`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

### The theme

| Name                                                                 | What it is                                                             |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `@qti-components/theme/item.css`, `@citolab/qti-components/item.css` | The theme as a file, for the page.                                     |
| `@qti-components/theme/item-css`                                     | The same as a string, for a container's `<template><style>`.           |
| `@qti-components/theme/native.css`                                   | The native-control look.                                               |
| `@qti-components/theme/tokens.json`                                  | The tier-1 inputs in the W3C design-tokens format<!-- CONTRACT §8 -->. |
| `@citolab/qti-components/corrections-css`, `/corrections.css`        | The correction paint (see Styling).                                    |

**What QTI-Editor builds on stays public**<!-- decided 2026-12-10, user; it replaces the move to an
internal entry point the same day -->. QTI-Editor itself is internal, but these keep their paths:

| Name                                                            | From                                                              | What it is                                                                                         |
| --------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `MenuAutoSizeMixin`, `DropzoneAutoSizeMixin`, `VocabularyMixin` | `@qti-components/interactions-core` (and its `/mixins/*` entries) | The measuring and vocabulary mixins, for a host that renders the controls and handles them itself. |
| `<interaction>/styles`                                          | each `@qti-components/<x>-interaction`                            | The interaction's own `static styles`, for an editor that draws the same element.                  |

## Experimental packages

Published, but not covered by the host API's promises until they leave 0.x: their API may change in
any minor. Their exports are tagged `@beta` in the API report.

- **`@qti-components/delivery`**<!-- roadmap 1, T0 -->: the delivery engine with no browser globals, for a
  Node server that runs the same rules as the browser. Its delivery state (the one source of truth), commands and effects are not settled
  yet<!-- delivery-state.md; settled through roadmap 1 and the CitoTestUit pilot (roadmap 2) -->. Hosts keep persisting `QtiTestState`, converted to and from it.

## Removed in 10.0

Gone, with no alias or warning: use the new name. 10.0 drops every 9.x name at once, and the 10.0
prereleases' own old names with them<!-- roadmap 5 phase 26 part A, decided 2026-12-17 -->. The map
to migrate with:

| Removed                                                                                                                                                                                                                                                        | Use instead                                                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `inline-choice-prompt` / `inlineChoicePrompt` (on `qti-test` and `qti-item`, also as a `configContext` key)                                                                                                                                                    | the item's `data-prompt`, set in `qc-item-transform` where the item has none                                                                                                                            |
| `item-url` / `itemURL` (on `item-container`)                                                                                                                                                                                                                   | `qti-item` `src`                                                                                                                                                                                        |
| `itemXML` (on `item-container`)                                                                                                                                                                                                                                | `qti-item` `xml`                                                                                                                                                                                        |
| `item-switch-view` (request, detail `View`)                                                                                                                                                                                                                    | `qc-item-switch-view`, detail `{ view }`                                                                                                                                                                |
| `item-show-correct-response` (request, detail `boolean`)                                                                                                                                                                                                       | `qc-item-show-correct-response`, detail `{ show }`                                                                                                                                                      |
| `item-show-candidate-correction` (request, detail `boolean`)                                                                                                                                                                                                   | `qc-item-show-candidate-correction`, detail `{ show }`                                                                                                                                                  |
| `item-switch-correct-response-mode` (request, detail the mode)                                                                                                                                                                                                 | `qc-item-show-correct-response`, detail `{ show: false, mode }`                                                                                                                                         |
| `QtiTestStateItem` (type, `@qti-components/test`)                                                                                                                                                                                                              | `QtiItemState` (`@qti-components/base`)                                                                                                                                                                 |
| `ItemTransformDetail` from `@qti-components/test`                                                                                                                                                                                                              | the same type from `@qti-components/elements`                                                                                                                                                           |
| `test-url` / `testURL` (on `test-container`)                                                                                                                                                                                                                   | `qti-test` `src`                                                                                                                                                                                        |
| `configContext`, `initContext`, `qtiContext` (on `test-navigation`)                                                                                                                                                                                            | `qti-test.configContext`, `qti-test.itemData`, `qti-test.qtiContext`                                                                                                                                    |
| `updateOutcomeVariable(identifier, value)` (test and item), `setOutcomeVariable` (item)                                                                                                                                                                        | `setOutcomes([{ identifier, value }])`                                                                                                                                                                  |
| `postLoadTransformCallback`, `postLoadTestTransformCallback` (on `qti-test`)                                                                                                                                                                                   | listen to `qc-item-transform`, `qc-test-transform` (Hooks)                                                                                                                                              |
| `auto-score-items` (on `test-navigation`)                                                                                                                                                                                                                      | scoring that follows `submission-mode`                                                                                                                                                                  |
| `reportValidityAfterScoring` (in `configContext`)                                                                                                                                                                                                              | nothing: validity reports when an attempt ends and the item is still open; `validation-display-mode="none"` hides it                                                                                    |
| `disableAfterIfMaxChoicesReached`, `disableAfterMaxReached` (in `configContext`)                                                                                                                                                                               | `disable-at-max-choices` / `disableAtMaxChoices`                                                                                                                                                        |
| `require-answer` (on `test-end-attempt`)                                                                                                                                                                                                                       | `allow-skipping="false"` / `validate-responses="true"` on the item's `qti-item-session-control`                                                                                                         |
| `navigate` `null` (do not start)                                                                                                                                                                                                                               | `state` as a promise, or `start-at`                                                                                                                                                                     |
| `testContext`, `sessionContext` (on `qti-test`)                                                                                                                                                                                                                | `state`; `item(id)`; `view`. Gone from the element: reading gives `undefined`                                                                                                                           |
| `qti-test-context-updated` (event)                                                                                                                                                                                                                             | `qc-test-state-changed`                                                                                                                                                                                 |
| `processResponse()`, `resetResponses()` (on the inner item)                                                                                                                                                                                                    | `qti-item.endAttempt()`, `qti-item.reset()`. Internal now                                                                                                                                               |
| `responses` (setter on the inner item)                                                                                                                                                                                                                         | `variables`, or `qti-item.state`                                                                                                                                                                        |
| every `cito-*` event, and the prerelease names `qc-feedback-show`, `qc-feedback-hide`, `qc-item-rubric-placement`, `qc-test-update-outcome`                                                                                                                    | the `qc-*` name in the event lists of `<qti-test>` and `<qti-item>`                                                                                                                                     |
| `qti-stamp-context-updated` (from `<test-stamp>`)                                                                                                                                                                                                              | `qc-stamp-context-updated`                                                                                                                                                                              |
| `--cito-*` tokens, `--test-button-*` slots                                                                                                                                                                                                                     | `--qc-*`, `--button-*`                                                                                                                                                                                  |
| the 9.x part and state names (`:state(drag)`, `::part(drags)`, `:state(dragging)`, `:state(placeholder)`, `::part(correction-correct)`, `:state(correct-response)`, …) and the attributes `aria-ordervalue`, `aria-ordercorrectvalue`, `data-drop-placeholder` | the theme's names<!-- CONTRACT §3 --> (`chip`, `bank`, `lifted`, `used`, `correction candidate-correct`, `answer-key`, …), `data-order`, `data-order-correct`, `data-drop-preview` (ours, not host API) |

`updateItemVariables(itemRefId, variables, state?)` stays as it is for now: it also sets the
item's `state`, which `setOutcomes` does not cover. Decide with the next item-tier change.

## Size

| Surface                  | Today                                            | `<qti-test>`                                                  | `<qti-item>`               |
| ------------------------ | ------------------------------------------------ | ------------------------------------------------------------- | -------------------------- |
| Elements a host talks to | test: 3, item: 2, plus the inner item            | 1 (+ item handle)                                             | 1 (+ item handle)          |
| Properties               | ~14 over the test elements, 6 over the item ones | 10, plus 8 delivery options                                   | 9, plus 7 delivery options |
| Methods                  | ~12, two names for setting an outcome            | 8 (+ 2 on the item)                                           | 7                          |
| Events to listen to      | 18, plus `cito-*` aliases (9.x)                  | 14                                                            | 10 (shared `qc-item-*`)    |
| Requests                 | 7 public, 4 internal item names                  | 6, plugins only                                               | 5, plugins only            |
| CSS variables            | 37 `--qc-*`, `--qti-*` reachable                 | 34 `--qc-*` (25 core, 9 optional) and 13 `--button-*`, shared |                            |
| Parts and states         | every documented one, host API                   | none: ours (tokens only)                                      |                            |

## How this is enforced

- **Imports:** the package `exports` map; nothing below an entry point resolves.
- **Types:** every export carries a release tag: `@public` when this page lists it (or a public
  signature uses it), `@internal` otherwise. An API report per package (`api/*.api.md`, API
  Extractor) is checked in, and CI's `package` job fails when the built `.d.ts` no longer matches it
  (`pnpm run api`). Done for `base`, `test`, `item`, `transformers`, `loader`, `elements`,
  `processing`, `corrections`, `extended`, `delivery` (`@beta`, see Experimental packages),
  `utilities`, `interactions-core`, every interaction, `interactions` and the umbrella
  `@citolab/qti-components` (2026-12-07; `qti-theme` has no types). The umbrella's report reads the
  bundled `.d.ts`, where every package is inlined, so it is the one that catches a public class in
  one package extending an internal one from another. Internal names leave the root entry rather
  than being stripped with `stripInternal`, which deletes the declaration itself, so an internal
  entry point could not re-export it: the ones other packages import move to `<package>/internal`,
  the rest are not exported. Done for every package (2026-12-07): `base`, `elements`, `test` and
  `transformers` have an `./internal`. Class members stay, since other packages and subclassing
  hosts override them; only the members this page lists are public (decided 2026-12-10). Every
  other exported name is `@internal`, and `tools/host-api/host-api-reports.spec.ts` fails on a
  public name in a report that this page does not list.
  No `exports` map has a `./*` into `dist`, so a file not named there cannot be imported
  (2026-12-07); `interactions-core` keeps `./elements/*`, one entry per core element.
- **Events:** internal events are not `composed`, so they never leave `test-container`'s shadow
  root and cannot be heard from outside. `public-events.spec.ts` fails on an undeclared `qc-` event.
- **Autocomplete:** the custom-elements manifest lists only the members on this page, plus the
  QTI attributes of QTI elements and the attributes of controls and plugins; no private, protected,
  `#private` or static member (2026-12-08, `tools/cem/public-members-plugin.spec.ts`).
- **No deprecations in 10.0:** every 9.x name is gone, with no alias or warning (Removed in 10.0).
- **Contract stories:** every member on this page has a story whose play function fails when the
  member breaks (#240), plus tests that use the library the way each host does (#251).
  `tools/host-api/host-api-stories.spec.ts` reads the members from the reference sections above and
  fails when one has no `.api` (or `.config`) story of its element that names it, except a
  shrink-only list of today's gaps, each with its reason: not built yet, or a story still to write
  (2026-12-08). It checks that a story names the member; that the play fails when it breaks is for
  review. A name it cannot tell apart (the item's `disabled` and `<qti-item>`'s) stays on the gap
  list by name.
- **Styling:** hosts style with tokens only ([host-api-decisions.md](host-api-decisions.md) → Decided, 2026-12-10). Every part and state is still
  documented with `@csspart` / `@cssstate` for our own sheets (CONTRACT §3, rule 10); a spec that
  fails on an undocumented one is planned (roadmap phase G5). The theme reads every `--qc-*`
  variable and declares none (CONTRACT §8).
- **Not enforceable:** a host can still set `--qti-*`, select a part or a state, and query open
  shadow roots. This page says it is unsupported; closing the shadow roots would break hosts today.
