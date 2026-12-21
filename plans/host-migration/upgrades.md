# Upgrading between `next` releases

One section per `next` prerelease, from `10.0.0-next.91` on, newest first. Each says what changed
for a host since the release before it: what to replace, what with, and why it changed. A host on
`next.N` reads every section above `next.N`. What one host uses and where (file and line) is in its
own file next to this one (`citotestuit.md`, `kennisnet.md`, …).

Rule: a change that a host must act on adds its rows here, under `Unreleased`, in the same commit;
when the changesets version commit lands, `Unreleased` becomes that version.

## Unreleased

Order is a bank and one sortable list (feat/order-interaction-dnd-ux). Nothing for the host's code unless it wants the old slots.

| Replace                                                            | With                                                                                                                                                                                                                                                                                                     | Why                                                                                                                                                                                    |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| an order with a numbered slot per choice                           | the default: a bank and one list, ordered by drag, tap or keyboard; or the class `extend:slots` (which the host's item transform reads with `transformer.extendElementsWithClass()`) on the order (`transformer.extendElementName('qti-order-interaction', 'slots')` for a whole item) to keep the slots | One list the candidate reorders, with the drag-and-drop principles of the product prototype. The response is unchanged; a stored response with open slots restores without them (Q-1). |
| `--qti-placeholder-bg`, `--qti-placeholder-shadow` in a host sheet | the `--drag-*` slots on `:state(used)`                                                                                                                                                                                                                                                                   | Internal variables, gone: every drag interaction's empty bank slot is now the same dashed outline.                                                                                     |

Custom validation messages by QTI's names only (#611). Nothing for the host's code; check the items.

| Replace                                                                                                           | With                                                         | Why                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `data-min-associations-message`, `data-max-associations-message` (match, associate, gap match, graphic associate) | `data-min-selections-message`, `data-max-selections-message` | QTI's names for these messages (shared vocabulary §1.2.8.3); another QTI player ignores ours. Unread now: the default message shows. |
| `data-min-choices-message` (inline choice)                                                                        | `data-min-selections-message`                                | The same.                                                                                                                            |

## 10.0.0-next.96

No `inline-choice-prompt` (#611).

| Replace                                                                                           | With                                                                                                     | Why                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `inline-choice-prompt` / `inlineChoicePrompt` on `qti-test` and `qti-item`, or in `configContext` | `data-prompt` on each `qti-inline-choice-interaction` without one, set in a `qc-item-transform` listener | The prompt is the item's text (QTI's `data-prompt`), like the validation messages. As a `configContext` key it now passes through and does nothing: the prompt is `select`. |

## 10.0.0-next.95

Nothing for hosts: no FLIP animation for an element with no size (#613), a fix.

## 10.0.0-next.94

10.0 without the 9.x names (#608): every name that was kept "for one major" is gone, with no
alias, fallback or warning. Why, for all of them: 10.0 is the break anyway, so a host moves once,
and 10.x carries no 9.x code (`host-api-decisions.md`, 2026-12-18).

| Replace                                                                               | With                                                                                 | Why                                                                                                                                                      |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test-url` / `testURL` on `test-container`                                            | `src` on `qti-test`                                                                  | The test is `qti-test`; the container only renders it.                                                                                                   |
| `qtiContext`, `configContext`, `initContext` on `test-navigation`                     | `qtiContext`, `configContext`, `itemData` on `qti-test`                              | One place for the test's inputs; `test-navigation` is layout only.                                                                                       |
| `auto-score-items` on `test-navigation`                                               | nothing: scoring follows the part's `submission-mode`                                | QTI scores on submit (individual) or once at the end of the part (simultaneous); scoring on every change is not QTI.                                     |
| `reportValidityAfterScoring` in `configContext`                                       | nothing; `validation-display-mode="none"` hides the messages                         | QTI decides when validity counts: when an attempt ends or a part is submitted (`validate-responses`, `allow-skipping`), not after a scoring run.         |
| `disableAfterIfMaxChoicesReached`, `disableAfterMaxReached` in `configContext`        | `disable-at-max-choices` / `disableAtMaxChoices`                                     | One option, one name, also an attribute.                                                                                                                 |
| `require-answer` on `test-end-attempt`                                                | `allow-skipping="false"` / `validate-responses="true"` on `qti-item-session-control` | Whether an empty or invalid answer may be submitted is the test's to say, in QTI.                                                                        |
| `navigate = null` on `qti-test` (do not start)                                        | assign `state` (a promise is fine), or `start-at`                                    | The test waits for a promised state itself; "do not start" is no longer needed.                                                                          |
| `postLoadTransformCallback`, `postLoadTestTransformCallback` on `qti-test`            | listen to `qc-item-transform`, `qc-test-transform`                                   | Events allow more than one listener and async work (`detail.waitUntil`), on `qti-item` too.                                                              |
| `updateOutcomeVariable(id, value)` on test and item, `setOutcomeVariable` on the item | `setOutcomes([{ identifier, value }])`                                               | One call for several outcomes, in the shape `qc-item-outcomes-changed` sends, so a backend result goes back unchanged.                                   |
| `qtiTest.testContext`, `qtiTest.sessionContext`                                       | `state` to save and resume, `item(id)` for one item, `view` for the view             | They exposed the engine's internals, the answer key included. Gone from the element: reading gives `undefined`, assigning does nothing.                  |
| a stored 9.x `testContext`                                                            | `qtiTest.state = stateFromContexts(stored)`                                          | Assigning a context restores nothing any more.                                                                                                           |
| `qti-test-context-updated` event                                                      | `qc-test-state-changed`                                                              | Its `detail` is the state to save, without the answer key.                                                                                               |
| `processResponse()`, `resetResponses()` on the item                                   | `endAttempt()`, `reset()` on `qti-item` (or on `qti-test` with the item's id)        | The host element owns the attempt and the state. A run that does not count an attempt has no public form yet (backend scoring hook, roadmap 5 phase 21). |
| `item.responses = …`                                                                  | `item.variables`, or `state` on `qti-item`                                           | One way to put values into an item.                                                                                                                      |
| every `cito-*` event                                                                  | the same name with `qc-` (`cito-test-navigate` → `qc-test-navigate`, …)              | `qc-` is the public prefix; `qti-` belongs to 1EdTech.                                                                                                   |
| `qc-item-rubric-placement`                                                            | `qc-item-rubric-place`, same `detail`                                                | Requests are verbs, like `qc-item-stimulus-place`.                                                                                                       |
| `qc-feedback-show`, `qc-feedback-hide`                                                | `qc-item-feedback-show` (still cancelable), `qc-item-feedback-hidden`                | Item events carry `qc-item-`; a notification is past tense.                                                                                              |
| `qc-test-update-outcome`                                                              | `qc-test-set-outcomes`, `detail` `{ outcomes, itemId }`                              | Same shape as `setOutcomes`.                                                                                                                             |
| `qti-stamp-context-updated` from `<test-stamp>`                                       | `qc-stamp-context-updated`                                                           | `qti-` belongs to 1EdTech.                                                                                                                               |
| `--cito-*` tokens                                                                     | the same name with `--qc-` (`--cito-color-primary` → `--qc-color-primary`)           | `qc-` is the public prefix.                                                                                                                              |
| `--test-button-*` slots                                                               | `--button-*` (`--test-button-color` → `--button-color`)                              | One set of slots for every button: the theme's and the `test-*` controls'.                                                                               |
| `::part(drags)`, `:state(drag)`, `:state(placeholder)`, `:state(correct-response)`, … | `::part(bank)`, `:state(chip)`, `:state(used)`, `:state(answer-key)`: CONTRACT §3    | One name, one meaning across every element. Parts and states are not host API: prefer a token.                                                           |
| `aria-ordervalue`, `aria-ordercorrectvalue` on a hotspot; `data-drop-placeholder`     | nothing for hosts (the order is `data-order` / `data-order-correct`, ours)           | `aria-*` names that ARIA does not define are invalid.                                                                                                    |

## 10.0.0-next.93

`<qti-item>` has the shape of `<qti-test>` (#607).

| Replace                                                                                                                 | With                                                                                                                                | Why                                                                               |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `item-url` / `itemURL` on `item-container`                                                                              | `src` on `qti-item`                                                                                                                 | The item is `qti-item`, as the test is `qti-test`; the container only renders it. |
| `itemXML` on `item-container`                                                                                           | `xml` on `qti-item` (wins over `src`)                                                                                               | Same.                                                                             |
| reading the item from the container's shadow root                                                                       | `qtiItem.item`                                                                                                                      | No walk through our shadow DOM.                                                   |
| `item-switch-view`, `item-show-correct-response`, `item-show-candidate-correction`, `item-switch-correct-response-mode` | `qc-item-switch-view` `{ view }`, `qc-item-show-correct-response` `{ show, mode? }`, `qc-item-show-candidate-correction` `{ show }` | Public requests carry `qc-` and an object `detail`.                               |
| `QtiTestStateItem` from `@qti-components/test`                                                                          | `QtiItemState` from `@qti-components/base`                                                                                          | One state shape for an item, in a test or alone; a stored state needs no change.  |
| `ItemTransformDetail` from `@qti-components/test`                                                                       | the same type from `@qti-components/elements`                                                                                       | `qti-item` sends `qc-item-transform` too.                                         |

New, nothing to replace: `state` and `qc-item-state-changed` on `qti-item` to save and resume an
item, `endAttempt()`, `reset()`, `getOutcome()`, `disabled`, `readonly`, `qc-item-loaded` and
`qc-item-load-failed`.

## 10.0.0-next.92

`item(id)` on `qti-test` (#606). Nothing breaks.

| Replace                                      | With               | Why                                                                                        |
| -------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------ |
| reading one item's values from `testContext` | `qtiTest.item(id)` | The rendered item, or `undefined` when it is not on screen; `testContext` left in next.94. |
