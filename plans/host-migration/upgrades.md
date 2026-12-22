# Upgrading between `next` releases

One section per `next` prerelease, from `10.0.0-next.91` on, newest first. Each says what changed
for a host since the release before it: what to replace, what with, and why it changed. A host on
`next.N` reads every section above `next.N`. What one host uses and where (file and line) is in its
own file next to this one (`citotestuit.md`, `kennisnet.md`, …).

Rule: a change that a host must act on adds its rows here, under `Unreleased`, in the same commit;
when the changesets version commit lands, `Unreleased` becomes that version.

## Unreleased

An empty answer is valid unless the item sets a minimum (`qti-decisions.md` Q-76).

| Replace                                                                                                                                    | With                                                                                                            | Why                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `validate-responses="true"` to refuse an unanswered text entry, gap match, graphic gap match, associate, upload, custom interaction or PCI | `allow-skipping="false"` on `qti-item-session-control` (a whole item), or `min-associations` on the interaction | `validate-responses` checks the interaction's constraints, and these set none (info model §7.19).         |
| `valid` read as "answered"                                                                                                                 | `!isDefaultResponse`, or `valid && !isDefaultResponse`                                                          | An empty answer can be valid. An item with one of its two questions answered now counts as answered.      |
| a `qti-match-tabular` with no `max-associations` and more than one row to answer                                                           | `max-associations="0"` or the real limit                                                                        | QTI's default is 1 (§5.89). A table ignored it; one answer too many is now invalid and shows its message. |
| a `qti-match-tabular` that relied on an answer in every row                                                                                | `min-associations` with the number of rows                                                                      | The class is presentation; it no longer asks for complete rows.                                           |

`isDefaultResponse` is true again once the candidate empties a multiple response (a chip taken out of the only
gap); it stayed false. A PCI whose `checkValidity()` gives false makes the item invalid from the moment it has
loaded, and one that gives undefined is valid. While a PCI is still loading, an empty response is invalid;
one that fails to load does not keep the item invalid.

Custom validation messages by QTI's names only (#611). Nothing for the host's code; check the items.

| Replace                                                                                                           | With                                                         | Why                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `data-min-associations-message`, `data-max-associations-message` (match, associate, gap match, graphic associate) | `data-min-selections-message`, `data-max-selections-message` | QTI's names for these messages (shared vocabulary §1.2.8.3); another QTI player ignores ours. Unread now: the default message shows. |
| `data-min-choices-message` (inline choice)                                                                        | `data-min-selections-message`                                | The same.                                                                                                                            |

Nothing for the host's code: an unanswered question that maps its response scores 0 (`qti-decisions.md`
Q-73). It threw, or scored the mapping's default value or lower bound; a select point scored NULL.
Only items that use `qti-map-response` without a `qti-is-null` check change, so check saved scores of
such items with a `default-value` or `lower-bound` other than 0.

Operators give NULL for a NULL operand, as QTI says (info model §2.11.3), and a mapping counts a
repeated value once. Nothing for the host's code,
but scores can change, and the route through a linear test with pre-conditions or branch rules. NULL
counts as false in a condition, so only the cases below differ; check saved scores of such items. Read
from source, no host was run.

| Item                                                                                                                         | Before                           | Now                                                                                      | Why                                                          |
| ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `qti-not` around a `qti-match` (or `qti-and`, `qti-or`, a comparison), question not answered                                 | true: the rules inside ran       | NULL: they do not run. An item that means "unanswered or wrong" uses `qti-response-else` | §2.11.3.35, §2.11.3.28                                       |
| `qti-match` that compares another `qti-match` with `false`, not answered                                                     | true                             | NULL                                                                                     | §2.11.3.28                                                   |
| `qti-match` of an empty response with an empty correct response, or of two empty strings                                     | true                             | NULL                                                                                     | An empty container and an empty string are NULL (§2.11.3.34) |
| `qti-contains` with an empty second container; `qti-pattern-match`, `qti-string-match`, `qti-substring` with an empty string | could be true                    | NULL                                                                                     | The same                                                     |
| `qti-is-null` of a multiple or ordered response that was given and cleared                                                   | false                            | true                                                                                     | The same                                                     |
| `qti-not` of a boolean variable or base value that is `false`                                                                | false                            | true                                                                                     | A bug: the text `false` was read as true                     |
| `qti-match` of multiple responses with repeated values, `{A,A,B}` with `{A,B,B}`                                             | true                             | false                                                                                    | A bug: a matched value was not used up                       |
| `qti-match`, `qti-is-null` or `qti-any-n` around a `qti-and`                                                                 | the `qti-and` was lost           | its result                                                                               | A bug                                                        |
| `qti-any-n` with a NULL among its operands                                                                                   | NULL                             | true or false when the other operands decide it                                          | §2.11.3.1                                                    |
| a boolean outcome set straight from one of these operators, question not answered                                            | `false` (`true` with `qti-not`)  | NULL                                                                                     | A host that shows or stores such an outcome gets `null`      |
| `qti-sum` with an emptied field among its operands                                                                           | counted as 0                     | NULL, as for a field never filled in                                                     | §2.11.3.40, .34                                              |
| `qti-pre-condition` or `qti-branch-rule` with `qti-not` around a `qti-match`, item not answered                              | true: item shown, branch taken   | NULL: item skipped, no branch                                                            | §2.11.3.35, .28                                              |
| `qti-pre-condition` with a `qti-match` on a variable that does not exist                                                     | threw, so the item was shown     | NULL: item skipped                                                                       | §2.11.3.28                                                   |
| `qti-template-constraint` with `qti-not` around a NULL                                                                       | satisfied                        | template processing starts again                                                         | NULL counts as false (§5.150)                                |
| `qti-map-response` or `qti-map-response-point` of a response that holds the same value twice, `{B,B,C}`                      | each one counted                 | counted once                                                                             | §7.22                                                        |
| `qti-string-match` or `qti-delete` with a NULL operand, `qti-match` without a correct response                               | threw, which stopped the scoring | NULL                                                                                     | §2.11.3.45, .18, .28                                         |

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
