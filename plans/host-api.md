# Host API: `<qti-test>` and `<qti-item>`

The main plan for what implementing parties may use, change and rely on. It is written as the
reference page hosts will read; the **Now** column says what exists today, so the gap is the work
(`next`, Next major). When it is built, the text becomes the docs page "Public API" and this file
keeps only the open decisions.

This file holds the design and every decision about it. Which host uses which member, and what each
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
| **Access**       | `<qti-test>` and `<qti-item>`; the item handle from `item(id)` / `qti-item.item`; read `qti-test.computedContext` and pass it to the functions from `@qti-components/test`; the entry points this page names                                                                                                       | query our shadow roots; read `internals` or `internals.states` from script; consume `computedContext`, `computedItemContext`, `testContext`, `sessionContext`, `configContext` or `qtiContext` as a Lit context (write your own plugin element); import `/internal` or below an entry point |
| **Call and set** | the properties, attributes and methods on this page; `configContext` as a whole object                                                                                                                                                                                                                             | other public-looking members (`getLoadingProgress`, `updateAssessmentItemView`, `_testElement`, …); mutate `state`, `configContext` or a context object in place                                                                                                                            |
| **Listen**       | the `qc-*` events on this page, on `<qti-test>` or `<qti-item>`                                                                                                                                                                                                                                                    | `qti-*` and other internal events; `cito-*` after the next major                                                                                                                                                                                                                            |
| **Send**         | nothing: call the method; our plugins send the `qc-*` requests, and you may `preventDefault()` one to do it yourself (Hooks)                                                                                                                                                                                       | requests from the host page (call the method instead); internal events                                                                                                                                                                                                                      |
| **Style**        | the design tokens: `--qc-*` inputs, the `--button-*` slots, and the component tokens an element documents; `font-size` and `color-scheme` on `qti-test` / `qti-item`; QTI element names and the QTI shared vocabulary classes an item carries; our sheets (`corrections-css`) in a container's `<template><style>` | `::part()` and `:state()` (they are ours, CONTRACT §3); selectors on our tags; `--qti-*` variables; our class names or attributes (`.full-correct-response`, `[dragging]`, `data-draggable`, …); the structure inside our shadow roots; our cascade layers; `@mixin`s                       |
| **Alter**        | item and test XML through the transform callbacks; which element renders a QTI tag (`extendElementName`); feedback and rubric placement through the cancelable events                                                                                                                                              | nodes inside our shadow roots: add, remove or rewrite them; attributes we set on our own elements                                                                                                                                                                                           |
| **Add**          | markup next to an interaction or item (in `qc-item-rendered`, `qc-item-answer-key-shown`, `qc-item-correction-shown`); per-item markup with `<template item-ref>`; our plugins (Test plugins)                                                                                                                      | markup inside an interaction; MutationObservers on our DOM (use a hook; if one is missing, that is our bug)                                                                                                                                                                                 |
| **Extend**       | subclass `Interaction`, `QtiFeedback`, a `Qti*Interaction` or `Qti*InteractionCorrection` class, overriding their documented members                                                                                                                                                                               | override private (`#`) or undocumented members; register your elements under a `qti-` or `qc-` name                                                                                                                                                                                         |

**Parts and states are ours.** Our elements expose them (CONTRACT §3) for the theme and our own
sheets; they are documented, but they are not host API (decided 2026-12-10, Decided "Hosts style
with tokens only"). Where a look cannot be had with the tokens, ask for a token.

## `<qti-test>` properties and attributes

| Property                        | Attribute                 | Type                                            | What it is                                                                                                                                                                                                                                                                                                 | Now                                                         |
| ------------------------------- | ------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `src`                           | `src`                     | `string`                                        | URL of the `assessmentTest` XML. Changing it loads another test.                                                                                                                                                                                                                                           | exists; `test-url` on `test-container` deprecated           |
| `state`                         | —                         | `QtiTestState \| Promise<QtiTestState \| null>` | The candidate's persistable state, including the shuffle `seed` (`session.seed`) and, when the test has time limits, the time spent (`session.timing`). Read it to save; assign it to resume. A promise means "a state is coming": the test waits for it before it starts, and `null` means a first start. | exists; promise and seed in state new (#328)                |
| `navigate`                      | `navigate`                | `'item' \| 'section'` (default `item`)          | The unit the test pages by. It no longer decides whether the test starts.                                                                                                                                                                                                                                  | exists; default and no `null` new (#328)                    |
| `startAt`                       | `start-at`                | `string`                                        | The item-ref to start on (a deep link). Wins over the position in `state`.                                                                                                                                                                                                                                 | new (#328)                                                  |
| `view`                          | `view`                    | `View` (`candidate`, `scorer`, …)               | Who looks at the test. Shows the matching `[view]` elements and feedback.                                                                                                                                                                                                                                  | exists (phase 10); `qc-test-switch-view` sets it            |
| `configContext`                 | —                         | `ConfigContext`                                 | All delivery options as one object: a view over the option attributes (see Delivery options).                                                                                                                                                                                                              | a view since phase 6; deprecated alias on `test-navigation` |
| `qtiContext`                    | —                         | `QtiContext`                                    | Candidate, environment and the shuffle `seed` for a first start. On resume the seed in `state` wins.                                                                                                                                                                                                       | exists; alias on `test-navigation`                          |
| `itemData`                      | —                         | `{ identifier, …fields }[]`                     | Your own per-item fields, under `data` on each item that plugins and `<test-stamp>` templates read.                                                                                                                                                                                                        | exists (phase 6)                                            |
| `requestTimeout`                | `request-timeout`         | `number` (ms, default 30000)                    | How long an item may take to load before `qc-test-navigation-failed`.                                                                                                                                                                                                                                      | does nothing yet; phase 9 (2026-12-08)                      |
| `clock`                         | —                         | `{ now(): number }`                             | Where the time spent under `qti-time-limits` is read from, in milliseconds since the epoch (default: the browser's monotonic clock). Set it to `syncedClock(serverNow)` from `@qti-components/delivery` to count on the server's time.                                                                     | new (roadmap 1, T5b)                                        |
| `postLoadTransformCallback`     | —                         | `(transformer, itemRef) => transformer`         | Change each item's XML after it loads, before it renders. Deprecated in 10.x for `qc-item-transform` (Hooks).                                                                                                                                                                                              | exists                                                      |
| `postLoadTestTransformCallback` | —                         | `(transformer) => transformer`                  | Same, for the test XML. Deprecated in 10.x for `qc-test-transform` (Hooks).                                                                                                                                                                                                                                | exists                                                      |
| `validationDisplayMode`         | `validation-display-mode` | `'inline' \| 'native' \| 'both' \| 'none'`      | Where validity messages show (default `inline`).                                                                                                                                                                                                                                                           | attribute (phase 6)                                         |
| `disableAtMaxChoices`           | `disable-at-max-choices`  | `boolean`                                       | Disable the other choices once `max-choices` is reached.                                                                                                                                                                                                                                                   | attribute (phase 6)                                         |
| `allowReorder`                  | `allow-reorder`           | `boolean \| undefined`                          | Let placed chips be reordered (default per interaction).                                                                                                                                                                                                                                                   | attribute (phase 6)                                         |
| `inlineChoicePrompt`            | `inline-choice-prompt`    | `string`                                        | The inline choice's empty option (default `select`).                                                                                                                                                                                                                                                       | attribute (phase 6)                                         |
| `inlineChoiceAutosize`          | `inline-choice-autosize`  | `boolean \| undefined`                          | Size an inline choice to its widest option (default `true`).                                                                                                                                                                                                                                               | attribute (phase 6)                                         |
| `infoItemCategory`              | `info-item-category`      | `string`                                        | Items with this category are not numbered as questions.                                                                                                                                                                                                                                                    | attribute (phase 6)                                         |
| `pciSandbox`                    | `pci-sandbox`             | `string`                                        | The `sandbox` attribute of every PCI iframe.                                                                                                                                                                                                                                                               | attribute (phase 6)                                         |
| `pciAllow`                      | `pci-allow`               | `string`                                        | The `allow` attribute (permissions policy) of every PCI iframe.                                                                                                                                                                                                                                            | attribute (phase 6)                                         |
| `timingSaveInterval`            | `timing-save-interval`    | `number` (s, default 10)                        | With time limits: how often the time spent is saved.                                                                                                                                                                                                                                                       | attribute (phase 6)                                         |
| `pauseWhenHidden`               | `pause-when-hidden`       | `boolean`                                       | With time limits: stop the time while the page is hidden.                                                                                                                                                                                                                                                  | attribute (phase 6)                                         |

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
| `submit()`                       | `boolean`                        | Submit each simultaneous part, score the test (outcome processing from the declared defaults), then send `qc-test-submitted`.                                                                                                                                                                            | exists; parts from roadmap 1 T6          |
| `reset(itemId?)`                 | `void`                           | Reset the current (or given) item, as `qti-item.reset()` does: responses, outcomes and attempts back to their defaults; template values stay.                                                                                                                                                            | new (#244)                               |
| `item(identifier)`               | `QtiAssessmentItem \| undefined` | The rendered item for an item-ref, or `undefined` when it is not rendered.                                                                                                                                                                                                                               | `computedContext.itemElement(instance)`  |
| `showSolution(show, itemId?)`    | `void`                           | Enter or leave the solution state of the current (or given) item, as QTI defines it (§2.2.1, §2.3): only a closed item whose `show-solution` is true; the interactions show the correct response, disabled, and the candidate's responses come back on leaving. Anything else is refused with a warning. | new (10.0: the state; on screen in 10.x) |
| `setOutcomes(outcomes, itemId?)` | `void`                           | Apply scores from a backend or a human scorer: on the test, or on one item with `itemId`.                                                                                                                                                                                                                | exists (phase 6)                         |
| `getOutcome(identifier)`         | `OutcomeVariable`                | A test-level outcome.                                                                                                                                                                                                                                                                                    | exists                                   |
| `showCorrectResponse(show)`      | `void`                           | Show the answer key in every rendered item. Added by `@qti-components/corrections`, on the elements it registers; the core does not know it.                                                                                                                                                             | exists (corrections package)             |
| `showCandidateCorrection(show)`  | `void`                           | Mark the candidate's answers right or wrong in every rendered item. Added by `@qti-components/corrections`.                                                                                                                                                                                              | exists (corrections package)             |

`setOutcomes` takes `[{ identifier, value }]`, the shape `qc-item-outcomes-changed` sends, so a
backend result goes back in unchanged.

`showCorrectResponse` and `showCandidateCorrection` hold until the next call (decided 2026-12-04):
navigation and a view change keep them, and an item rendered later arrives with them. Scorer view
shows the answer key whatever was asked; a changed answer clears its item's verdicts (not yet on
the drag-and-drop interactions, decided 2026-12-11), and an item shown again, its answer restored from
the state, arrives judged.

### Functions from `@qti-components/test`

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

| Event                        | When                                                                                                                                                                                                                                                                           | `detail`                                                 | Cancelable | Now                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ---------- | --------------------------------------------------- |
| `qc-test-loaded`             | The test XML is parsed; structure and declarations are known.                                                                                                                                                                                                                  | `QtiAssessmentTest`                                      | no         | exists                                              |
| `qc-test-state-changed`      | `state` changed. The one event to persist on. While a time limit is in force, also every `timingSaveInterval` seconds and when the page is hidden.                                                                                                                             | `QtiTestState`                                           | no         | exists                                              |
| `qc-test-state-refused`      | A value assigned to `state` is not a version 1 `QtiTestState`; it was ignored.                                                                                                                                                                                                 | `{ message, state }`                                     | no         | new (roadmap 1, T1e)                                |
| `qc-test-navigation-started` | A navigation began; show a spinner.                                                                                                                                                                                                                                            | `{ type, id }`                                           | no         | exists                                              |
| `qc-test-navigated`          | A navigation succeeded and its items are rendered.                                                                                                                                                                                                                             | `{ type, id, items: { identifier, element }[] }`         | no         | exists without `items`; `qc-test-rendered` has them |
| `qc-test-navigation-failed`  | Refused (linear; `details.itemId`: the item kept) or an item did not load.                                                                                                                                                                                                     | `{ message, itemId?, sectionId?, details? }`             | no         | exists                                              |
| `qc-test-time-up`            | A `max-time` ran out without `allow-late-submission`: the item on screen is scored as it stood (in a simultaneous part: the items under it submitted) and every session under it closed. Once per limit, again after restoring a state whose time was up. Submitting is yours. | `{ scope, identifier }`                                  | no         | new (roadmap 1, T5b)                                |
| `qc-test-items-skipped`      | A pre-condition or branch rule passed over items.                                                                                                                                                                                                                              | `{ ids }`                                                | no         | exists                                              |
| `qc-test-end-reached`        | A linear test has no next item.                                                                                                                                                                                                                                                | `{}`                                                     | no         | exists                                              |
| `qc-test-submitted`          | `submit()` finished; test outcomes are final.                                                                                                                                                                                                                                  | `{}`                                                     | no         | exists                                              |
| `qc-test-part-submitted`     | A simultaneous part was handed in (`submit()` or a limit on the part): its opened items' attempt ended. Sent once per part, also with `items: []` when no item was opened (Q-64).                                                                                              | `{ testPart, items }`                                    | no         | new (roadmap 1, T6)                                 |
| `qc-item-rendered`           | An item is in the page. Decorate it here. In a test the ref id and stored values follow in the same task: read `assessmentItemRefId` in a microtask, write values through the test.                                                                                            | `QtiAssessmentItem`                                      | no         | exists                                              |
| `qc-item-response-changed`   | The candidate changed an answer.                                                                                                                                                                                                                                               | `{ item, responseIdentifier, response }`                 | no         | exists                                              |
| `qc-item-outcomes-changed`   | Scoring applied outcomes, with their final values.                                                                                                                                                                                                                             | `{ item, outcomes: { identifier, value }[] }`            | no         | exists                                              |
| `qc-item-attempt-ended`      | A counted attempt ended; outcomes are final (Q-63: not for a run that does not count, nor `setOutcomes()`). Gap: an unrendered item of a simultaneous part gets none, see `qc-test-part-submitted`.                                                                            |
| `qc-item-feedback-show`      | Feedback is about to show. `preventDefault()` keeps it hidden so you can show it.                                                                                                                                                                                              | `{ kind, identifier, outcomeIdentifier, element, item }` | yes        | `qc-feedback-show`                                  |
| `qc-item-feedback-hidden`    | Feedback that was shown is hidden again.                                                                                                                                                                                                                                       | same                                                     | no         | `qc-feedback-hide`                                  |
| `qc-item-answer-key-shown`   | The answer key has rendered (`showCorrectResponse`, or after scoring). Decorate it here.                                                                                                                                                                                       | `{ item, elements }`                                     | no         | new                                                 |
| `qc-item-correction-shown`   | The candidate's verdicts have rendered (`showCandidateCorrection`, or after scoring).                                                                                                                                                                                          | `{ item, elements }`                                     | no         | new                                                 |
| `qc-item-rubric-place`       | A rubric block is about to be placed. `preventDefault()` keeps it where it is.                                                                                                                                                                                                 | `{ className, element }`                                 | yes        | `qc-item-rubric-placement`                          |
| `qc-item-stimulus-place`     | A stimulus (`qti-assessment-stimulus-ref`) is about to be loaded into its item, once per reference. `preventDefault()` and place the text yourself; the test does not wait for it.                                                                                             | `{ identifier, href, element, item }`                    | yes        | new (10.0, #573)                                    |
| `qc-test-transform`          | The test XML loaded, before it renders. Change it through `detail.transformer`; `detail.waitUntil(promise)` for async work (10.x, phase 22).                                                                                                                                   |
| `qc-item-transform`          | An item's XML loaded, before it renders. The same, with `detail.itemRef` (10.x, phase 22).                                                                                                                                                                                     |

**Naming.** `qc-<test|item>-<word>`. A notification is past tense (`navigated`, `hidden`). A
cancelable event that asks before something happens is the plain verb (`feedback-show`,
`rubric-place`, `stimulus-place`, `transform`). There is nothing else, except `<test-stamp>`'s `qc-stamp-context-updated`
(decided 2026-11-27; see `<test-stamp>`).

**Gone from the host API** (they stay internal or fold into the table above):
`qc-test-rendered` (into `qc-test-navigated`), `qc-item-ref-connected` (into `qc-item-rendered`),
`qc-item-outcome-changed` (one per outcome; use `qc-item-outcomes-changed`), and every `cito-*`
alias after the next major.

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

`qc-test-update-outcome` becomes `qc-test-set-outcomes` (phase 6; the old request is a deprecated alias that warns once).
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
| `inline-choice-prompt`    | `inlineChoicePrompt`           | text                                     | `select`        | The empty option's label in an inline choice.                                                                                                                                                            | attribute (phase 6) |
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

**The corrections package adds its own** to its elements, the same way: `correct-response-mode`,
`full-correct-response-only-when-incorrect` and `solution-display` (`replace`, the default, or
`overlay`: how the solution state shows; 10.x, [show-solution.md](show-solution.md)) (its documentation lists them).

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

| Property                    | Attribute                 | Type                                       | What it is                                                                                                                                 | Now                                              |
| --------------------------- | ------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `src`                       | `src`                     | `string`                                   | URL of the `assessmentItem` XML. Changing it loads another item.                                                                           | on `item-container` as `itemURL` / `item-url`    |
| `xml`                       | —                         | `string`                                   | The item XML itself, when you have it in hand instead of a URL.                                                                            | on `item-container` as `itemXML`                 |
| `state`                     | —                         | `QtiItemState`                             | The candidate's persistable state of this item: responses, outcomes, template values, attempts. Assign it to resume, before or after load. | new; today `item.variables` on the inner element |
| `view`                      | `view`                    | `View` (`candidate`, `scorer`, …)          | Who looks at the item. Shows the matching `[view]` content, such as a scorer's rubric.                                                     | exists                                           |
| `configContext`             | —                         | `ConfigContext`                            | The same view over the same option attributes as on `qti-test` (see Delivery options).                                                     | a view since phase 6                             |
| `qtiContext`                | —                         | `QtiContext`                               | Candidate, environment and the shuffle `seed` for a first load. On resume the seed in `state` wins.                                        | exists                                           |
| `disabled`                  | `disabled`                | `boolean`                                  | Locks the item: no input, no focus.                                                                                                        | on the inner item only                           |
| `readonly`                  | `readonly`                | `boolean`                                  | Shows the answers, takes no input.                                                                                                         | on the inner item only                           |
| `postLoadTransformCallback` | —                         | `(transformer) => transformer`             | Change the item XML after it loads, before it renders. Deprecated in 10.x for `qc-item-transform`.                                         | new; only `qti-test` has it                      |
| `validationDisplayMode`     | `validation-display-mode` | `'inline' \| 'native' \| 'both' \| 'none'` | Where validity messages show (default `inline`).                                                                                           | attribute (phase 6)                              |
| `disableAtMaxChoices`       | `disable-at-max-choices`  | `boolean`                                  | Disable the other choices once `max-choices` is reached.                                                                                   | attribute (phase 6)                              |
| `allowReorder`              | `allow-reorder`           | `boolean \| undefined`                     | Let placed chips be reordered (default per interaction).                                                                                   | attribute (phase 6)                              |
| `inlineChoicePrompt`        | `inline-choice-prompt`    | `string`                                   | The inline choice's empty option (default `select`).                                                                                       | attribute (phase 6)                              |
| `inlineChoiceAutosize`      | `inline-choice-autosize`  | `boolean \| undefined`                     | Size an inline choice to its widest option (default `true`).                                                                               | attribute (phase 6)                              |
| `pciSandbox`                | `pci-sandbox`             | `string`                                   | The `sandbox` attribute of every PCI iframe.                                                                                               | attribute (phase 6)                              |
| `pciAllow`                  | `pci-allow`               | `string`                                   | The `allow` attribute of every PCI iframe.                                                                                                 | attribute (phase 6)                              |

The rows from `validationDisplayMode` down are the delivery options, the same as on `qti-test` (see
Delivery options).

`QtiItemState` is today's `QtiTestStateItem` under a shorter name (`{ identifier, variables, state,
comment?, pendingOutcomes? }`, variables typed `response` / `outcome` / `template`, `state` the
per-interaction state such as a PCI's, `comment` the candidate's under `allow-comment`,
`pendingOutcomes` the outcomes held in a simultaneous part until it is submitted, Decided "A
simultaneous part is a paper exam"). An item stored from a test restores into a `qti-item` and back without conversion.

### `<qti-item>` methods

| Method                          | Returns                          | What it does                                                                                                                     | Now                                                |
| ------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `endAttempt()`                  | `boolean`                        | End the attempt as QTI defines it (§2.5): `numAttempts` + 1, response processing, feedback. `false` without response processing. | `item.processResponse()` on the inner element      |
| `setOutcomes(outcomes)`         | `void`                           | Apply scores from a backend or a human scorer.                                                                                   | exists (phase 6)                                   |
| `getOutcome(identifier)`        | `OutcomeVariable`                | One outcome.                                                                                                                     | on the inner element                               |
| `reset()`                       | `void`                           | Back to the declared defaults: responses, outcomes, attempts. Template values stay.                                              | `resetResponses()` on the inner element            |
| `showSolution(show)`            | `void`                           | Enter or leave the item's solution state, as on `qti-test`.                                                                      | new (phase 8)                                      |
| `showCorrectResponse(show)`     | `void`                           | Show the answer key. Added by `@qti-components/corrections`, on the elements it registers; the core does not know it.            | exists (corrections package)                       |
| `showCandidateCorrection(show)` | `void`                           | Mark the candidate's answers right or wrong. Added by `@qti-components/corrections`.                                             | exists (corrections package)                       |
| `item` (getter)                 | `QtiAssessmentItem \| undefined` | The rendered item: the same handle `qti-test.item(id)` returns.                                                                  | reachable only through `item-container.shadowRoot` |

### `<qti-item>` events you listen to

The item events from the `<qti-test>` table, plus the ones a standalone item needs. Inside a test
they reach `<qti-test>`; on their own they reach `<qti-item>`.

| Event                      | When                                                                                                                | `detail`                                                 | Cancelable | Now                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `qc-item-loaded`           | The item XML is parsed; declarations are known.                                                                     | `{ identifier }`                                         | no         | new                                                                |
| `qc-item-load-failed`      | The XML could not be loaded or parsed.                                                                              | `{ src, message }`                                       | no         | new; today a `console.error`                                       |
| `qc-item-rendered`         | The item is in the page. Decorate it here; read the ref id in a microtask.                                          | `QtiAssessmentItem`                                      | no         | exists                                                             |
| `qc-item-state-changed`    | `state` changed. The one event to persist on.                                                                       | `QtiItemState`                                           | no         | new                                                                |
| `qc-item-response-changed` | The candidate changed an answer.                                                                                    | `{ item, responseIdentifier, response }`                 | no         | exists                                                             |
| `qc-item-attempt-ended`    | A counted attempt ended; its outcomes are final. Not for `setOutcomes()`, nor for a run that does not count (Q-63). | `{ item, numAttempts, completionStatus }`                | no         | exists (10.0; see the gap below the table)                         |
| `qc-item-outcomes-changed` | Scoring applied outcomes, with their final values.                                                                  | `{ item, outcomes }`                                     | no         | exists                                                             |
| `qc-item-feedback-show`    | Feedback is about to show; `preventDefault()` keeps it hidden.                                                      | `{ kind, identifier, outcomeIdentifier, element, item }` | yes        | `qc-feedback-show`                                                 |
| `qc-item-feedback-hidden`  | Feedback that was shown is hidden again.                                                                            | same                                                     | no         | `qc-feedback-hide`                                                 |
| `qc-item-answer-key-shown` | The answer key has rendered (`showCorrectResponse`, or after scoring). Decorate it here.                            | `{ item, elements }`                                     | no         | new                                                                |
| `qc-item-correction-shown` | The candidate's verdicts have rendered (`showCandidateCorrection`, or after scoring).                               | `{ item, elements }`                                     | no         | new                                                                |
| `qc-item-rubric-place`     | A rubric block is about to be placed; `preventDefault()` keeps it.                                                  | `{ className, element }`                                 | yes        | `qc-item-rubric-placement`                                         |
| `qc-item-stimulus-place`   | A stimulus is about to be loaded into the item; `preventDefault()` and place it yourself.                           | `{ identifier, href, element, item }`                    | yes        | new (10.0, #573); replaces `qti-assessment-stimulus-ref-connected` |
| `qc-item-transform`        | The item XML loaded, before it renders; change it through `detail.transformer`, `waitUntil` for async work.         | `{ transformer, itemRef?, waitUntil }`                   | no         | `postLoadTransformCallback`; 10.x, phase 22                        |

`qc-item-loaded`, `qc-item-state-changed` and `qc-item-attempt-ended` are sent inside a test too; there
`qc-test-state-changed` still carries the whole test.

`qc-item-attempt-ended` is sent once per counted attempt, by the item that ended it. Known gap: an item
of a simultaneous part that was never rendered gets none; `qc-test-part-submitted` (`{ testPart, items }`)
covers it.

### `<qti-item>` events you send

For item plugins, the controls placed inside `<qti-item>` (`item-show-correct-response`,
`item-show-candidate-correction`, `item-correct-response-mode`). Hosts call the methods.

| Request                             | Method it stands for            | `detail`          | Now                                                                               |
| ----------------------------------- | ------------------------------- | ----------------- | --------------------------------------------------------------------------------- |
| `qc-item-end-attempt`               | `endAttempt()`                  | `{}`              | new                                                                               |
| `qc-item-set-outcomes`              | `setOutcomes(outcomes)`         | `{ outcomes }`    | on the inner item only: `<qti-item>` does not handle it (2026-12-08)              |
| `qc-item-switch-view`               | `view = …`                      | `View`            | `item-switch-view` (internal name)                                                |
| `qc-item-show-correct-response`     | `showCorrectResponse(show)`     | `{ show, mode? }` | `item-show-correct-response`, plus `item-switch-correct-response-mode` for `mode` |
| `qc-item-show-candidate-correction` | `showCandidateCorrection(show)` | `{ show }`        | `item-show-candidate-correction`                                                  |

The item plugins are ours. They read `computedItemContext`, which `<qti-item>` provides; it is
internal (`@qti-components/base/internal`), not host API.

## Hooks

A hook is a point where you step into our process: change what we are about to render, stop it and
take over, or decorate what we just rendered. Methods are commands; notifications only report; hooks
are the third kind. Everything on this list is already in the tables above. This chapter groups it.

**Which form a hook takes:**

- It **changes what we are about to do** (the XML before render): an event named with the plain verb
  (`qc-item-transform`), whose `detail` holds what to change; every listener changes it in place, and
  `detail.waitUntil(promise)` makes us wait for async work. Listeners add up; there is nothing to
  cancel.
- It **replaces what we do** (backend scoring, phase 21): a cancelable event, with `preventDefault()`
  and `detail.respondWith(promise)`; one listener answers.
- It may **stop us**: a cancelable event, named with the plain verb (`feedback-show`).
- It lets you **decorate after we render**: a notification event, past tense (`rendered`, `shown`).
- It **injects markup or CSS**: a `<template>` child.

| Hook                                                           | Kind              | When                                   | What you can do                                                                                 |
| -------------------------------------------------------------- | ----------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `qc-test-transform` (`postLoadTestTransformCallback` until 11) | event + waitUntil | the test XML loaded, before render     | Change the test XML (10.x, phase 22).                                                           |
| `qc-item-transform` (`postLoadTransformCallback` until 11)     | event + waitUntil | each item's XML loaded, before render  | Change the item XML; with `extendElementName`, render your own subclass of one of our elements. |
| `qc-item-stimulus-place`                                       | cancelable event  | a stimulus is about to load            | Place it yourself: `detail.element.updateStimulusRef(target)`, once per `href` (#573).          |
| `qc-item-feedback-show`                                        | cancelable event  | feedback is about to show              | Stop it and show the content yourself.                                                          |
| `qc-item-rubric-place`                                         | cancelable event  | a rubric block is about to move        | Keep it where it is.                                                                            |
| `qc-item-rendered` (and `qc-test-navigated`'s `items`)         | event             | an item is in the page                 | Decorate or annotate the item, once per render.                                                 |
| `qc-item-answer-key-shown`                                     | event             | the answer key has rendered            | Decorate the answer key: a heading, an icon.                                                    |
| `qc-item-correction-shown`                                     | event             | the candidate's verdicts have rendered | Decorate the verdicts.                                                                          |
| `<template item-ref>` in `qti-test`                            | template          | each item renders                      | Your markup per item, with the fields in "`<template item-ref>` in `<qti-test>`".               |
| `<template><style>` in `test-container` / `item-container`     | template          | the container's shadow root is created | Our sheets that must reach inside it, such as `corrections-css` (see Styling).                  |
| `qc-item-attempt-ended`                                        | event             | an attempt ended, outcomes are final   | Act on the result: switch the view, show the answer key, log the attempt.                       |
| the requests (`qc-test-*`, `qc-item-*` you send)               | cancelable event  | one of our plugins asks for an action  | `preventDefault()` and do it yourself: ask before `qc-test-submit`. Not built (phase 21).       |

Not hooks: `qc-test-state-changed`, `qc-item-response-changed` and `qc-item-outcomes-changed` report
only; a method you call yourself sends no request; subclassing `Interaction` or `QtiFeedback` is
Extending. There is deliberately no hook that puts markup inside an interaction's shadow root: what a
host wants there is a token (a `--qc-*` icon) or belongs next to the interaction.

**After an attempt: `qc-item-attempt-ended`** (2026-10-28, replaces `<test-check-item>`). The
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
`count-attempt="false"` button; Q-63) or for `setOutcomes()`. With `auto-score-items` every change is
an attempt, so the example above switches to the scorer's view on the first click: listen for it only
where that is wanted. A host never listens to the internal `qti-item-context-updated` for this.
An item of a simultaneous part that was never rendered gets none (see the gap under the table).

Stopping a navigation ("you have unanswered questions") is `preventDefault()` on the
`qc-test-navigate` request a plugin sends (decided 2026-12-10, "The request events are the hooks");
a cancelable `qc-test-navigation-started` is not needed.

### Checked against Kennisnet

Every place Kennisnet patches our DOM today, read from `projects/shared/src/lib/qti` and
`projects/player` (not run), and what replaces it:

| Kennisnet today                                                            | How                                                                                                                           | With this API                                                                                        |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Own CSS for the test                                                       | appends a `<style>` to `test-container`'s shadow root (`player.ts:189-226`)                                                   | tokens on `qti-test`; `<template><style>` only for `corrections-css`                                 |
| Modal feedback as a Bootstrap modal                                        | `extendElementName('qti-modal-feedback', 'custom')` and a subclass                                                            | still works; simpler: cancel `qc-item-feedback-show` and open its own modal                          |
| Delivery options                                                           | writes `configContext` once the shadow root exists (`qti-test.ts`)                                                            | attributes on `qti-test`                                                                             |
| Font Awesome drag handle on chips                                          | inserts an `<i>` into each chip (`draggables.ts`)                                                                             | `--qc-icon-drag`; no markup                                                                          |
| Verdict classes and check / cross / minus icons on chips and extended text | reads `internals.states`, adds classes, injects icons (`draggables.ts`, `qti-extended-text-interaction.ts`)                   | the verdict tokens (`--qc-color-success`, `-warning`, `-error`); icons in `qc-item-correction-shown` |
| Select-point marker drawn as a pin with a verdict icon                     | one MutationObserver per interaction inside its shadow root (`select-point-interaction.ts`)                                   | `--qc-icon-marker` and the verdict tokens; a pin per verdict needs icon inputs (open)                |
| "Juiste antwoord" heading above the answer key                             | inserts an `<h2>` (`response-heading.ts`)                                                                                     | add it in `qc-item-answer-key-shown`                                                                 |
| Usage text next to every select-point interaction                          | inserts a `div.select-point-info` after it (`select-point-interaction.ts:77-85`)                                              | add it in `qc-item-rendered`: the text never changes, so once per render is enough (below)           |
| Re-run all of the above when scoring reveals verdicts                      | an Angular effect on its store plus a timed rescan, because verdicts change states without adding nodes (`test-container.ts`) | gone: `qc-item-answer-key-shown` and `qc-item-correction-shown` say when                             |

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

| Member       | What it is                                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `xmlDoc`     | The item. The template places it itself (`{{ xmlDoc }}`); a template without it renders no item.                                                                    |
| `identifier` | The item instance: the item-ref identifier, `#2` for a `with-replacement` clone; the same as `item.instance`.                                                       |
| `item`       | This item, with the fields of a stamp item (`StampItem`, in `<test-stamp>` below): `{{ item.index }}` is its question number. Unset until the test has computed it. |

Other keys in the template's data (`href`, `category`, `itemRef`, and the keys of `item` that
`StampItem` does not list) are kept but not part of this contract.

## `<test-stamp>` (`@qti-components/extended`)

`<test-stamp>` renders its `<template>` child again on every change, with a flat view of the test
part the candidate is in (`StampContext`). A template, or a host listening to the event, may rely on:

| Member                     | What it is                                                                                                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<template>` (child)       | What it renders, with the view above as its data (`{{ … }}`, `repeat`, `if`).                                                                                                      |
| `debug` (attribute)        | Prints the whole view above the template, for building one.                                                                                                                        |
| `view`                     | Who is looking: `candidate`, `scorer`, …                                                                                                                                           |
| `test.title`               | The test's title.                                                                                                                                                                  |
| `test.plugins`             | What test plugins keep, by plugin name (`test.plugins.bookmarks`, `test.plugins.zoom`).                                                                                            |
| `activeTestpart.items`     | Every item of the part once, in the order the candidate takes them, with the fields below.                                                                                         |
| `activeTestpart.sections`  | Every section of the part once, flat, a section before its subsections: `identifier`, `title`, `visible`, `active`, `completed`, `parentId`, `depth` and its own `items`.          |
| `activeTestpart.submitted` | The part was handed in: `submit()` of a simultaneous part, or a time limit on it. `false` until then, and always `false` in an individual part. Read it, not `numAttempts` (Q-64). |
| `activeItem`               | The item the candidate is on, the same shape; `{}` when a whole section is shown.                                                                                                  |
| `StampContext` (type)      | The view's type, with `StampItem` and `StampSection`; from `@qti-components/extended`.                                                                                             |
| `qc-stamp-context-updated` | Sent after every update, `detail` the view; bubbles, not composed. `qti-stamp-context-updated` is its alias until the next major.                                                  |

The fields of an item (`StampItem`), in `activeTestpart.items`, a section's `items` and
`activeItem` (decided 2026-12-10: a template decides what to show from them):

| Field                        | What it is                                                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `index`                      | Its question number in document order; `null` for an info item (`info-item-category`).                      |
| `active`                     | The candidate is on it.                                                                                     |
| `instance`                   | The item-ref instance (`#2` for a clone), for `<test-item-link item-id>`.                                   |
| `data`                       | The host's own fields from `itemData`.                                                                      |
| `title`                      | The item's title.                                                                                           |
| `categories`                 | The item-ref's `category` values.                                                                           |
| `numAttempts`                | Attempts ended so far.                                                                                      |
| `sessionControl.maxAttempts` | The attempts allowed, resolved from its `qti-item-session-control`; `0` is unlimited.                       |
| `valid`                      | Its responses meet the interactions' constraints.                                                           |
| `isDefaultResponse`          | Every response still has its default: the candidate has not answered.                                       |
| `hasCorrectResponse`         | A response declaration has a correct response or a mapping: something to mark against. Unset until fetched. |
| `score`                      | `SCORE`; `null` before it is set.                                                                           |
| `maxScore`                   | `MAXSCORE`; `null` when the item declares none.                                                             |
| `optimal`                    | The last ended attempt reached the best achievable outcome (`SCORE` = `MAXSCORE`, or the correct response). |
| `done`                       | The item session is closed, or in review or solution; never decided by the score.                           |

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

The controls a host places inside `<test-navigation>` (decided 2026-12-10: every element qti-player
places is public). Each acts on the test through a request, which you may stop (Hooks). Their other
attributes are on the element's documentation; a host relies on these. The ones from
`@qti-components/extended` are imported with `@citolab/qti-components/extended`, which registers them
all (Decided, 2026-12-12):

| Member                               | From                          | What it is                                                                        |
| ------------------------------------ | ----------------------------- | --------------------------------------------------------------------------------- |
| `<test-end-attempt>`                 | `@qti-components/test`        | Ends the attempt on the item on screen (`qc-test-end-attempt`).                   |
| `<test-submit>`                      | `@qti-components/test`        | Submits the test (`qc-test-submit`).                                              |
| `<test-feedback>`                    | `@qti-components/test`        | Shows the test feedback that applies where it is placed; hidden while none does.  |
| `access`                             | its attribute                 | `atEnd` (default): after `submit()`; `during`: after each outcome processing run. |
| `<test-bookmark>`                    | `@qti-components/extended`    | Marks the item on screen; the marks are in `state` (`session.plugins.bookmarks`). |
| `<test-item-link>`                   | `@qti-components/extended`    | Goes to an item, from a stamp template (`<test-stamp>` above).                    |
| `disabled`                           | its attribute                 | Reflected: a click does not go to the item (`?disabled` in a template).           |
| `<test-view-toggle>`                 | `@qti-components/extended`    | Switches `view` between candidate and scorer (`qc-test-switch-view`).             |
| `<test-zoom-in>`                     | `@qti-components/extended`    | Zooms the items in.                                                               |
| `<test-zoom-out>`                    | `@qti-components/extended`    | Zooms them out.                                                                   |
| `<test-zoom-reset>`                  | `@qti-components/extended`    | Back to the normal size.                                                          |
| `<test-character-sheet>`             | `@qti-components/extended`    | A sheet of characters the candidate can type into a text field.                   |
| `characters`                         | its attribute                 | The characters it offers, separated by spaces.                                    |
| `<test-feature-support-check>`       | `@qti-components/extended`    | Banner when the browser lacks what a test needs; slots `unsupported`, `limited`.  |
| `status`                             | its attribute                 | Reflected, set by the check: `supported`, `limited` or `unsupported`.             |
| `missing`                            | its property                  | The missing features (`id`, `label`, `level`), required first.                    |
| `<test-scoring-buttons>`             | `@qti-components/extended`    | Lets a scorer give the item on screen its score.                                  |
| `<test-scoring-feedback>`            | `@qti-components/extended`    | Says how the item on screen scored, in the texts below.                           |
| `data-text-correct`                  | its attribute                 | The text for a correct answer.                                                    |
| `data-text-incorrect`                | its attribute                 | For an incorrect answer.                                                          |
| `data-text-no-response`              | its attribute                 | When the candidate gave no answer.                                                |
| `data-informational`                 | its attribute                 | For an item that earns no points.                                                 |
| `data-score-unknown`                 | its attribute                 | When the score is not known yet (hand-scored).                                    |
| `data-in-progress`                   | its attribute                 | While the score is being worked out.                                              |
| `<test-show-correct-response>`       | `@qti-components/corrections` | Shows or hides the answer key of the item on screen.                              |
| `show-correct-text`                  | its attribute                 | Its label while the key is hidden.                                                |
| `hide-correct-text`                  | its attribute                 | Its label while the key is shown.                                                 |
| `no-correct-response-text`           | its attribute                 | Its label when the item has no correct response.                                  |
| `--button-selected-background-color` | its slots                     | The box and label while the key is shown.                                         |

The component token `--qc-color-bookmark` (on `<test-bookmark>`) is decided, not built (CONTRACT §8).
`<test-character-sheet>` has no width token: its sheet is `20em` wide, so `font-size` on the element
scales it (2026-12-14).

## Styling

What you style with, nothing else: the design tokens (qti-theme `CONTRACT.md` §8, §11).

1. **`--qc-*` variables** on `:root`, or on any element with `data-qti-theme` for a subtree. The
   tables below are all of them. Each also reads its old `--cito-*` name for one major. Most hosts
   need nothing else.
2. **The `--button-*` slots** on the `test-*` controls and plugins (decided 2026-12-08, below):
   `--button-size`, `--button-color`, `--button-background-color`, `--button-border-color`,
   `--button-border-radius`, `--button-hover-background-color`, `--button-active-background-color`,
   `--button-selected-color`, `--button-selected-background-color`, `--button-primary-color`,
   `--button-primary-background-color`, `--button-primary-hover-background-color` and
   `--button-primary-active-background-color`. Each also reads its old `--test-button-*` name for one
   major. The box (2026-12-14, below), with no old name: `--button-padding-inline`,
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

Not host API (decided 2026-12-10, "Hosts style with tokens only"): `::part()` and `:state()`, which
are ours (CONTRACT §3); selectors on our tags; `--qti-*` variables; class names and structure inside
our shadow roots; the theme's layers, `@layer qti-components.interactions.brand` included. When a
host needs a look the tokens cannot give, that is a missing token: ask for it. It comes as a new
input, a sheet or a component token (CONTRACT §8), never by making a `--qti-*` or a part public.

### What we promise

| Kind of change                                                                                     | Released as                                                    |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Rename or remove a `--qc-*` input, a `--button-*` slot or a component token; change what one means | Major, with the old name working and warning for that major    |
| Stop reaching a QTI element or vocabulary class                                                    | Major                                                          |
| A new `--qc-*` input, slot or component token                                                      | Minor                                                          |
| A different default look (a tier-2 value, a default shadow, spacing)                               | Minor, named under "Look" in the changeset; VRT baselines move |
| Paint that was wrong (a state not painted, a token not read)                                       | Patch                                                          |

Always true, in every release:

- **States paint, they never lay out.** Checking, dragging, a verdict or the answer key changes
  colour, border and shadow, never a box's size or place (CONTRACT §7).
- **The components work without the theme.** Load no `item.css` and every interaction is still laid
  out and usable; only the paint is gone.
- **A token you set wins** over the theme's default, on `:root` or on a `data-qti-theme` subtree.
- **Light and dark follow `color-scheme`**, and `prefers-reduced-motion` turns motion off.

Not promised: the exact pixels of the default look, parts and states, the specificity of our own
rules, `--qti-*`, our layers and mixins, and anything inside a shadow root.

**States of the host elements.** `qti-test` and `qti-item` carry `:state(loading)` while the test
or an item loads, so a loading indicator needs CSS only (#243; replaces the never-set
`navItemLoading` / `navTestLoading`). Kennisnet and CitoTestUit use it. Open: the one `:state()` a
host may still select under tokens only, or internal with a `qc-test-navigation-started` /
`qc-test-navigated` pair to drive a host's own indicator.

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

| You want to                           | Use                                                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| change item or test XML before render | `postLoadTransformCallback`, `postLoadTestTransformCallback`, `transformer.extendElementName`  |
| write your own interaction            | subclass `Interaction` from `@citolab/qti-components/qti-base` (guide: Extending interactions) |
| replace feedback rendering            | subclass `QtiFeedback`, or cancel `qc-item-feedback-show`                                      |
| add a review or stats view            | subclass a `Qti*Interaction` or `Qti*InteractionCorrection` class                              |
| build a navigation or overview        | `<test-stamp>` with a template; or read `qti-test.computedContext` with the functions above    |
| render a per-item template            | `<template item-ref>` inside `qti-test`                                                        |

Writing a plugin element of your own, one that consumes `computedContext` or `computedItemContext`
as a Lit context and sends requests, is not supported (decided 2026-12-10): the plugins are ours,
and a host places them. A host sets the test, session, config and QTI contexts through the properties
above.

## Types and helpers

Hosts also import these by name. They are public: within a major they keep working as described
here, and changing one needs a migration note. Found by reading what the hosts import (2026-12-07);
a package's root entry exports only what this page lists (2026-12-07, roadmap 5 phase 10), and its
`exports` map names every entry point, with no `./*` into `dist` (2026-12-07). Internals other
packages of ours share are in `<package>/internal`, which carries no compatibility promise: a host
that imports from it can break in any release. `@qti-components/utilities` has no public names and
is internal as a whole.

**Element classes are public as types.** Every element class (`QtiTest`, `TestContainer`,
`QtiAssessmentItemRef`, `QtiRubricBlock`, a `Qti*Interaction`, …) stays exported, so a host can type
a ref, a cast or an event detail with it, and `HTMLElementTagNameMap` and the JSX types can name
it. The class name is public; of its members, only the ones this page lists are. The rest are
internal, though TypeScript shows them and they carry no tag. Subclassing is supported only for the classes under
Extending; `qti-test` is not one of them. The base classes elements share (`QtiRule`,
`QtiConditionBase`, `QtiConditionIfBase`, `QtiConditionBranchBase`, `QtiConditionElseBase`,
`TestZoomControl`, `TtsButtonBase`) are exported as types only, the same way, and are not for
subclassing.

### Helpers

| Name                                                                                                                            | From                                                  | What it is                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `qtiTransformItem()`, `qtiTransformTest()`                                                                                      | `@qti-components/transformers`                        | The chainable item and test XML transformers, for use outside the transform callbacks.                                                                            |
| `transformItemApi`, `transformTestApi`                                                                                          | `@qti-components/transformers`                        | Their types: what the `postLoadTransformCallback` and `postLoadTestTransformCallback` receive.                                                                    |
| `getManifestInfo(url)`, `ManifestInfo`                                                                                          | `@qti-components/loader`                              | Reads an `imsmanifest.xml`: the test and its items.                                                                                                               |
| `configurePci()` on `transformItemApi`, `ModuleResolutionConfig`                                                                | `@qti-components/transformers`                        | Points an item's PCIs at their modules; the config type the callback returns. CitoTestUit uses both (found 2026-12-10, so `ModuleResolutionConfig` stays public). |
| `asSeed(value)`                                                                                                                 | `@qti-components/base`                                | Checks a stored seed and types it as a `Seed`; `undefined` when it is not one.                                                                                    |
| `registerCustomOperator(definition, operator)`, `unregisterCustomOperator(definition)`, `CustomOperator`, `CustomOperatorValue` | `@qti-components/base`                                | Supplies what a `<qti-custom-operator definition="…">` does, or overrides a built-in; the operator gets the child expressions' values.                            |
| `CustomElements`                                                                                                                | `@citolab/qti-components/react` (generated JSX types) | Every element and its attributes, for `JSX.IntrinsicElements`.                                                                                                    |

### Types

| Name                                                                                | From                          | What it is                                                                                                                                                 |
| ----------------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IQtiTest`, `ITestNavigationMixin`                                                  | `@qti-components/test`        | The members of `<qti-test>` as an interface, for typing the element where the class is not at hand.                                                        |
| `ComputedContext`                                                                   | `@qti-components/base`        | What `computedContext` holds.                                                                                                                              |
| `TestContext`, `ItemContext`                                                        | `@qti-components/base`        | What `testContext` and an item's context hold; deprecated with `testContext` (10.0, gone in 11).                                                           |
| `VariableValue`, `VariableDeclaration`                                              | `@qti-components/base`        | One variable's value, and its declaration.                                                                                                                 |
| `QtiTestCorrection`, `QtiItemCorrection`, `CorrectionConfig`, `CorrectResponseMode` | `@qti-components/corrections` | `qti-test` and `qti-item` with the corrections methods, and the corrections keys of `configContext`. Public since roadmap 5 phase 10 (decided 2026-12-09). |

### Types that public signatures use

Public because a member above takes or returns them; they change only with a migration note. Some
are on their way out with what uses them: the `Stored*` and `SessionContext` types go with
`testContext` and `sessionContext` (11).

| From                                 | Types                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@qti-components/base`               | `BaseType`, `Cardinality`, `ResponseVariable`, `QtiContextType`, `SessionContext`, `ComputedItemContext`, `ComputedTimeLimit`, `ItemRules`, `ItemLifecycleState`, `InteractionContext`, `ValidatableInteraction`, `FormAssociatedInteraction`, `ChoiceRole`, `ValidityKind`, `ValidityTrigger`, `ValidationDisplayMode`, `QtiMapping`, `QtiMapEntry`, `QtiAreaMapping`, `QtiAreaMapEntry`, `areaShape`, `InterpolationTableEntry`, `QtiExpression`, `QtiExpressionBase`, `QtiConditionExpression`, `QtiRuleBase`, `QtiVariableDeclaration`, `Calculate`, `TemplateVariable`, `SubmittedTestContext`, `RegisteredInteraction`, `ResponseInteraction`, `ResponseInteractionElement`, `ReadonlyInteraction`, `ResettableInteraction`, `ResponseValue`, `RecordValue`, `DeliveryOptionsInterface`, `ComputedItem`, `ComputedSection`, `ComputedTestPart`, `SessionControl`, `ConfigContext`, `QtiContext`, `Seed`, `View`, `OutcomeVariable` |
| `@qti-components/test`               | `QtiTestStateSession`, `QtiTestStateValue`, `QtiTestTiming`, `QtiTestStopwatch`, `QtiTestPluginState`, `QtiTestState`, `QtiTestStateItem`, `StoredTestContext`, `StoredSessionContext`, `StoredVariable`, `StoredValue`, `ItemVariableValue`, `PostLoadTransformCallback`, `PostLoadTestTransformCallback`, `Condition`, `ITestStateMixin`, `ITestProcessingMixin`, `IMyQtiTest` (the parts of `IQtiTest`); the event details `NavigationTarget`, `NavigationFailure`, `StateRefusal` and their map `PublicEventMap`, `PublicEventName`                                                                                                                                                                                                                                                                                                                                                                                                  |
| `@qti-components/elements`           | `PublicItemEventName`, `PublicItemEventMap`, `PublicEventDeclaration`, `FeedbackEventDetail`, `RubricPlacement`, `StimulusPlaceDetail`, `OutcomeEntry`, `OutcomeChangedDetails`, `OutcomesChangedDetails`, `SetOutcomesDetails`, `InteractionChangedDetails`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `@qti-components/processing`         | `QtiRule`, `QtiConditionBase`, `QtiConditionIfBase`, `QtiConditionBranchBase`, `QtiConditionElseBase`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `@qti-components/corrections`        | `Correctness`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `@qti-components/extended`           | `StampContext`, `StampItem`, `StampSection`, `TimerScope`, `TestZoomControl`, `TtsButtonBase`, `FeatureLevel`, `FeatureResult`, `SupportStatus`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `@qti-components/interactions-core`  | `DropzoneAutoSize`, `DropzoneAutoSizeTargets`, `MenuAutoSize`, `Choice`, `ChoiceInterface`, `ChoicesInterface`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `@qti-components/choice-interaction` | `Orientation`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

### The theme

| Name                                                                 | What it is                                                       |
| -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `@qti-components/theme/item.css`, `@citolab/qti-components/item.css` | The theme as a file, for the page.                               |
| `@qti-components/theme/item-css`                                     | The same as a string, for a container's `<template><style>`.     |
| `@qti-components/theme/native.css`                                   | The native-control look.                                         |
| `@qti-components/theme/tokens.json`                                  | The tier-1 inputs in the W3C design-tokens format (CONTRACT §8). |
| `@citolab/qti-components/corrections-css`, `/corrections.css`        | The correction paint (Styling, item 6).                          |

**What QTI-Editor builds on stays public** (decided 2026-12-10, user; it replaces the move to an
internal entry point the same day). QTI-Editor itself is internal, but these keep their paths:

| Name                                                            | From                                                              | What it is                                                                                         |
| --------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `MenuAutoSizeMixin`, `DropzoneAutoSizeMixin`, `VocabularyMixin` | `@qti-components/interactions-core` (and its `/mixins/*` entries) | The measuring and vocabulary mixins, for a host that renders the controls and handles them itself. |
| `<interaction>/styles`                                          | each `@qti-components/<x>-interaction`                            | The interaction's own `static styles`, for an editor that draws the same element.                  |

## Experimental packages

Published, but not covered by this page's promises until they leave 0.x: their API may change in
any minor. Their exports are tagged `@beta` in the API report.

- **`@qti-components/delivery`** (roadmap 1, T0): the delivery engine with no browser globals, for a
  Node server that runs the same rules as the browser. Its delivery state (the one source of truth,
  [delivery-state.md](delivery-state.md)), commands and effects are settled through roadmap 1 and the
  CitoTestUit pilot (roadmap 2). Hosts keep persisting `QtiTestState`, converted to and from it.

## Deprecated names

These still work for one major, then go. Each warns once in development.

| Deprecated                                                                                                                                                         | Use instead                                                                                                      | Note                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `configContext` (on `test-navigation`)                                                                                                                             | `qti-test.configContext`                                                                                         |                                                                                                                  |
| `initContext` (on `test-navigation`)                                                                                                                               | `qti-test.itemData`                                                                                              | Same array shape.                                                                                                |
| `updateOutcomeVariable(identifier, value)`                                                                                                                         | `setOutcomes([{ identifier, value }])`                                                                           | On the test and on the item.                                                                                     |
| `setOutcomeVariable(identifier, value)`                                                                                                                            | `item.setOutcomes([{ identifier, value }])`                                                                      | On the item.                                                                                                     |
| `qtiContext` (on `test-navigation`)                                                                                                                                | `qti-test.qtiContext`                                                                                            | Already an alias.                                                                                                |
| `test-url` / `testURL` (on `test-container`)                                                                                                                       | `qti-test` `src`                                                                                                 |                                                                                                                  |
| `item-url` / `itemURL` (on `item-container`)                                                                                                                       | `qti-item` `src`                                                                                                 |                                                                                                                  |
| `itemXML` (on `item-container`)                                                                                                                                    | `qti-item` `xml`                                                                                                 |                                                                                                                  |
| `computedContext` (property on `qti-item`)                                                                                                                         | —                                                                                                                | Internal: it provides `computedItemContext` to our item plugins.                                                 |
| `processResponse()` (on the inner item)                                                                                                                            | `qti-item.endAttempt()`                                                                                          | The inner item keeps it for `qti-test`.                                                                          |
| `resetResponses()` (on the inner item)                                                                                                                             | `qti-item.reset()`                                                                                               |                                                                                                                  |
| `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction`, `item-switch-correct-response-mode`                                            | the `qc-item-*` requests                                                                                         | Internal names today; handled next to the new ones.                                                              |
| `auto-score-items` (on `test-navigation`)                                                                                                                          | scoring that follows `submission-mode` (roadmap 1 T6)                                                            | Honoured until 11; in a simultaneous part it adds nothing (roadmap 1 T6). Not added to `qti-test` or `qti-item`. |
| `reportValidityAfterScoring` (in `configContext`)                                                                                                                  | nothing: validity reports when an attempt ends or a part is submitted; `validation-display-mode="none"` hides it | Honoured until 11.                                                                                               |
| `require-answer` (on `test-end-attempt`)                                                                                                                           | `allow-skipping="false"` / `validate-responses="true"` on the item's `qti-item-session-control`                  | Honoured until 11.                                                                                               |
| `disableAfterIfMaxChoicesReached`, `disableAfterMaxReached`                                                                                                        | `disable-at-max-choices` / `disableAtMaxChoices`                                                                 | Both keys still accepted in `configContext`.                                                                     |
| Old part and state names (`:state(drag)`, `::part(drags)`, `:state(dragging)`, `:state(placeholder)`, `::part(correction-correct)`, `:state(correct-response)`, …) | the CONTRACT §3 names (`chip`, `bank`, `lifted`, `used`, `correction candidate-correct`, `answer-key`, …)        | Set next to the new names; the theme reads only the new ones.                                                    |
| `navigate` unset or `null` to stop the test from starting                                                                                                          | `state` as a promise, or `start-at`                                                                              | `navigate` is the unit only, default `item`.                                                                     |
| `cito-*` events                                                                                                                                                    | the `qc-*` name                                                                                                  | Sent and handled next to the new name.                                                                           |
| `qti-stamp-context-updated` (from `<test-stamp>`)                                                                                                                  | `qc-stamp-context-updated`                                                                                       | Sent next to the new name.                                                                                       |
| `testContext` (on `qti-test`)                                                                                                                                      | `state`; `computedContext` in a plugin; `item(id)`                                                               | Reading works until 11; assigning it is ignored (T8d2).                                                          |
| `sessionContext` (on `qti-test`), `SessionContext` (type)                                                                                                          | `state`; `computedContext` in a plugin; `view`                                                                   | Reading works until 11; `view` follows the `view` property.                                                      |
| `postLoadTransformCallback`, `postLoadTestTransformCallback` (deprecated in 10.x, gone in 11)                                                                      | `qc-item-transform`, `qc-test-transform` (Hooks)                                                                 |
| `TestContext`, `ItemContext` (types)                                                                                                                               | `state` and `item(id)`                                                                                           | Deprecated with `testContext`; removed in 11.                                                                    |

`updateItemVariables(itemRefId, variables, state?)` stays as it is for now: it also sets the
item's `state`, which `setOutcomes` does not cover. Decide with the next item-tier change.

## Size

| Surface                  | Today                                            | `<qti-test>`                                                  | `<qti-item>`               |
| ------------------------ | ------------------------------------------------ | ------------------------------------------------------------- | -------------------------- |
| Elements a host talks to | test: 3, item: 2, plus the inner item            | 1 (+ item handle)                                             | 1 (+ item handle)          |
| Properties               | ~14 over the test elements, 6 over the item ones | 10, plus 8 delivery options                                   | 9, plus 7 delivery options |
| Methods                  | ~12, two names for setting an outcome            | 8 (+ 2 on the item)                                           | 7                          |
| Events to listen to      | 18, plus `cito-*` aliases                        | 14                                                            | 10 (shared `qc-item-*`)    |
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
- **Deprecations:** `cito-*` aliases and moved properties warn once in development.
- **Contract stories:** every member on this page has a story whose play function fails when the
  member breaks (#240), plus tests that use the library the way each host does (#251).
  `tools/host-api/host-api-stories.spec.ts` reads the members from the reference sections above and
  fails when one has no `.api` (or `.config`) story of its element that names it, except a
  shrink-only list of today's gaps, each with its reason: not built yet, or a story still to write
  (2026-12-08). It checks that a story names the member; that the play fails when it breaks is for
  review. A name it cannot tell apart (the item's `disabled` and `<qti-item>`'s) stays on the gap
  list by name.
- **Styling:** hosts style with tokens only (Decided, 2026-12-10). Every part and state is still
  documented with `@csspart` / `@cssstate` for our own sheets (CONTRACT §3, rule 10); a spec that
  fails on an undocumented one is planned (roadmap phase G5). The theme reads every `--qc-*`
  variable and declares none (CONTRACT §8).
- **Not enforceable:** a host can still set `--qti-*`, select a part or a state, and query open
  shadow roots. This page says it is unsupported; closing the shadow roots would break hosts today.

## Decided

- **The data of `<template item-ref>` is host API** (2026-12-14, user). The qti-player cookbook's
  Peilinglezen page shows a section's questions together and could not number them: a stamp sees
  the whole part, so inside the template it cannot tell which question it sits next to, and the
  template's data was not in the contract. It already held what was needed: public now are
  `xmlDoc`, `identifier` (the item instance) and `item` with the `StampItem` fields, so
  `{{ item.index }}` prints the question number. Kept out: `itemRef` (the element itself; a host
  that needs more asks for a field), `href` and `category` (no host asked; `item.categories` has
  the categories), and `item`'s keys beyond `StampItem` (`externalScored`, `rules`, `lifecycle`,
  `time`), which the stamp contract leaves out too.
- **Tokens for the button box and for feedback** (2026-12-14, user, issue #571, roadmap 5 phase 23).
  The qti-player cookbook gave up `::part(button)` and `::part(feedback)` for the host API, and lost
  looks no token gave. Added, each defaulting to today's look so nothing moves: five `--button-*`
  slots for the box (`--button-padding-inline`, `--button-border-width`, `--button-min-inline-size`
  on every button; `--button-justify-content`, `--button-gap` on the `test-*` controls, which lay out
  their own content), and three optional `--qc-*` inputs for feedback (`--qc-color-feedback`,
  `--qc-color-feedback-accent`, `--qc-shadow-feedback`), read on the feedback's own element so a host
  sets them per feedback; the theme cannot tell a correct from a wrong one (CONTRACT §9), the item's
  class can. New names only: no `--test-button-*` alias. Rejected, from
  `archive/design-tokens-update.md`: the feedback shadow following `--qc-depth` (default `0`, so the default
  bubble would lose the shadow that tells it from a rubric block); `--qc-feedback-style: bubble |
callout` with the accent read from a verdict class (`qti-feedback-correct` is an author's class,
  not 1EdTech's; style queries); publishing `--qc-color-base-200/-300/-border` for hosts to read (a
  `qc-` name is an input the theme never declares); moving the seven drag-and-drop and select-point
  inputs to component tokens (a rename hosts already use). Left for 10.x: a disabled look for the
  controls (`--button-disabled-*`; one page asked), and building `--qc-color-bookmark` (decided
  2026-12-10). `--qc-size-sheet` is dropped (user, 2026-12-14): the character sheet's width is in
  `em`, so `font-size` on `<test-character-sheet>` scales it; `--test-character-sheet-width` stays an
  internal fallback.
- **`disabled` on `<test-item-link>`** (2026-12-14, issue #569, 10.0). A host that limits which items
  the candidate may open from its own list (qti-player's Wikiwijs pages: a question opens once the
  one before it is reached) sets `disabled` on the link, `?disabled="{{ … }}"` in a stamp template;
  before, they set `inert` and dimmed the link with their own CSS. A disabled link does not send
  `qc-test-navigate` and paints the disabled look of the other test controls (`[disabled]`, no
  `:state()`: CONTRACT §3 keeps `disabled` as a state for interactions and choices). Every link now
  carries `role="button"` (unless the host set a role) and `aria-disabled`, as `<test-bookmark>`
  does. It is a host rule in a nonlinear part, not QTI, so nothing goes into `qti-decisions.md`.
  `<test-item-link>` joins the Test plugins table. Not done: keyboard focus on the link
  (`tabindex`), and `disabled` on `<test-section-link>`.

- **The toggle's on look is the `--button-selected-*` slots, not a selector** (2026-12-14, issue #572,
  user chose the slots and all the box's slots). `<test-show-correct-response>` paints
  `--button-selected-background-color` and `--button-selected-color` while the key is shown, and the
  neutral box from `--button-background-color`, `--button-color`, `--button-border-color` (a ring inside
  the box), `--button-border-radius` and `--button-size`. The neutral fallbacks are today's values, so a
  bare page looks the same; the selected ones are `Highlight` and `HighlightText`, as the TTS toggle's. Rejected: a documented `shown` attribute or a `:state(selected)` for the page to
  select (`:state()` and our attributes are not host API, Style row). `aria-pressed` stays on the host,
  where the role is; it is for assistive tech, not for styling.

- **A refused submit shows why; validation messages through a hook** (2026-12-14, user proposal, to
  design in roadmap 5 phase 24; 10.x, decided 2026-12-14).

  - End Attempt and Next stay enabled while the item is interacting with attempts left. A request
    that `validate-responses` or `allow-skipping="false"` refuses ends no attempt (no response
    processing, `numAttempts` unchanged), reports validity as a submit, so a too-few message shows,
    and says why: `qc-test-navigation-failed` for Next as now, a new `qc-item-attempt-refused`
    (`{ item, reason }`) for End Attempt. Today the controls are disabled instead, so the candidate
    never submits and a too-few message never shows.
  - `qc-item-validity-show` (cancelable) is sent by an interaction before it shows a validation
    message, on a change and on a submit, with the message, its kind and the response identifier;
    `qc-item-validity-hide` when it clears. Caught, the interaction shows nothing and the host shows
    it; not caught, `validation-display-mode` decides as now. The same pattern as
    `qc-item-feedback-show`. It is the way to choose which messages show once
    `reportValidityAfterScoring` is gone (11).
  - To weigh: the message for `allow-skipping="false"` with no response, where no interaction has
    one; one event per interaction (as they report now) or one per item on a submit; that a host
    that catches the event announces the message itself (behaviour spec A2).

- **The umbrella bundles the test plugins as `/extended`; one custom-elements manifest** (2026-12-12,
  user). Supersedes "Plugins ship in two packages" (2026-10-28) where it says extended is installed
  on its own, never through the umbrella, with the umbrella as a peer.

  - `@citolab/qti-components/extended` registers every plugin of `@qti-components/extended` and
    exports their classes, next to the root and `/corrections`; it loads in any order with either.
    One entry, not one per plugin: the bundle's code splitting already keeps what the plugins share
    in shared chunks, and per-plugin entries can come later as a minor.
  - `@qti-components/extended` becomes a package like the others the umbrella bundles: it imports
    `@qti-components/base`, `/test`, `/test/plugin-api` and `/elements` directly, has no peer on the
    umbrella, and is still published. A host imports it through the umbrella; on its own next to the
    umbrella it would load a second copy of base and its context symbols, like any other
    `@qti-components/*` package. Its `/react` entry is gone: the umbrella's `/react` lists the
    plugins too.
  - Why: the plugin API is internal (2026-12-10) and hosts do not write plugins, so extended was our
    own code on our own internal API in a package versioned apart from it; its peer range could not
    say "built from the same commit", and hosts paired versions by hand. One install, one version.
  - One manifest: the analyzer writes `custom-elements.json` at the root once; Storybook and the
    specs read it there, the umbrella's build copies it into `dist/` and publishes it
    (`package.json` → `customElements`, export `./custom-elements.json`), and the JSX types are
    written from it. A host checks its markup against it from `node_modules` (qti-player with
    wctools: unknown elements and attributes, deprecated ones), editors autocomplete from it. It
    lists what the JSX types list ("The custom-elements manifest lists only public members", below).
    Its module paths are our source paths, which the package does not ship.
  - Multi-word attributes on our elements are kebab-case and named in the source
    (`attribute: 'show-correct-text'`), as CLAUDE.md asks. The corrections buttons' labels were Lit's
    run-together defaults (`showcorrecttext`, `hidecorrecttext`, `nocorrectresponsetext`, the
    candidate-correction texts) and become `show-correct-text`, `hide-correct-text`,
    `no-correct-response-text`, `show-candidate-correction-text`, `hide-candidate-correction-text`,
    without an alias (10.0 is the break). `requestTimeout` becomes `request-timeout`, as this page
    already named it. The analyzers (open-wc's and wc-toolkit's cem-generator) write a default Lit
    attribute under the property's camelCase name, which HTML cannot set; with every multi-word name
    explicit that never reaches the manifest. `tools/cem/attribute-names.spec.ts` fails on a capital
    or a run-together name.
  - Rejected: one entry per plugin (15 more host-API members), a split manifest per package (two
    files for one install), reading the manifest from a qti-components checkout next to the host
    (one machine only), and a plugin that lowercases default names (a custom script where the
    source can say it).

- **Hooks are events; the transform callbacks and stimulus placement become events** (2026-12-12,
  user; to build in roadmap 5 phase 22, 10.x). Supersedes "It must return a value: a callback
  property" in Hooks.

  - `qc-test-transform` and `qc-item-transform` (`{ transformer, itemRef?, waitUntil }`) replace
    `postLoadTestTransformCallback` and `postLoadTransformCallback`. A listener changes the XML in
    place through `detail.transformer` (its methods edit one shared document and return it), and
    calls `detail.waitUntil(promise)` for async work; we wait for every promise, then render. Several
    listeners add up, so a plugin and the host can both take part; a property holds one function,
    and the next assignment drops the first. The callbacks keep working through 10.x, run after the
    listeners, warn once, and go in 11. Rejected: `respondWith` here (one listener's result
    replaces the rest; it stays the form for a hook that replaces our default, backend scoring);
    the names `qc-post-load-…-callback` (they say how we call it, not what happens).
  - `qc-item-stimulus-place` (`{ identifier, href, element, item }`, cancelable) makes the internal
    `qti-assessment-stimulus-ref-connected` public, as `qc-item-rubric-place` did for rubric
    blocks. Not caught, the text loads into the item's `[data-stimulus-idref]` slot as now; caught,
    the host loads and places it (qti-player's examen column, CitoTestUit's own code). The old
    name stays as an alias for one major.
  - Built for 10.0, ahead of the rest of phase 22 (2026-12-14, user; #573). `item` is the item's
    identifier, as in the other `qc-item-*` details (the element is `element.closest('qti-assessment-item')`);
    `href` is the URL we would load, resolved against the item. `element` is the
    `qti-assessment-stimulus-ref`, and its `updateStimulusRef(target)` is host API: it loads the text
    through our transformer and places the whole `qti-assessment-stimulus` in `target` (paths resolved,
    `xml:lang` kept), which a host's own fetch would lose. A cancelled stimulus counts as placed
    at once: the test does not wait for the host's text before `qc-test-navigated` (a `waitUntil`
    can be added later). The internal event is still sent after it, so a host on the old name keeps
    working until 11. QTI's side: `plans/qti-decisions.md` Q-67.
  - The rule: a hook that changes what we are about to do is an event with `waitUntil`;
    one that replaces what we do is a cancelable event with `respondWith`. Hooks then come in one
    form, apart from the `<template>` children for markup and CSS.
  - To design in phase 22: a listener must be added before the XML loads (in the module that sets
    `src`, as with the property today); whether the "prepare" hook ("The basic profile is not in
    10.0" below) is `qc-test-prepare` with `detail.seed`.

- **`qc-item-rendered` keeps the item as `detail`, and its order** (2026-12-11, user; issue #550,
  closed without a code change, from the CitoTestUit upgrade report). The `{ item, refIdentifier }`
  shape this page listed as the target is dropped. The event stays ahead of the test: right after
  it, in the same task, the test sets the item's `assessmentItemRefId` and restores its values from
  `state`. A host reads the ref id in a microtask (CitoTestUit's `declarationTracker.ts` does) and
  writes variables through `qtiTest.setOutcomes(outcomes, itemRefId)`, never on the item. The
  event's JSDoc and `docs/public-api.mdx` say so. The `cito-item-rendered` alias keeps its 9.x
  `detail`. Renaming `assessmentItemRefId` to `refIdentifier` ("The item you get from `item(id)`")
  is separate and unchanged.
- **Test feedback shows where the host places `<test-feedback>`** (2026-12-10, user; #197,
  issue #322). `qti-test-feedback` still renders nothing where it is declared. A host places
  `<test-feedback>` (default `access="atEnd"`, shown once the test is submitted) or
  `<test-feedback access="during">` (after each run of outcome processing); it shows a copy of the
  content of the feedback that applies, styled by the page, and is hidden while none applies. No
  "feedback" navigation target and no `<test-show-feedback>` button, which #197 proposed: feedback is
  not an item or a section. Part scope waits for roadmap 1 T7. The QTI side is
  [qti-decisions.md](qti-decisions.md) Q-62.
- **The shrink: what no host uses** (2026-12-10, user, roadmap 5 phase 10). A survey of the
  reference sections against the four hosts' migration files (read, not run) found about 45
  members none of them uses. Asked per group; what was not named goes `@internal`.

  - **Stay public**, though no host uses them yet: on `qti-test` `endAttempt(itemId?)`,
    `reset(itemId?)` and `requestTimeout`; `sectionsInOrder`, `activeTestPart` and
    `activeSection`; the item handle's `identifier` and `refIdentifier`;
    `qc-item-feedback-hidden` and `qc-test-update-plugin-state`; all of `<qti-item>` (`xml`,
    `view`, `configContext`, `qtiContext`, `postLoadTransformCallback`, the delivery options,
    `getOutcome`, `reset`, `showCandidateCorrection`, `qc-item-loaded`, `qc-item-load-failed`,
    `qc-item-state-changed`, and its four requests); `allow-reorder`, `pci-sandbox`, `pci-allow`;
    `customElementRegistry`; `<test-lock>` and `unlock()`; the stamp's `debug`, `view` and
    `test.title`; `getManifestInfo` / `ManifestInfo`; the `registerCustomOperator` family;
    `VariableDeclaration`.
  - **Go `@internal`**: `computedItemContext` (it moves from `@qti-components/base`'s root to
    `@qti-components/base/internal`; our item plugins, `item-show-candidate-correction`,
    `item-show-correct-response` and `item-print-variables`, import it from there; it leaves the
    umbrella's root and the public `.d.ts`); `getItemByUri`; the rest
    of `plugin-api` (`listenPublic`, `PUBLIC_EVENTS`, `pluginState`); the item events'
    `dispatchPublic` / `listenPublic`; the `data-state` fallback note for hosts' own `:state()`
    rules.
  - **`--qc-color-order-placed`, `-content` and `-border` leave tier 1.** Only our Storybook
    preset sets them, not qti-player's presets (checked 2026-12-10). The order interaction reads
    an internal `--qti-*` name that defaults to the chip's look. They came in during the 10.0
    prereleases, so they go without an alias.
  - **`computedContext`: hosts read it, they do not consume it.** Corrects "`computedContext` is
    internal" below: CitoTestUit passes it to `bookmarkedItems()`, and Kennisnet, CitoTestUit and
    Examenkompas to `itemsInOrder()` / `activeItem()`. A host may read `qti-test.computedContext`
    and pass it, or a test part of it, to the functions from `@qti-components/test`, which stay
    public, so `ComputedContext` stays public as a type they take. Consuming it as a Lit context,
    to write a plugin element of your own, is internal.
  - **Styling under tokens only**: QTI element names (`qti-assessment-item-ref`,
    `qti-item-body`, `qti-feedback-block`) and the QTI shared vocabulary classes an item carries
    stay host API: they are 1EdTech's and the item's. `@layer qti-components.interactions.brand`
    is no longer host API; it stays ours, for the brand presets.
  - **New public rows arrive with their `.api` story** in the same PR (qti-player's plugin
    elements, the stamp's item fields); the request hooks, not built yet, are gaps until phase 21.
    Corrected the same day, tagging (roadmap 5 phase 10): `ModuleResolutionConfig` stays public,
    because CitoTestUit imports it for `configurePci` (`frontend/packages/data/src/lib/qti.ts`); the
    survey had missed it. The Lit context objects (`computedContext`, `configContext`, `qtiContext`,
    `sessionContext`, `testContext` as imports) are internal: a host sets the contexts through the
    properties of the same name.

- **What a host may use, after the qti-player check** (2026-12-10, user, roadmap 5 phase 10;
  found reading qti-player's source, not run).

  - **The stamp's item fields are public.** A `<test-stamp>` template may use every field of an
    item in its view to decide what to show: besides `index`, `active`, `instance` and `data`,
    also `numAttempts`, `maxAttempts`, `optimal`, `done`, `score`, `maxScore`, `valid`,
    `isDefaultResponse`, `hasCorrectResponse`, `categories` and `title`. `StampItem` lists them
    itself, so it no longer leans on `computedContext`. Found in the shrink (2026-12-10, read from
    source): `maxAttempts` is not a field; qti-player's templates read `undefined`
    (`examples/formatief/index.html:172`). The attempts allowed are `sessionControl.maxAttempts`.
    `hasCorrectResponse` was there once the item is fetched (the item's facts), but untyped; typed
    on `ComputedItem` the same day.
  - **`computedContext` is internal** (narrowed the same day, see "The shrink" above: hosts may
    read it, not consume it). Elements that read it are written by us: a host places our plugins
    and does not write its own. `@qti-components/test/plugin-api` (`dispatchPublic`,
    `controlStyles`) is internal with it; qti-player's `test-color-scheme` example gets a
    migration entry. Rejected for now: a plugin API for hosts; it can come in a minor.
  - **`<template><style>` in `test-container` and `item-container` stays**, for our own sheets
    that must reach inside the shadow root (`corrections-css`). Tokens set on `qti-test` or
    `qti-item` reach the items without it.
  - **Hosts style with tokens only.** A host sets the design tokens, the tier-1 `--qc-*` inputs
    and the `--button-*` slots, and nothing else: no `::part()`, no `:state()`, no selectors on our
    tags. Parts and states stay our own vocabulary (CONTRACT §3), for the theme and our packages'
    sheets. Where a host's look cannot be had with tokens, we add a token rather than open a part.
    This changes CONTRACT §11 and Styling → What we promise. Found, reading the four hosts' CSS
    (2026-12-10, from source, not run; their checkouts are on 7.x and 9.3): most of their part and
    state rules are colours, radii and borders the existing tokens cover. What was not covered,
    decided 2026-12-10 (user); tier 1 stays small, at most one new core input:

    - **Text size: no token, it inherits.** Buttons and the inline choice already inherited; the
      text entry's and extended text's field had `font-size: 1rem` (`@mixin field-typography`),
      now `inherit`. A host sets `font-size` on `qti-test` or `qti-item` (Kennisnet,
      Examenkompas, qti-player). `--qc-font-size` is added only if inheriting cannot work.
    - **`--qc-color-selected`: dropped.** `--qc-color-primary` already means "selected or
      active" (Examenkompas).
    - **Hover tint and the radio dot: tier 2.** Derived from primary and base, and from
      `--qc-size-selector`. Each gets an optional tier-1 input defaulting to that derivation (the
      `--qc-color-focus` pattern) only where a host's look cannot be had otherwise (Kennisnet,
      Examenkompas).
    - **The answer-key outline: a token of the corrections sheet**, documented there, not tier 1
      (CitoTestUit turns it off).
    - **`--qc-color-bookmark` and `--qc-size-sheet`: component tokens** on `<test-bookmark>` and
      `<test-character-sheet>` (`@qti-components/extended`), documented with `@cssprop`
      (`--qc-size-sheet` dropped 2026-12-14: the sheet's width is in `em`, `font-size` scales it). Like the
      `--button-*` slots they are host API outside `qc.tokens.json`: renaming one is a major,
      the old name aliased for that major (qti-player's Examenkompas example).

    Not a token matter, so lost to hosts:
    layout and hiding of parts (Kennisnet hides the order's drag bank, Examenkompas sticky
    columns), icons, decoration (Examenkompas's correct-answer gradient), and focus rings removed
    with `:focus` (a library fix: `:focus-visible`). Styling the item's own content (tables,
    images, vocabulary classes) is not ours and stays theirs. A `--qc-*` set below the root does
    not re-derive tier-2 values (CONTRACT §8), which element-scoped overrides run into.

  - **Every element qti-player places is public**, in the package it comes from:
    `<test-view-toggle>`, `<test-show-correct-response>` with its text attributes, the zoom
    buttons, `<test-character-sheet>`, `<test-scoring-buttons>` and `<test-scoring-feedback>`,
    `<test-bookmark>`, `<test-submit>` and `<test-end-attempt>`. They get rows in the tables in the
    phase 10 shrink.
  - **The request events are the hooks.** A request a plugin sends (`qc-test-navigate`,
    `qc-test-end-attempt`, `qc-test-submit`, `qc-test-switch-view`, `qc-test-set-outcomes`, and
    the item's requests) is cancelable and bubbles to `qti-test` (or `qti-item`) before we act on
    it: a host that calls `preventDefault()` stops our default and does it itself, for example
    asking about unanswered questions before `qc-test-submit`. Not caught, we act as now. A method
    the host calls itself sends no request, so it is not a hook. qti-player already listens to
    these requests this way. Rejected: a second, cancelable event per action next to the request
    (two names for one moment). The backend-scoring hook (phase 21) follows the same pattern.

- **As private as possible in 10.0; four hosts** (2026-12-10, user, roadmap 5 phase 10). The public
  API is what Examenkompas, CitoTestUit, Kennisnet and qti-player use; it can broaden in a minor.
  qti-player is a host like the others: it uses only members this page lists. QTI-Editor becomes
  internal; what it builds on (the mixins, each interaction's `/styles`) stays public with its
  paths (narrowed the same day, user: no move to an internal entry point). Peilinglezen is not named and gets no public promise. Every
  exported name this page does not list is tagged `@internal`, and a CI gate fails when an API
  report has a public name this page does not list (`host-api-reports.spec.ts`). Narrowed the same
  day (user): the published `.d.ts` is not trimmed, and class members are not tagged one by one; a
  class's members are public only where this page lists them, and a host that reaches further is
  on its own. Rejected: a trimmed `.d.ts` (`dtsRollup` with `publicTrimmedFilePath`), which breaks
  `@qti-components/extended`'s published types (they import the plugin API) and the members
  subclassing hosts override, and changes nothing at runtime; tagging some 1,200 members, for a
  rule this page already states; `stripInternal`, which breaks our own build (phase 10 → Found).
- **Kennisnet's formative flow moves onto QTI** (2026-12-10, user, roadmap 5 phase 20), to shrink
  what it uses. Session control: its player inserts `<qti-item-session-control max-attempts="…"
show-solution="true"/>` with `postLoadTestTransformCallback`, so its packages do not change.
  Attempts: Nakijken ends the attempt through `<test-navigation>`, so `numAttempts` and
  `completionStatus` follow from QTI and its `updateItemVariables` writes go. Marks stay
  `showCandidateCorrection(true)`; the answer is `showSolution(true)`, or the corrections overlay
  (`solution-display="overlay"`) if it wants the key beside the answer. Breaking entries in
  `kennisnet.md`. To check first: whether its items carry response processing or only its backend
  scores (`setOutcomes` stays for hand-scored items, Q-54), and whether QTI's solution state matches
  what it shows after Nakijken.
- **Backend scoring through a hook** (2026-12-10, user proposal, to design in roadmap 5 phase 21).
  A cancelable event named with the plain verb (for example `qc-item-response-process`): the host
  calls `preventDefault()` and `detail.respondWith(promise of outcomes)`. Not caught, the item's own
  response processing runs as now. Caught, the library waits, applies the outcomes, ends the
  attempt and sends `qc-item-attempt-ended` (listed under Hooks). An event that
  lets a host do something else and stop our default is the pattern for hooks in general. To weigh:
  a callback property instead; whether it fires on every ended attempt and also at `submit()` of a
  simultaneous part, where it likely needs a batch form.

- **The solution state** (2026-12-10, user, roadmap 5 phase 18; qti-decisions.md Q-56).
  `show-solution` follows QTI: it allows the candidate to enter the solution state of a closed
  item; it shows nothing by itself. The core enters and leaves it (`showSolution(show)` on
  `qti-test` and `qti-item`, the `<test-show-solution>` control); there each interaction shows the
  declared correct response in place of the candidate's, disabled, without changing the response,
  and leaving it brings the candidate's back. No core option changes this. The corrections package
  keeps its own look as its own option, `solution-display="overlay"` on its elements; right/wrong
  marks are only `showCandidateCorrection()`, never tied to `show-solution`. Hosts that relied on
  the correct response appearing when the attempts were used get a host-migration entry. Rejected:
  a `show-solution-method` attribute on the core with `qti`, `correction` and `full` (a non-QTI
  switch in the core, named like a QTI attribute; `full` collides with the corrections term);
  showing the solution automatically when the item closes (QTI says the system may offer a way in).
  Built in two parts (2026-12-10, user): 10.0 has `qti-test.showSolution()`, which enters and
  leaves the state; what it shows, `<test-show-solution>`, `solution-display` and the host-migration
  entries come in 10.x ([show-solution.md](show-solution.md)).

- **`<test-navigation>` is not deprecated** (2026-12-09, user, roadmap 5 phase 10; found by the
  Kennisnet host-shaped tests). It stays the element that handles `qc-test-end-attempt`, closes
  used items and provides `computedContext`: a host places it inside `qti-test`, around
  `test-container` and the controls, and plugins sit inside it. The example at the top shows it;
  its row under Deprecated names is gone. Its properties `configContext`, `initContext`,
  `qtiContext` and `auto-score-items` stay deprecated aliases of what `qti-test` has. No host
  changes: every host places it. Rejected for 10.0: reviving the fold into `qti-test` (withdrawn
  2026-10-30); a fold later only adds, so it needs no major.
- **"Answered" is read in a `<test-stamp>` template** (2026-12-09, user; found by the Kennisnet
  host-shaped tests). A host that needs, for every item, whether it is answered reads each item's
  `valid` and `isDefaultResponse` from `computedContext` in a `<test-stamp>` template inside
  `<test-navigation>`. No host property, and no plugin of the host's own. `kennisnet.md` says so,
  and the "answered" `it.todo` in `apps/e2e/src/tests/hosts/kennisnet.spec.ts` becomes a test
  (roadmap 5 phase 10). Rejected: deriving it from the response in `state` (the host would repeat
  our rules) and a new host property (more surface in 10.0; it can still come in a minor).
- **A hand-scored verdict comes from the score** (2026-12-09, user; found by the Kennisnet
  host-shaped tests; [qti-decisions.md](qti-decisions.md) Q-54). With candidate correction shown,
  an interaction that has no correct response, such as a hand-scored extended text, takes its
  verdict from the item's `SCORE` against `MAXSCORE`, which the host sets with `setOutcomes`. One
  verdict per item, not per interaction. The extended-text correction's `candidate-correction`
  attribute goes: it was never host API, and a 1EdTech element takes only `data-*` attributes.
  Kennisnet gets a breaking entry (roadmap 5 phase 10). Rejected: listing the attribute as
  `data-qc-candidate-correction`.
- **The corrections types are public** (2026-12-09, user; found by the Kennisnet host-shaped
  tests). `QtiTestCorrection`, `QtiItemCorrection`, `CorrectionConfig` and `CorrectResponseMode`
  from `@qti-components/corrections` are public types (Types), so a TypeScript host can type the
  corrections methods and the corrections keys it passes through `configContext`. They lose
  `@internal` before phase 10 strips it. The corrections attributes this page promises
  (`correct-response-mode`, `full-correct-response-only-when-incorrect`, Delivery options) are not
  built yet; they come in a 10.x minor, which only adds.
- **The basic profile is not in 10.0; it is an experiment after the release** (2026-12-09, user,
  roadmap 5 phase 19, parked). 10.0's `qti-test` keeps every feature. The sizing showed that even a
  partial (a) is about 1¼ phases, and the test features as modules are as large, so neither goes
  into 10.0. After 10.0 the basic profile and the feature modules are tried on a branch of their
  own, not on `next`, and what comes of it is decided then. Removing a feature from `qti-test` after
  10.0 is a break (11), so a basic that ships before 11 is an extra entry point, which is (b) below.
  The plan, the sizing and the open shapes stay in [feature-modules.md](feature-modules.md) → The
  basic profile.

  What was discussed (2026-12-04 to 2026-12-08), kept for the experiment: a frontend-only test
  without simultaneous submission, time limits, selection and ordering, section-refs, branch rules,
  pre-conditions and `allow-review`; a test that uses them is refused, the server resolves or runs
  them. Removing behaviour from `qti-test` later is a break, so the choice was:

  - (a) 10.0's `qti-test` is basic; the rest is opt-in entry points or the server.
  - (b) 10.0 keeps everything; basic is an extra, lighter entry point in a 10.x minor.

  Leaning (a) (user, 2026-12-08) until the sizing; parked 2026-12-09.

  Sized 2026-12-08 ([feature-modules.md](feature-modules.md) → Sizing option (a); roadmap 5 phase
  19): all of (a) is about 2½ phases. A partial (a) is about 1¼: basic refuses all five features,
  and selection, section-refs, branch rules and pre-conditions leave its code; time and simultaneous
  submission, woven through `test-navigation`, follow in 10.x. With the umbrella kept full, no
  day-one host changes either way. The shapes below have a recommendation there.

  To decide when the experiment ends, for host API:

  - **The entry points:** which package names hosts import for basic and for the advanced profile, and
    whether the umbrella `@citolab/qti-components` stays full.
  - **The "prepare" hook:** a `qti-test` member that runs steps on the authored test with the seed,
    before render (selection and ordering are the first). `postLoadTestTransformCallback` gets no
    seed and runs after selection, so it does not serve. Name and shape open.
  - **Selection no longer automatic** (in basic, or everywhere under (a)): host-migration entries
    for every host whose tests use `qti-selection` or `qti-ordering shuffle="true"`. CitoTestUit
    has entries for both from T4; its content was not searched. Other hosts not surveyed.
  - **CitoTestUit is simultaneous:** convert its content to individual with `max-attempts="0"`, or
    keep it on the advanced profile or the server.
  - **The refusal:** which error or event a host gets when basic refuses a test, and what it lists.
  - **Adaptive items** in basic or not.
  - **Time is a module** (user, 2026-12-04; [feature-modules.md](feature-modules.md) → Time): limits
    and measuring both leave basic, so `clock`, `timing-save-interval`, `pause-when-hidden`, the
    time-limit fields of `computedContext`, `test-timer` and `test-time-up` become the module's.
    Under (a) that removes them from `qti-test` in 10.0, with host-migration entries for every host
    that uses them. Open: whether measuring (`duration`) goes too (proposed: yes, basic has no clock),
    and whether basic keeps a stored `timing` unread (proposed) or refuses it.
  - **"End this now":** a host command that ends the test, the test part or an item, and what basic
    does then (close, submit what it has, an event). Not about time: the server's time-up and a
    proctor's stop both use it. Name and shape open.

- **A load starts, then succeeds or fails, and a failure keeps the screen** (2026-12-08, user,
  roadmap 5 phase 9). Found in phase 10: `requestTimeout` was read by nothing, and a navigation to
  an unknown id blanked the screen. One lifecycle for every navigation:
  `qc-test-navigation-started` and `:state(loading)` on the test, then either
  `qc-test-navigated` or `qc-test-navigation-failed`, and `:state(loading)` clears on both. An item
  or stimulus XML that has not arrived after `requestTimeout` milliseconds (default 30000, `0` no
  limit) is aborted, as one that does not load: the navigation fails (`details` the error, a
  `TimeoutError` for the timeout) and the item that was on screen stays, usable. In a section, one
  item that fails fails the whole navigation; no partial section. Images and media inside an item
  are the browser's and not timed. Retrying is the host's: it calls `navigateTo` again or shows its
  own message. A test whose XML does not load is `qc-test-load-failed` (#19), in the same phase.
  Rejected: dropping `requestTimeout` (a host cannot time a load it does not start), retrying
  inside the test (how a network failure is handled in an exam is the host's call).

- **Time limits are measured from a settable clock** (2026-12-03, user, roadmap 1 T5b): `<qti-test>`
  has a public `clock` (`{ now(): number }`, milliseconds since the epoch), the browser's monotonic
  clock by default. A host that wants the server's time sets `clock = syncedClock(serverNow)`
  (`@qti-components/delivery`), which keeps the offset to the server's time once and goes on from
  the local clock. The time spent is saved in one optional `state.session.timing` (stopwatches for
  the test, each part, section and item; measured, never counted, and the time the test was closed
  never counts); the item's built-in `duration` variable waits for roadmap 1 T8.
  `computedContext.time` (and `time` on each part, section and item with a limit) gives the time
  spent and left in seconds. A server is the authority by running `timeLimitRules` from
  `@qti-components/delivery` on the saved timing and assigning a corrected `state`. Rejected: an
  attribute that switches between client and server time (a server clock is just another clock).
- **The host decides how time is saved and whether a hidden page counts** (2026-12-03, user,
  roadmap 1 T5b): two delivery options, `timing-save-interval` (seconds, default 10, `0` only when
  the page is hidden) and `pause-when-hidden` (default off: switching tabs does not stop the
  clock). Delivery options on `<qti-test>`, not attributes on `qti-time-limits`: that element is
  the author's and QTI's, while the save rhythm and the hidden-tab policy are the delivery's. The
  clock keeps real time when paused, so a server checking the timing agrees.
- **Time-up is an event; what follows is the host's** (2026-12-03, user, roadmap 1 T5b2):
  `<qti-test>` sends `qc-test-time-up` and does only what QTI requires without
  `allow-late-submission` (the item on screen is scored as it stands, the sessions in scope close).
  It neither submits the test nor blocks the screen: the host does, or places the `<test-time-up>`
  plugin (`@qti-components/extended`), which blocks the player and can submit.
  In a part with simultaneous submission (roadmap 1 T6) time-up scores nothing, since its answers
  were scored as they changed: the items under the limit are submitted before they close, each
  opened item's one attempt counted (`submitTestPart`), and a limit on the test or that part sends
  `qc-test-part-submitted` (2026-12-04, T5 follow-up; QTI 3 info model §2.8.2, §7.40).
- **What a time limit measures and ends** (2026-12-01, user, roadmap 1 T5; written here in T5c):
  an item's time (`duration`) counts only while its session is `interacting`, not in modal
  feedback, suspended, closed, review or solution. With `allow-late-submission="true"` nothing ends
  at `max-time`: the scope is reported `expired` and `late`, for the host to decide. `min-time` is
  reported only (`minTimeMet`), never enforced: no button is refused; it applies on the test and a
  part always, on a section and an item-ref in a linear part only. Test, part and section time
  stop while the test is closed; a wall-clock deadline is the host's, on its server. Out of scope:
  extra time from the PNP; `PART.duration` and `SECTION.duration` in outcome processing (T8).
- **The time left is shown both ways** (2026-12-01, user; name 2026-12-03, user, roadmap 1 T5c):
  in `computedContext.time` for a host to render, and by `<test-timer>` in
  `@qti-components/extended` (conformance T2-L2-D1), next to `<test-time-up>`. It reads
  `computedContext` and never counts on its own; `scope` picks the test, part, innermost section or
  item, `warn-at` sets the `warning` state.
- **Options against QTI** (2026-12-01, roadmap 5 phase 5): with no option set the core does what
  QTI says; every option that stays is a documented departure or a choice QTI leaves to the delivery,
  on the site page "Delivery options". Host evidence is read from source, not run.

  | Option                                | QTI says                                                                                         | Decision                                                                                                                                                                                                                                                                                                                                                                                              | Hosts                                                                   |
  | ------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
  | `auto-score-items`                    | individual part: process on submit; simultaneous: once at part end (impl. guide §4.1)            | deprecated in 10.0, still accepted on `test-navigation` with a warning, removed in 11; not added to `qti-test` or `qti-item`. In a simultaneous part it adds nothing: there every response change is processed in the background, feedback hidden, and submitting the part ends the one attempt (roadmap 1 T6, decided 2026-12-01). Roadmap 1 T6 (scoring that follows `submission-mode`) replaces it | CTU, EK, PL (all their browser scoring)                                 |
  | `report-validity-after-scoring`       | too few only matters on submit or end attempt; `validate-responses` blocks an invalid submit     | deprecated, removed in 11: validity reports when an attempt ends or a part is submitted (on `qti-test` this flips today's default, which reports nothing); `validation-display-mode` decides how                                                                                                                                                                                                      | CTU, EK, PL set it `false`                                              |
  | `validation-display-mode`             | nothing on presentation                                                                          | kept, all four values                                                                                                                                                                                                                                                                                                                                                                                 | CTU (`none`)                                                            |
  | `disable-at-max-choices`              | the candidate may go over `max-choices` and gets `data-max-selections-message`                   | kept, default off                                                                                                                                                                                                                                                                                                                                                                                     | CTU, EK (on `test-navigation`, no effect), Kennisnet (`qti-test.ts:74`) |
  | `allow-reorder`                       | nothing                                                                                          | kept, default on                                                                                                                                                                                                                                                                                                                                                                                      | none found                                                              |
  | `inline-choice-prompt`                | the item's `data-prompt`, else "platform defaults" (vocab §1.2.7.2): this option is that default | kept; `data-prompt` wins                                                                                                                                                                                                                                                                                                                                                                              | Kennisnet (`initTest.ts`, an older player, on `test-navigation`), CTU   |
  | `inline-choice-autosize`              | `qti-input-width-*` sets the width (vocab §1.2.7.1) and wins over it                             | kept, default on                                                                                                                                                                                                                                                                                                                                                                                      | none found                                                              |
  | `info-item-category`                  | item-ref `category` is the author's                                                              | kept, `qti-test` only; no derivation from "no interactions"                                                                                                                                                                                                                                                                                                                                           | CTU; EK recommended                                                     |
  | `pciIframe`                           | the PCI's isolation is the delivery's                                                            | two attributes, `pci-sandbox` and `pci-allow`; `configContext.pciIframe` stays the object over both                                                                                                                                                                                                                                                                                                   | none yet                                                                |
  | `timing-save-interval`                | nothing: how often the time is saved is the delivery's                                           | new in 10.0 (roadmap 1 T5b), default 10 s                                                                                                                                                                                                                                                                                                                                                             |
  | `pause-when-hidden`                   | time counts while the candidate session runs (§2.8.5); a hidden page is the delivery's call      | new in 10.0 (roadmap 1 T5b), default off                                                                                                                                                                                                                                                                                                                                                              |
  | `require-answer` (`test-end-attempt`) | `allow-skipping` and `validate-responses` decide it                                              | deprecated, removed in 11                                                                                                                                                                                                                                                                                                                                                                             | none found                                                              |

  Not delivery options, not reviewed here: plugin labels and settings (attributes on their own
  elements, `@qti-components/extended`), the corrections options (`@qti-components/corrections`),
  `navigate` and `start-at` (#328), `request-timeout` (loading, not QTI).

- **`computedContext` is derived, read-only** (2026-11-27, roadmap 1 T2c): `test-navigation`
  derives it anew on every update with one pure function, from the test model, the item facts, the
  contexts and `initContext`, never from the previous context; a host or plugin reads it and never
  writes it (a write is gone at the next update). Not frozen: the context symbol is typed
  `Readonly` (shallow), and its types are `readonly` throughout since T2d's tree. Its inputs are the
  test model, the item facts, `testContext`, `sessionContext`, `configContext`, `initContext` and the
  optimality of each item's last ended attempt (kept by `test-navigation`), until T3 and T8 move the
  candidate's state into `DeliveryState` ([delivery-state.md](delivery-state.md)).
- **`externalScored` comes from the item** (2026-11-27, roadmap 1 T2b): from `external-scored` on
  the item's `SCORE` outcome declaration only, as QTI puts it; host data never sets it, and both
  scoring plugins read that one field (`computedContext` item `externalScored`). A host that decides
  scoring itself sets the attribute in `postLoadTransformCallback`. Rejected: plugins reading
  `data.externalScored` (a non-QTI override).
- **Host data lives under `item.data`** (2026-11-28, roadmap 1 T2b): the fields a host gives per
  item (`itemData` on `qti-test`; `initContext` on `test-navigation` before phase 6) arrive as given under `data` on each `computedContext`
  item, `{}` when there are none, and override nothing the test, the item or the candidate's state
  gives. A restored `testContext` item likewise contributes only the fields an
  item context holds (`variables`, `state`, `readonly`, `disabled`). Stamp templates read
  `activeItem.data.<field>`.
- **`qc-stamp-context-updated`** (2026-11-27, roadmap 1 T2a, built 2026-11-30): `<test-stamp>`'s
  event takes a `qc-` name; `qti-stamp-context-updated` is sent next to it for one major (it never
  had a `cito-` name). Declared, with its alias, in `test-stamp/stamp-events.ts` (internal).
  `qti-computed-context-updated` keeps its name (roadmap 5 phase 14 was dropped).
- **The stamp's contract** (2026-11-30, user, roadmap 1 T2a): `stampContext` keeps today's keys
  (`view`, `test`, `activeTestpart`, `activeSection`, `activeItem`), typed `StampContext`, derived
  from `computedContext` on every update and holding only the test part the candidate is in. The
  documented contract is `view`, `test.title`, `test.plugins`, `activeTestpart.items` (every item
  of the part in document order, each its computed entry without `variables`),
  `activeTestpart.sections` (flat, with `parentId`, `depth` and own items) and `activeItem`: what the
  surveyed hosts read, the plugin state the bookmark and zoom docs show in a stamp, and what a
  section bar needs, so a host without lit (Angular, React) builds one declaratively with
  `<test-section-link>`. `<test-item-link>` and `<test-section-link>` are host API with it.
  `activeSection` stays, undocumented, so no template breaks. Rejected: top-level `items` and `sections` with
  `activeTestpart` as an alias (two names until 11), and dropping `activeTestpart` now (a break
  for Kennisnet and CitoTestUit for a shorter path).
- **The interaction message catalogue is host API** (2026-11-19, roadmap 6 I2): whatever a host
  can see or change of the announcements (message ids, translating or replacing a message) is
  listed on this page before I2 ships, and its ids are `qc-`. Its shape is open (Open decisions).
- **10.0 ships when the surface is final** (2026-11-18): the members on this page get their final
  names and shapes in 10.0; 10.x only adds members, and 11 only removes the deprecated aliases
  (ROADMAP.md → Releases). **A change towards QTI behaviour is a fix**, a minor with
  host-migration entries, not a break.
- **`computedContext` is the tree of the test; `stampContext` is the stamp's flat view**
  (2026-11-18, roadmap 1 T2a and T2d): `computedContext` holds all derived state in the structure
  of the `qti-assessment-test` (sections nested, item-refs in document order), for everything that
  subscribes to it; `@qti-components/test` exports helpers for flat readers (`itemsInOrder` and
  others). `stampContext` stays as `<test-stamp>`'s flat view of the current test part only,
  derived on every update. Why (the user's reasons): `computedContext` is the test as it is, so a
  plugin or host component reads the same tree an author wrote; flat is a presentation need of the
  stamp's non-recursive `repeat`, so it lives with the stamp, not in the model everyone reads; and a
  stamp shows where the candidate is, so other test parts add nothing (with T7 a candidate cannot go
  back to an earlier part). If whole-test progress is wanted, `test` gets a summary (an item count
  per part), not the other parts. Rejected: two flat lists in `computedContext` (a presentation
  shape in the model), the old depth-first `sections` alone (out of order, no visibility), and a
  tree with no flat view (stamp templates would need recursion).
- **The tree's shape** (2026-11-30, roadmap 1 T2d): `testParts[]` (`identifier`, `navigationMode`,
  `submissionMode`, `active`, `sections`); a section has `kind: 'section'`, `identifier`, `title`,
  `visible`, `active`, `completed` and `content`, its item-refs and subsections in document order;
  an item is `{ kind: 'item', instance, identifier, index, … }`. `instance` is what the candidate's
  state, `navItemRefId`, `navigateTo` and `itemElement` name an item by: the item-ref identifier,
  plus `#2`, `#3` for a `with-replacement` clone, whose `identifier` is the item-ref it copies.
  `itemOrder` and `allowSkipping` on parts and sections are gone. The types are read-only throughout.
  The helpers (`itemsInOrder`, `sectionsInOrder`, `activeTestPart`, `activeSection`, `activeItem`)
  are exported from `@qti-components/test` and its `plugin-api`. `<test-stamp>` keeps its template
  names; T2a makes its view the flat one decided above.
- **Scoring feedback's info text follows `configContext.infoItemCategory`** (2026-11-30, user, roadmap 1
  T2d): `<test-scoring-feedback>` shows `data-informational` for an item in the configured
  info-item category (an item with no number, `index: null`), no longer for a `category` field only
  host data set. Rejected: a hard-coded `dep-informational` in the item-ref's QTI categories.
- **Order reads only `min-choices` and `max-choices`** (2026-11-18, roadmap 6 F-10): QTI's
  attributes for order (info model §5.97), replacing the non-QTI `min-associations` and
  `max-associations`, with no alias (an alias would be a non-QTI switch). Hosts with
  hand-authored items that put the association attributes on order get a host-migration entry.
  Ships in 10.0, roadmap 5 phase 18 (moved to a 10.x minor on 2026-11-30, back to 10.0 on
  2026-12-04: everything 10.0 supports works as QTI says). It is a change towards QTI, so it counts
  as a fix, not a break ([ROADMAP.md](ROADMAP.md) → Releases).
  - Checked: TAO's runner, QTI.JS and Amp-up read only `min-choices` and `max-choices` on order
    and silently ignore the association attributes (their source, not run). QTI-Editor writes
    neither pair on order and drops both on import, and no fixture here carries them, so no
    editor-authored item depends on the old names.
  - Not checked: Kennisnet's and CitoTestUit's content, and what TAO's authoring writes.
  - Without `min-choices` (2026-12-08, user, roadmap 5 phase 18): QTI's default holds, every choice
    must be ordered for a valid response and `max-choices` is ignored (info model §5.97); before,
    an order was valid once one choice was placed. With `min-choices`, `max-choices` (unset: all) is
    the upper bound. The custom messages are `data-min-selections-message` and
    `data-max-selections-message` only. Rejected: keeping "valid at one" as a recorded deviation.
- **Item session control follows QTI only; no "optimal" stop** (2026-11-27, roadmap 1 T3): attempts
  are limited by `max-attempts` (0 unlimited), or for an adaptive item by `completionStatus`
  (implementation guide §4.4.2.1), and nothing else. `test-end-attempt` stays enabled while attempts
  are left, also when the last attempt was optimal, and Next in a linear part leaves the item (it is
  closed) whatever attempts are left (§4.1). `computedContext`'s `optimal` stays, as information
  only; `done` means the item session is over (closed, or in review or solution). A fix (10.x),
  shipped in T3b2b with host-migration entries.
- **Next in a linear individual part ends the attempt** (2026-11-27, roadmap 1 T3): on an item whose
  attempt the candidate has not ended, Next runs response processing, then closes the item. Skipping
  is Next with no response; `allow-skipping="false"` and `validate-responses` keep Next disabled while
  the response is the default or invalid (§4.4.2.6–7). Shipped in T3b2b, for every way Next is asked
  (`test-next`, `navigateTo`): a refused Next sends `qc-test-navigation-failed` with
  `details: { reason: 'allow-skipping' | 'validate-responses', itemId }`. "Not ended" is no attempt
  ended yet, or responses changed since the last one. From T3b2b `allow-skipping="false"` refuses only
  a skipped item (every response the default), no longer an invalid one; that is
  `validate-responses`' (§7.19).
- **A handed-in part is recorded** (2026-12-11, issue #558; `plans/qti-decisions.md` Q-64). The
  state keeps `session.submittedParts` (optional, absent when none; a version 1 state without it
  reads as none); `activeTestpart.submitted` in `<test-stamp>` and `computedContext`'s
  `testParts[].submitted` say whether the part was handed in. A part handed in before any item was
  opened is submitted too: `qc-test-part-submitted` carries `items: []`. A second hand-in changes
  nothing. A time limit on the test or the part hands it in; one on a section or an item does not;
  an individual part is never submitted. Hosts stop inferring it from `numAttempts`. No test-level
  flag yet (Q-64).
- **A simultaneous part is a paper exam** (2026-12-01, roadmap 1 T6; QTI 3 info model §2.8.2,
  §5.159, implementation guide §4.1). The candidate can change any answer until the part is
  submitted and sees no feedback before (`rules.mayShowFeedback` false; then `show-feedback`
  decides; `<test-scoring-feedback>` shows only `data-in-progress`). Every response change runs the
  item's response processing in the background without ending the attempt, and so does an item's
  first presentation (decided 2026-12-03), so an item left blank has the outcomes its processing
  gives no answer, not only its defaults: `numAttempts` stays 0,
  `completionStatus` is not set to `completed` (an `external-scored` `SCORE` item is left alone).
  The results of a background run are held until the part is submitted (decided 2026-12-08,
  roadmap 5 phase 18): the item's outcomes, a `qti-printed-variable` and the test's outcomes keep
  their values, no `qc-item-outcomes-changed` is sent, and the saved state keeps the held outcomes
  per item in `pendingOutcomes`, so a resumed part scores the items not opened again. Nothing ends an
  attempt before submission: `<test-end-attempt>` and `qti-end-attempt-interaction` are disabled,
  `qc-test-end-attempt` is ignored with a warning, and `auto-score-items` adds nothing. `submit()`
  submits the part (`submitTestPart` in `delivery`): each opened item gets `numAttempts` 1, a
  non-adaptive one `completed`, every session closes and locks, an unopened item stays
  `not_attempted`; nothing is processed again, then `qc-test-part-submitted`, then the test's
  outcome processing. Adaptive items are invalid in a simultaneous part (§5.159): they run as one
  attempt, without their loop; `qti-import` flags them. `submit()` and time-up set the held
  outcomes first. Deviation, documented (qti-decisions.md Q-3): the background runs process before
  the part is complete (§2.8.2, §4.6), which the candidate cannot see; only an expression that
  reads the moment it runs (`duration`) can differ from a run at submission. Replaces "`test-end-attempt` in a simultaneous
  part works as before until T6" (2026-11-28).
- **`allow-comment` is carried, not rendered** (2026-11-27, roadmap 1 T3c): `sessionControl.allowComment`,
  a `comment` in the item's state and a request to set it, refused unless the item allows comments and
  is `interacting`. The comment field is a host's or a qti-extended plugin's. Shipped in T3c with
  these names (chosen 2026-11-30): the request `qc-test-update-comment` `{ itemId, comment }`
  (`null` clears; a refused request changes nothing and logs a warning), `QtiTestStateItem.comment`,
  `computedContext` items' `comment`, and `rules.mayComment`.
- **The item session lifecycle is a transition table in `delivery`** (2026-10-30, roadmap 1 T3):
  `ITEM_LIFECYCLE` and a pure `transition(state, event, guards)` in `@qti-components/delivery`
  (shipped in T3a), with the six states info model §2.2.1 names plus `modalFeedback`, and QTI's
  events; no controller and no mixin, so a server runs the same rules. `test-navigation` calls it
  (T3b2). How the delivery keeps it: `delivery-state.md` → The item session lifecycle.
- **The item lock follows `done`** (2026-11-28, roadmap 1 T3b2b): an item whose session is over
  (closed, or in review or solution) is disabled, a completed adaptive item too; with
  `auto-score-items` nothing is locked; in a simultaneous part every item locks when the part is
  submitted (T6).
- **`allow-review` is reported, not enforced** (2026-11-30, roadmap 1 T3): `rules.mayBeginReview`
  says whether a closed item may be reviewed; what the candidate sees of a closed item with
  `allow-review="false"` is decided in T7 (a `todo` story holds the place).
- **Each computed item carries `lifecycle` and `rules`** (2026-11-28, roadmap 1 T3b2a): the item
  session's lifecycle state and an object of the rule answers, mirroring delivery's `itemRules` one
  to one (`attemptsLeft`, `attemptsUsed`, `interactive`, `done`, `mayEndAttempt`, `maySubmit`,
  `maySkip`, `mayShowFeedback`, `mayBeginReview`, `mayBeginSolution`). Grouped under `rules`, not
  flat next to `done`, so they never clash with host data keys. Set after host data, so `initContext`
  never overrides them. Optional in the type, since hosts build `ComputedItem` literals; always set by
  `test-navigation`. Hosts and plugins read `rules` instead of working a rule out from `numAttempts`
  and `sessionControl`.
- **Items in order: `itemOrder` and `itemsInOrder`** (2026-11-27, roadmap 1 T1, Elective T7): each
  `computedContext.testParts[]` carries `itemOrder`, its item-ref identifiers in document order, and
  `itemsInOrder(testPart)` from `@qti-components/test` reads the items in that order. `test-next`
  and `test-prev` follow it: with nested sections they used the depth-first section list, so a
  linear part refused Next where a section's item-refs and subsections interleave. Additive; T2d's
  tree of the test may replace both. **Replaced in T2d** (2026-11-30): `itemOrder` is gone, the tree
  is the order, and `itemsInOrder` reads it.
- **A `qti-assessment-section-ref` is included when the test is loaded** (2026-11-27, roadmap 1 T1,
  S9-L2-D1): `qtiTransformTest().load()` (so `test-container` with a URL) replaces each reference by
  the section it names, before ordering and the host's transform callback, as QTI's facade asks (info
  model §7.5). The merged section takes the reference's `identifier`, since one file may be referenced
  more than once; its URLs keep pointing at its own files. A merged test that repeats an item-ref
  identifier (one file of item-refs referenced twice) is rejected: QTI allows the repeat reference
  (§7.5) but requires unique item-ref identifiers (§5.6), and we invent no identifiers. A test given
  as a string (`testXML`, `parse()`) has no location to fetch from and keeps the reference, with a
  warning. Gap, roadmap 1 T8: branch rules should treat a referenced section as a leaf (§7.5), but
  nothing marks a merged section yet, so a rule can target a section inside it.
- **Section ordering follows QTI; a subsection stays a section** (2026-11-27, roadmap 1 T4): in a
  shuffled section a subsection moves as one block and stays in the test (its rubric blocks and
  session control with it), unless it is both `visible="false"` and `keep-together="false"`; only
  then do its children merge into the parent, carrying its `qti-item-session-control` (implementation
  guide §4.5.2). Before, every subsection of a shuffled section was lifted away, and
  `keep-together="false"` split a visible one. A `qti-ordering` with attributes or children other
  than `shuffle` is ignored, as §4.5.2 asks of an extension the engine does not know.
- **A `with-replacement` clone is its own item-ref, `item-3#2`** (2026-11-27, roadmap 1 T4): the
  rendered test gets a copy of the `qti-assessment-item-ref` whose `identifier` is the instance id
  (`itemInstanceId`: the first selection keeps `item-3`, the second is `item-3#2`), so navigation,
  `testContext.items` and `QtiTestState.items[].identifier` use the instance id and every existing
  state stays unchanged. `#` cannot occur in a QTI identifier, so no clone collides with an authored
  one. QTI addresses the second instance as `Q01.2.SCORE` (info model §7.47); mapping that lookup
  onto `item-3#2` is roadmap 1 T8.
- **`Q01.2.SCORE` reads one instance; a plain `Q01.SCORE` on a repeated item is NULL** (2026-12-03,
  user, roadmap 1 T8c): `qti-variable` maps `ITEMREF.n.VAR` onto the instance `ITEMREF#n` (`.1.` is
  the item-ref itself), and the item-ref is the longest prefix that names one, so identifiers with a
  `.` resolve. A plain lookup on an item selected more than once is NULL with a console warning in
  an individual part: §7.47 makes it "undefined" there (T8 decision 4). In a simultaneous part it
  is the last submitted instance since T8d3 (below); before that it was NULL there too.
- **Expressions read submitted responses; `testContext` and `state` keep the current ones**
  (2026-12-03 and 2026-12-04, user, roadmap 1 T8 decision 6 and the T8d3 questions; built in T8d3):
  an expression in the test (outcome processing, branch rules, pre-conditions, `qti-test-variables`,
  `qti-default`) reads each item's response variables as the candidate last submitted them, NULL
  before the first submission (info model §7.47). Responses only: outcome and template values and
  the test outcomes are the current ones, and so are the built-in `numAttempts` and `duration`.
  Submitted means an ended attempt in an individual part, and the part's submission (`submit()`
  or a time-up) in a simultaneous one; a restored `state` counts an item with `numAttempts` above 0
  as submitted. A plain `Q01.SCORE` on an item selected more than once in a simultaneous part is
  the instance submitted last, the later one in the test's order when they were submitted
  together. The values live in an internal context next to `testContext`; hosts see no new member.
  After a time-up submits items of a simultaneous part, the test's outcome processing runs (§2.9),
  as `submit()` runs it.
- **`testContext` is read only: assigning it is ignored with a warning** (2026-12-01 and 2026-12-03,
  user, roadmap 1 T8 decisions 2 and 8; built in T8d2): the candidate's values (each item's
  variables, interaction state and comment, and the test outcomes) live in one `DeliveryState`
  inside `qti-test`, and `testContext` is derived from it after every write, at once, so the next
  rule of an outcome processing run reads the write before it. Assigning `testContext` restores
  nothing and logs a warning that names `stateFromContexts` and `state`; changing it in place
  changes nothing. Its values are QTI's strings, as `state` always had them (a number passed to
  `updateItemVariables` reads back as `'3'`). `updateItemVariables` and `updateOutcomeVariable` are
  commands on that state and keep working. This reverses "both keep restoring" of 2026-11-18 for the
  assignment only; `stateFromContexts` stays.
- **Stored answers for items a selection leaves out are dropped, with a warning** (2026-11-27,
  roadmap 1 T4): 9.x ignored `qti-selection` and showed every item, so a resumed 9.x state can hold
  answers for items the seeded selection now leaves out. They are not restored, the next state
  written leaves them out, and a console warning names them. No repo fixture combines
  `qti-selection` with a stored state; hosts' content was not checked.
- **`stateFromContexts` is the converter, on `next` only** (2026-11-27, roadmap 1 T1e):
  `stateFromContexts(testContext, sessionContext?)` from `@qti-components/test` turns stored
  contexts into a `QtiTestState`; `qtiTest.state` reads the same JSON (from the live
  `DeliveryState` since roadmap 1 T8d2). It reads
  plain JSON as hosts stored it (no `type`, numbers as JSON numbers) and writes QTI's strings. Not
  on `main`: only CitoTestUit stores contexts, and it moves to `state` with the major.
- **A state that cannot be read is reported with `qc-test-state-refused`** (2026-11-27, roadmap 1
  T1e): a declared event next to `qc-test-state-changed`, `{ message, state }`, and the test goes
  on without the state (the console warning stays). A state assigned before the test loaded is
  reported once it has, where a listener on the page hears it. The event is new in 10.0, so it has
  no `cito-` alias.
- **Stored 9.x states keep restoring** (2026-11-18): a version 1 `QtiTestState`, and the
  `testContext` + `sessionContext` that 9.x hosts stored, restore on `next` (through
  `stateFromContexts` from 10.0: assigning `testContext` is ignored, see above). A public converter
  turns stored contexts into a `QtiTestState` (roadmap 1, T1e);
  [delivery-state.md](delivery-state.md) → Old states.
- **Session control inherits per attribute** (2026-11-02, roadmap 1 T1a): each
  `qti-item-session-control` attribute comes from the closest level that declares it, its default
  only when none does (implementation guide §4.4.2). Nested sections are listed once each in
  `computedContext.testParts[].sections`, depth first, with only their own item-refs; `index`
  follows the test's document order. The flat fields on the computed item (`maxAttempts`,
  `showFeedback`, `showSolution`, `allowSkipping`) are removed in this major, with no alias, in
  favour of `item.sessionControl` (T1b): all seven attributes, resolved, typed `SessionControl`
  in `@qti-components/base`. `testParts[].allowSkipping` and `sections[].allowSkipping` stay
  until T2d reshapes them. **Reshaped in T2d** (2026-11-30): sections nest as the test does, and
  `allowSkipping` on parts and sections is gone; an item's `sessionControl.allowSkipping` is the one
  that applies.
- **Our names stay as they are** (user, 2026-12-07; replaces "Our elements are `qc-`" of
  2026-10-28): our elements keep their names (`test-*`, `item-*`, and the host elements `qti-test`
  and `qti-item`), and so do the `qti-` events we send, the `data-qti-*` attributes and the internal
  `--qti-*` properties. Rejected: `qc-` for all of them with one-major aliases (roadmap 5 phase 14,
  built and undone before merging): many renames and a migration for every host, for little gain.
  New names that are ours stay `qc-` (`CLAUDE.md`).
- **The theme contract** (2026-10-28): a host styles with `--qc-*` variables, parts and states, QTI
  element names and the QTI shared vocabulary classes, nothing else (Styling → What we promise).
  `--qti-*` stays internal: 145 names, grown per component, some measured at runtime, against 37
  inputs. A knob a host needs becomes a new `--qc-*` input. Evidence: the qti-player examples and
  Kennisnet's player sheets need parts (feedback, buttons, chips, the verdict badge), not only
  tokens; Kennisnet's sheets read `--qti-*` 110 times, against names that have since changed or gone
  internal. "Works without the theme" has no test yet (roadmap phase G).
- **Folded-in issues** (2026-10-27): `test-navigation` folds into `qti-test` (closes #249); a standalone
  `qti-item` has `state` (closes #236); this plan replaces the public-API review topic (closes #321).
- **`testHostContext` stays internal** (#304): the fold removes `test-navigation`'s use of it.
  `test-container` and `qti-assessment-item-ref` still read the test transform callback and
  `<template item-ref>` from `qti-test` across the shadow root, so the context stays, internal and
  narrowed to those two. They do not move into `configContext`, which holds only how items behave.
- **The core does not know the corrections package** (#245): `showCorrectResponse`,
  `showCandidateCorrection`, `correct-response-mode` and `full-correct-response-only-when-incorrect`
  are added by `@qti-components/corrections` to the elements it registers.
- **The core's extension points for subclasses** (2026-12-01, roadmap 5 phase 3): the corrections
  package, and any other package that extends our elements, overrides these protected members, named
  for what they do and never for corrections: `afterAttemptEnded(item, computedItem, done)` and
  `activeAssessmentItem` on `TestNavigation` (it stays, phase 1 being dropped), `interactionElements`
  and `afterResponseVariableUpdated()` on `QtiAssessmentItem`, `updateAssessmentItemView(item, view)`
  on `qti-test` and `qti-item`, and the `render*()` pieces of an interaction. They are API for
  subclasses, not `@internal`: phase 10 keeps them. `core-boundary.spec.ts` in the corrections
  package fails when a core file names the package or one of its members.
- **The correction paint is the corrections package's own sheet** (2026-12-03, roadmap 5 phase 3):
  `corrections.css` (and `corrections-css`, the same as a string) in `@qti-components/corrections`
  and the umbrella. The theme declares the `interactions.corrections` layer and paints nothing in it.
  The host loads the sheet itself, in the container's `<template><style>`: the theme lives in that
  shadow root, so a sheet in the page cannot reach it. The sheet restates the theme's layer order, so
  it ranks above the states wherever it is loaded.
- **Start-up is explicit** (#328): `state` may be a promise, the seed is in the state, `start-at`
  wins over the stored position, `navigate` defaults to `item` and no longer means "do not start"
  (`null` is deprecated for one major).
- **After-state hooks** (2026-10-27): `qc-item-answer-key-shown` and `qc-item-correction-shown` are
  sent once the answer key or the verdicts have rendered, with the rendered elements in `detail`. A
  host decorates them there (Kennisnet's "Juiste antwoord" heading, its verdict icons) instead of
  observing our DOM. Chosen over a label option, a CSS-only `content`, a template and a promise.
- **Options are attributes; `configContext` is a view** (2026-10-27): every delivery option is an attribute
  with a reflecting property, on `qti-test` and `qti-item` alike. `configContext` reads as an object built from
  them and assigning it merges into them (`undefined` removes one). ~~`configContext` is its deprecated
  name~~ (reversed 2026-12-03: it keeps its name, see below). ~~`autoScoreItems` is a delivery option, so it works on `qti-item` too~~ (reversed 2026-12-01:
  deprecated, see Options against QTI); `infoItemCategory` is a `qti-test`-only attribute.
- **Corrections options move to `@qti-components/corrections`** (2026-10-27): `correctResponseMode`
  and `fullCorrectResponseOnlyWhenIncorrect` leave the core `ConfigContext`; the corrections package
  declares them on its own config type and documents them.
- **Three-state options are `boolean | undefined`** (2026-12-07, user, roadmap 5 phase 6):
  `allowReorder` and `inlineChoiceAutosize` are `boolean | undefined` properties, the same type as
  their `configContext` key; the attribute takes `true` or `false`, and no attribute is `undefined`
  (the interaction decides). Rejected: a `'true' | 'false'` string property.
- **Keys that are no attribute pass through `configContext`** (2026-12-07, user, roadmap 5 phase 6):
  the corrections options (`correctResponseMode`, `fullCorrectResponseOnlyWhenIncorrect`) and
  `reportValidityAfterScoring` stay keys of `configContext`, kept as assigned and handed down with
  the attributes. Corrections attributes (`correct-response-mode`, …, see Delivery options) are not
  in phase 6. **To revisit:** when the corrections package gets its attributes, decide whether the
  view still passes unknown keys through or drops them (`plans/ROADMAP.md` → Not yet in a
  sub-roadmap).
- **`test-navigation.configContext` is an alias** (2026-12-07, roadmap 5 phase 6): reading returns
  the enclosing `qti-test`'s, assigning merges into it and warns once, like `test-navigation.qtiContext`.
  An option set there before reached nothing (phase 5, Found); now it reaches the interactions.
- **`setOutcomes` on an item that is not on screen** (2026-12-07, user, roadmap 5 phase 6):
  `qti-test.setOutcomes(outcomes, itemId)` for an item-ref that is not rendered writes the outcomes
  into the test state, as `updateItemVariables` does, and the item shows them when it opens; the
  item on screen takes them as `qti-item.setOutcomes` does and reports `qc-item-outcomes-changed`.
  An unknown `itemId` warns. Rejected: warn and ignore. Without `itemId`, an outcome the test does
  not declare is skipped with a warning; a multiple outcome takes an array (a single value is
  wrapped), unlike `updateOutcomeVariable`, which appended.
- **`qc-test-set-outcomes` ships with `setOutcomes`** (2026-12-07, user, roadmap 5 phase 6):
  `qti-test` handles it itself; `<test-scoring-buttons>` sends it (values as strings);
  `qc-test-update-outcome` is a deprecated alias that warns once. `qc-item-set-outcomes` stays the
  item's request.
- **One disable option** (2026-10-27): `disableAfterIfMaxChoicesReached` and `disableAfterMaxReached`
  become one option, `disableAtMaxChoices`; both old names are deprecated aliases for one major.
- **`configContext` keeps its name** (2026-12-03, user, roadmap 5 phase 5): the options object stays
  `configContext` on `qti-test` and `qti-item`; no `config` is added. It is still a view over the
  option attributes. Like `qtiContext`, `testContext` and `computedContext`, the name says it is
  handed down as context, and no host has to change it.
- **Names** (2026-10-27): ~~`config`,~~ `itemData` and `setOutcomes` are the API (`config` reversed
  2026-12-03, see above). `initContext`, `updateOutcomeVariable` and `setOutcomeVariable` stay as deprecated aliases for one
  major (see Deprecated names).
- **`src`** (2026-10-27): the test URL is `src` on `qti-test`. `test-url` / `testURL` on
  `test-container` stays as a deprecated alias for one major. When both are set, `src` wins; the
  alias warns once per container (2026-12-01, roadmap 5 phase 2).
- **The seed used is in the state** (2026-12-01): `session.seed` is the seed the test was shuffled
  with, also when the host gave none and the test fell back to one from its URL, so a resume always
  gets the same selection and order. Items shuffle their choices with the same seed. A state
  assigned after the test has loaded does not reshuffle it: the seed on screen stays in the state.
- **How the test starts** (2026-12-03, roadmap 5 phase 2): the host assigns `state`, a value or a
  promise, and does not navigate on load. The test starts once, after it has loaded and the state
  has settled: on `start-at`, else the saved position, else the first reachable item. A promise
  that rejects starts fresh and sends `qc-test-state-refused`; the last state or promise assigned
  wins; a sync `null` is refused as before. `start-at` naming no item-ref warns and is ignored;
  changing it after the start does nothing.
- **`start-at` respects linear mode** (2026-12-03): in a linear test part `start-at` is used only
  when it names the saved item or the first item the candidate may start on; otherwise the test
  warns and starts as without it. With `navigate="section"`, `start-at` opens the section that
  holds the item. `start-at` also stays in the test part the candidate is in or starts in: test
  parts are taken in order (implementation guide §4.1), so one in another part warns and is
  ignored.
- **`<qti-item>` has the shape of `<qti-test>`** (2026-10-27, draft): `src`, `xml`, `state`, `view`,
  `configContext`, `qtiContext`, `disabled`, `readonly` and the transform callback move onto `qti-item`;
  `item-container` keeps only `customElementRegistry` and the `<template><style>`, like
  `test-container`. `QtiItemState` is the per-item entry of `QtiTestState`.
- **Withdrawn 2026-10-30: the fold below.** `test-navigation` stays the element that provides
  `computedContext` and handles the end-attempt and set-outcome requests; roadmap phase 1 is
  dropped. Not yet revisited: the members this page puts on `qti-test` because of the fold
  (`itemData`, `configContext`, `auto-score-items`, plugins anywhere inside `qti-test`), their rows under
  Deprecated names, the `<test-navigation>` deprecation and the `testHostContext` narrowing.
  Revisited 2026-12-09 for the deprecation: `<test-navigation>` is not deprecated (Decided).
- ~~**`test-navigation` folds into `qti-test`**~~ (2026-10-27, withdrawn): `qti-test` provides `computedContext` and
  handles `qc-test-end-attempt` and `qc-test-set-outcomes` itself, so a host needs only `qti-test` and
  `test-container`, and plugins work anywhere inside `qti-test`. `<test-navigation>` stays for one
  major as a deprecated wrapper that does nothing; its properties (`configContext`, `initContext`,
  `qtiContext`, `auto-score-items`) forward to `qti-test`. The wrapper listens to nothing, so a host
  that keeps it does not get an attempt ended twice.

  The concerns stay apart inside `qti-test`, as units rather than elements:

  | Unit                                                                   | Owns                                                                                                             | Reads                           | Writes                                      |
  | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------- |
  | Test model (`TestBaseMixin`, `TestProcessingMixin`, `TestStateMixin`)  | `testContext`: responses, outcomes, test outcomes, outcome processing, `state`                                   | the items                       | `testContext`, `sessionContext`             |
  | Navigation (`TestNavigationMixin`)                                     | loading and showing items, `navigate`, sequencing                                                                | `sessionContext`                | which item is shown                         |
  | Session rules (new: `test-navigation`'s body, one mixin or controller) | `computedContext`: item session control, attempts, done, the attempts lock, end-attempt and set-outcome requests | `testContext`, `sessionContext` | `computedContext`, `disabled` on used items |

  The session-rules unit keeps `afterAttemptEnded` and `activeAssessmentItem` as its protected
  extension point; the corrections package's `qti-test` subclass overrides them instead of
  subclassing `TestNavigation`. Its specs run on the unit without the rest of `qti-test`.

  Handler order changes: `test-navigation` was a descendant, so it heard `qc-test-loaded`,
  `qti-assessment-item-connected` and `qti-item-context-updated` before `qti-test`. On one element
  the registration order decides; the session-rules unit registers after the test model, as
  `TestStateMixin` already assumes. The fold is done when the attempts-used and end-attempt specs and
  the linear, sequencing and adaptive stories pass both with and without `<test-navigation>`.

- **A test with a branch target QTI forbids does not load** (2026-12-01, roadmap 1 T8b): a
  `qti-branch-rule` on an item-ref or section that targets something not ahead in its own test part,
  a test part's rule that targets anything but a later test part, or a target inside a section
  merged from a `qti-assessment-section-ref` that the rule is outside of (info model §2.8.3.2, §7.5;
  "later" for test parts from impl. guide §4.5.3, where the info model says "another") makes `qtiTransformTest` throw, as an invalid selection does since T4; `test-container` logs it and
  shows nothing. Checked on the test as authored, before selection and ordering. A target that only
  selection or ordering leaves nowhere ahead (impl. guide §4.5.3: "not defined") is warned about and
  ignored at runtime. Rejected: warning and ignoring an invalid test, as before.
- **Rules on test parts are always considered** (2026-12-01, roadmap 1 T8b): a test part's
  pre-conditions and branch rules count whatever its `navigation-mode`, when the candidate moves on
  to the next test part and on a fresh start (impl. guide §4.5.3); entering a nonlinear part, only
  the part's own pre-conditions count. Sequencing runs on the test model in
  `@qti-components/delivery` (`nextItem`, `firstItem`); only the rules' expressions are evaluated by
  their elements.
- **What hosts import is public, element classes as types** (2026-12-07, user, roadmap 5 phase
  10): before stripping, every name the hosts import was checked against this page
  (CitoTestUit, Examenkompas, Kennisnet, Peilinglezen, qti-player and QTI-Editor, read from
  source). The helpers and types they use are listed (Types and helpers), not replaced. Element
  classes are public as types only, with their listed members: `HTMLElementTagNameMap` and the JSX
  types name them, so they cannot be stripped. QTI-Editor's mixins, `static styles` and `/styles`
  exports are a named Editor surface, so the `./*` wildcard exports can close. `TestContext` and
  `ItemContext` are deprecated with `testContext`. Subclassing `qti-test` is not supported
  (Peilinglezen's `QtiPlayer extends QtiTest`). Rejected: replacing the helpers with new names (no
  gain for the hosts) and keeping the wildcards open.
- **The public surface is what the API reports say, and this page lists all of it** (2026-12-07,
  user, roadmap 5 phase 10): every export of a reported package is `@public` or `@internal`. A type a
  public member's signature uses is public too, so the published types stay whole; this page lists
  those under Types that public signatures use. `@qti-components/test/plugin-api` is public as a
  whole entry point. Stripping waits: our packages build against each other's `.d.ts`, so a probe
  that stripped one shared name broke `qti-elements`. Rejected: moving the 57 shared `base` names to
  an internal entry point now (156 files in 28 packages), and keeping the signature types
  `@internal` with warnings in the report.
- **Internals leave the root entry; shared ones move to `<package>/internal`** (2026-12-07, user,
  roadmap 5 phase 10): a root entry exports only `@public` names. The `@internal` names other
  packages of ours import are exported from `<package>/internal`, which has no API report and no
  compatibility promise; the rest are not exported. A probe showed `stripInternal` deletes the
  declaration, so a stripped name cannot be re-exported from an internal entry. Class members are
  not stripped: other packages override them. Done per package, `base` first (27 names to
  `./internal`, 25 no longer exported). `@qti-components/utilities` has no public names, so it is
  internal as a whole and keeps its root entry. `registerCustomOperator` and
  `unregisterCustomOperator` became public, since the response-processing guide already told hosts
  to use them, and so did `getItemByUri` (the site's packages page lists it). The other packages
  followed: `elements`, `test` and `transformers` got an `./internal` (one name each), and the rest
  of their internals are no longer exported from the root. This replaces "stripping waits" in the
  entry above. Rejected: `stripInternal` with
  the shared names left untagged (hosts would still see them), not stripping at all, and an API
  Extractor trimmed rollup per entry point (duplicates the declarations).
- **The `./*` wildcard exports are closed** (2026-12-07, user, roadmap 5 phase 10): every package's
  `exports` map lists its entry points and nothing reaches into `dist` past them. Only one of our
  own generated `.d.ts` went through a wildcard, and no day-one host does (host survey).
  `interactions-core`'s `./mixins/*`, `./internal/*` and `./elements/*/*` patterns went too: the
  mixins and hotspot helpers other packages share are in its `./internal`. `VocabularyMixin` comes
  from the root, as the Editor list says. `./elements/*` stays, since it names only the core element
  classes, which are public as types. `loader` and `utilities` got an `exports` map with `.` only.
  `Choice`, `ChoiceInterface` and `ChoicesInterface` are public: the choice-based interactions'
  signatures use them. Rejected: an explicit entry per core element (ten entries, same surface),
  and closing only the raw `./*`.
- **A type a public signature uses is exported from the same entry point** (2026-12-08, user,
  roadmap 5 phase 10): the API reports' forgotten exports are fixed by exporting the type (`@public`)
  from the package that declares it, or, where the name was only a local alias, by writing the type
  out in the signature (`Constructor`, `OptionType`, `PciResponseValue`, the expression's variable
  list, the correction's `candidateCorrection`). `@qti-components/test/plugin-api` re-exports the
  `base` and `elements` types its own types use, so a plugin needs no other import. Base classes of
  elements (`QtiRule`, the `QtiCondition*Base` classes, `TestZoomControl`, `TtsButtonBase`) are
  exported as types, not for subclassing. Left as warnings: the `*_base` names TypeScript makes for
  `class X extends Mixin(Base)`, the `_2` duplicates the umbrella's bundler makes, `TimeUp`
  (`@beta`, used by a public type), `Clock`, `TestHost` and `ItemFactsByRef` in `test`, the PCI's
  JSON types (`QtiVariableJSON`, `PciResponseDeclaration`, `PciInteractionStatus`,
  `ResponseVariableType`) and `TtsContext`; each is on a member that is not on this page.
  Rejected: exporting every forgotten name (it would make internals public) and suppressing the
  warning in the API Extractor config (it hides new ones).
- **The custom-elements manifest lists only public members** (2026-12-08, user, roadmap 5 phase
  10): it feeds the JSX types the umbrella and `@qti-components/extended` publish, Storybook's
  controls and editor autocomplete, so what it lists reads as supported. A plugin
  (`tools/cem/public-members-plugin.mjs`) drops private, protected, `#private` and static members
  everywhere. On a QTI element it keeps only the properties behind an attribute (287 of 1,018 public
  members): the QTI attributes, and `response`, `disabled`, `readonly` and `name` on the
  form-associated interactions. `value`, `configContext`, `validate()`, `saveResponse()`,
  `calculate()` and the like are how our elements talk to each other, and a subclass finds them in
  the types. On our own
  elements a public member this page does not name is `@internal`, which the analyzer already
  skips, or a `#private` member where nothing outside the class uses it. The attribute-backed
  members of a control or plugin (labels, limits) stay as its markup. `<test-lock>`'s `unlock()`
  is now on this page. The plugin filters only `members`; attributes, events, slots, parts and
  states stay for the contract specs and the support matrix. An `@internal` on a decorated property
  takes its attribute along, so `<test-next>` and `<test-prev>` no longer list `disabled`, which
  they reflect and a host does not set. `tools/cem/public-members-plugin.spec.ts` checks the
  generated manifest against the reference part of this page (down to Size, without the "may not"
  table). Rejected: the literal rule, no members at all on
  a QTI element (only the kebab-case attributes would survive), an allowlist
  in the CEM config (a second copy of this page), and `@public` tags as the marker (the analyzer
  drops unknown tags, so it would need an analyze-phase hook).
- **`testContext` and `sessionContext` are deprecated; `view` is a property; `computedContext` keeps
  its name** (2026-12-08, user, roadmap 5 phase 10): both contexts on `qti-test`, and their
  `TestContext`, `ItemContext` and `SessionContext` types, carry `@deprecated` in 10.0 and go in 11.
  Reading them keeps working; assigning `testContext` is already ignored (T8d2). No new runtime
  warning: our own code still writes `sessionContext` (it holds the position, the plugin state and
  the seed until a later phase moves them into `DeliveryState`), so a warning could not tell a host
  from us. `view` is a property on `qti-test` with a `view` attribute, as on `qti-item`: an input,
  never stored in `state`, not reflected. `qc-test-switch-view` sets it, and `sessionContext.view`
  follows it for the deprecated readers without ever being read back, so a restored session context
  no longer resets the view. `computedContext` keeps its name for the reason `configContext` did
  (2026-12-03): the suffix says it is handed down as context, and every plugin reads it. Rejected: a
  warning on every assignment of `sessionContext` (needs internal writes moved first), and renaming
  `computedContext` with an alias until 11.

- **The `--button-*` slots are host API** (2026-12-08, user, roadmap 5 phase 10): the thirteen
  slots hosts set today are listed under Styling, with the same promise as a `--qc-*` variable. Found
  by reading the hosts: the qti-player examples set eleven of them (as `--test-button-*`), CitoTestUit
  seven on its text-to-speech controls; the three day-one hosts already have host-migration entries
  that rename `--test-button-*` to `--button-*`, which now stand as written. Rejected: giving the
  controls `--qc-*` inputs and leaving the rest to `::part(button)` and its states, which follows
  CONTRACT §11 more strictly but reverses three hosts' entries and every qti-player example.
- **The message catalogue has no host surface in 10.0** (2026-12-08, user): 10.0 promises no message
  text and no catalogue member; what hosts may read, translate or replace is designed with the
  catalogue in roadmap 6 S2 and added in a 10.x minor (adding is not a break). Rejected: fixing a
  translation member now, before the catalogue's design exists.
- **Test features are modules too** (2026-12-08, user; reverses "only interactions are modules" of
  2026-12-07): a host enhances basic with the test features a package uses (time limits, branch
  rules, test parts…) as it does with interactions ([feature-modules.md](feature-modules.md) → Test
  features as modules). Also decided that day: `qti-import` decides which features load and may run
  on the server, which writes the import map into the page; the map lists features, not
  implementation (no `lit`, no chunks); `cdn/` stays the one-file import and the features come from
  a new build output next to it. Proposed, not decided: the output's name (`features/`), feature
  names as map keys, `qti-test` only checking (never loading) what the test uses, an "everything"
  entry, and each feature getting its own entry in 10.x once its seam lands. Found while sizing the
  basic profile (roadmap 5 phase 19).

### Carried over from the host survey

Decided before this plan, in the public-API survey, and still in force:

- **The state contract** is `QtiTestState`. Neither main host needs config, view or declarations in
  it; each keeps its own extra fields (pages, frontier, manual scores) next to it.
- **`href` stays out of the state.** It is test structure; read it from `qti-assessment-item-ref`
  (Kennisnet calls its scoring backend with it).
- **Bookmarks live in `state.session`**, as plugin state (`session.plugins`, `<test-bookmark>`).
- **`qti-test-context-updated` stays, deprecated,** until both main hosts persist on `state`.
- **Plugins read one context, `computedContext`,** with `itemElement(instance)`; `testContext` is
  the host's model of responses and outcomes, not plugin API.
- **Plugins ship in two packages** (2026-10-28, replacing "inside `@qti-components/test`"): the ones a
  test runner needs inside `@qti-components/test`, registered with it (submit; `test-next`, `test-prev`
  and `test-end-attempt` stay core elements); the navigation links, stamp, the scoring, print and view helpers, lock, bookmark, text-to-speech, zoom and the character sheet in `@qti-components/extended`, installed and imported on its own and never
  through the umbrella or `/corrections`. It has `@citolab/qti-components` as a peer dependency and
  reaches the test only through the umbrella's subpaths (`/qti-test/plugin-api`, `/qti-test`,
  `/qti-base`), so a host keeps one copy of base and its context symbols. No per-plugin packages or entry
  points. `plugin-boundary.spec.ts` fails when the core refers to a plugin or a plugin imports test
  internals. Plugin tags and events do not use `qti-`.
- **Events:** public events carry `qc-` and nothing else does; one module per package declares them
  and augments `HTMLElementEventMap`, and a spec fails on an undeclared `qc-` dispatch. All public
  events bubble and are composed. No `on-` prefix and no `:` in a name. The `cito-*` names are sent
  and handled for one major. (This replaces the survey's decision 13, which still said `cito-`.)
- **A closed item is disabled** (QTI §2.2.1, impl. guide §4.4.2.1): once `max-attempts` is used, the
  test disables the item; the answer stays visible, End Attempt is greyed out. Adaptive items ignore
  `max-attempts`. `auto-score-items` lifts the limit. Stories: `conformance/spec/attempts`.
- **The library adds no observers on the host's behalf;** it offers hooks (see Hooks).

## Open decisions

The order in which this plan is built, and what depends on what, is in [ROADMAP.md](ROADMAP.md).

- **The order response while a gap is open: decided 2026-12-04, user** (roadmap 6 F-11; roadmap 5 phase
  18). Gaps are the order's interaction state; the response is QTI's, with no gaps, as in
  `plans/qti-decisions.md` Q-1. Hosts reading `getResponse` on an order see the compacted response
  (a fix in 10.0; built and host-migration entries written 2026-12-08). 9.x states restore with their
  gaps. The options
  below are the discussion that led here:

  - (a) Amp-up exactly: `[null, null, 'A']`. A recorded deviation from QTI, since an ordered
    container cannot hold NULL (info model §2.11.3.9).
  - (b) Amp-up's form stored, compacted only where the response leaves as QTI.
  - (c) No gaps in the UI, as QTI.JS and TAO do; this reverses the 2026-11-12 rejection.

  Against compacting the stored response: old stored `['', '', 'A']` states would lose their
  positions. What QTI and the other players do: an ordered response has no notion of a gap,
  `min-choices` decides when it is valid (info model §5.97), and only an empty container is NULL
  (§2.11.3.34). QTI.JS and TAO send the placed identifiers compacted; Amp-up sends `null` per
  empty slot and marks the response invalid against `min-choices`; TAO only shows an instruction.
  None puts `''` in the response (their source read, not run).

- **PeilingLezen** is surveyed by imports only; survey its 7.14 → 9.x gap before it upgrades.

Settled 2026-10-27:

- **Lane:** `next`, after PR #347.
- **Navigation controls** stay in core; a separate package would be too small.
- **Highlights** are out of this plan.
