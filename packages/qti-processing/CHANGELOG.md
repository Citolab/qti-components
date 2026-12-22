# @qti-components/processing

## 2.0.0-next.18

### Patch Changes

- [#625](https://github.com/Citolab/qti-components/pull/625) [`5284383`](https://github.com/Citolab/qti-components/commit/52843832fe96db8d758ec0abbbf2493a5bbee58e) Thanks [@herrKlein](https://github.com/herrKlein)! - Operators treat NULL as QTI does. `qti-match` gives NULL for an unanswered question, an emptied field or a missing correct response, where it gave false, logged an error or threw. `qti-not`, `qti-and` and `qti-or` give NULL when a NULL operand decides the result, so `qti-not` around the match of an unanswered question is no longer true. `qti-any-n` gives true or false when the other operands decide it. An empty container is NULL, like an empty string, also for `qti-is-null`; `qti-sum` no longer counts an empty string as 0, and `qti-string-match`, `qti-equal-rounded`, `qti-member` and `qti-delete` give NULL for a NULL operand.

  Three bugs in the same operators: `qti-not` read the value `false` as true, `qti-match` took `{A,A,B}` and `{A,B,B}` for the same multiple response, and the result of a `qti-and` was lost in the operator around it.

  `qti-map-response` and `qti-map-response-point` count a value that occurs more than once in a response once.

  Scores, and the route through a test with pre-conditions or branch rules, can change for unanswered questions: see `plans/host-migration/upgrades.md`.

## 2.0.0-next.17

### Patch Changes

- [#623](https://github.com/Citolab/qti-components/pull/623) [`346003f`](https://github.com/Citolab/qti-components/commit/346003fb5c3def8eb3b83b6005aa57e8232ada8a) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-map-response` gives 0 for a question without an answer. It threw for a string, pair or directed pair response when the item maps it without a `qti-is-null` check, which stopped the scoring: in a part with simultaneous submission as soon as the question was opened, in an individual part when the candidate ended the attempt. For other base types an unanswered question got the mapping's default value, and an empty container its lower bound; both are 0 now, as in QTI's `map_response` template. `qti-map-response-point` gives 0 instead of NULL. An answer without a map entry still gets the default value and the bounds.

## 2.0.0-next.16

### Patch Changes

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: every QTI 3 attribute of an element we register is now described in the custom-elements manifest (`@citolab/qti-components/custom-elements.json`), so in editor hovers and the support matrix: what the element does with it, or `Not implemented.` and what QTI means by it. Among them: `autostart`, `loop`, `min-plays` and `max-plays` on `qti-media-interaction`, `orientation`, `reverse` and `step-label` on `qti-slider-interaction`, `type` on `qti-upload-interaction`, and `match-group`, `template-identifier` and `show-hide` on the choice elements, which are not implemented; `shape`, `coords` and `match-max` on the hotspots, and `shuffle` on `qti-associate-interaction` (applied by the transform), which are. `qti-simple-choice` no longer documents `template-identifier` and `show-hide` as working. No behaviour changes.

## 2.0.0-next.15

### Patch Changes

- [#529](https://github.com/Citolab/qti-components/pull/529) [`6692d99`](https://github.com/Citolab/qti-components/commit/6692d9918247ff5b817936bdb79d72dd4eac9415) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-printed-variable` in test-level content, such as `qti-test-feedback`, prints the test's outcome. Before, it read only an item's variables, so `<qti-printed-variable identifier="TEST_SCORE"/>` in test feedback printed nothing. Inside an item it still prints the item's variable. Found in [#197](https://github.com/Citolab/qti-components/issues/197).

## 2.0.0-next.14

### Patch Changes

- [#493](https://github.com/Citolab/qti-components/pull/493) [`13cd61d`](https://github.com/Citolab/qti-components/commit/13cd61d178be2b606c1a9253f30f2d92dfbc48e4) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-response-if`, `qti-response-else-if`, `qti-outcome-if` or `qti-outcome-else-if` whose condition is a boolean variable or base value applies only when it is `true`. Before, `false` was read as the string `'false'`, which is truthy, so `<qti-response-if><qti-variable identifier="HINT"/>` ran whenever HINT had a value. The spec's own adaptive examples test booleans this way. Fixes [#340](https://github.com/Citolab/qti-components/issues/340).

## 2.0.0-next.13

### Patch Changes

- [#485](https://github.com/Citolab/qti-components/pull/485) [`01e6fef`](https://github.com/Citolab/qti-components/commit/01e6fef259f5482e8cb954053ef1169b1abb42fe) Thanks [@herrKlein](https://github.com/herrKlein)! - The custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`), list every attribute an element handles. No behaviour changes, except that `<qti-template-processing>` no longer logs a `template` attribute, which QTI does not define there.

  - `<qti-associate-interaction>`, `<qti-graphic-gap-match-interaction>` and `<qti-order-interaction>` list the attributes they inherit (`response-identifier`, `disabled`, `readonly`, `name` and the rest); the analyzer missed them because the mixin chain went through a `const`.
  - Attributes read with `getAttribute` are documented with `@attr`: `identifier` on `<qti-variable>`, `<qti-correct>` and the `qti-set-*` rules, `include-lower-bound` and `include-upper-bound` on `<qti-equal>`, `figures` on `<qti-equal-rounded>`, `field-identifier` on `<qti-field-value>`, `definition` on `<qti-custom-operator>`, `href` on `<qti-stylesheet>`, `template` on `<qti-response-processing>`, `width` and `height` on `<qti-custom-interaction>`, `title` on `<qti-assessment-section>`, and `section-identifier`, `include-category`, `exclude-category` (plus `variable-identifier` and `weight-identifier`) on `<qti-number-selected>`, `<qti-number-presented>` and `<qti-test-variables>`.

## 2.0.0-next.12

### Patch Changes

- [#473](https://github.com/Citolab/qti-components/pull/473) [`88bf7b6`](https://github.com/Citolab/qti-components/commit/88bf7b697283fbc5725c1f93a7212459770eb41f) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-multiple` and `qti-ordered` work as QTI 3 says (issue [#393](https://github.com/Citolab/qti-components/issues/393)): a container argument adds its values one by one instead of nesting (`multiple(QUESTIONED, SUSPECT)` gives `TESS, TOM, BAKER`, not `"TESS,TOM", BAKER`), NULL arguments are ignored, and with no arguments or only NULL ones the result is NULL. Around another operator a NULL container is a NULL operand, so `qti-is-null` is true and `qti-container-size` is 0.

  A `qti-set-outcome-value` in a test's outcome processing sets a `multiple` or `ordered` outcome to the value instead of appending it, so a container no longer nests and a NULL outcome no longer throws. On an item and a test, NULL set into a container outcome leaves it NULL instead of a container holding NULL; this also applies to `setOutcomes` on `qti-item`. The deprecated `qti-test.updateOutcomeVariable` still appends, but no longer throws on a NULL outcome. Host migration: the "`qti-multiple` and `qti-ordered` flatten" entries in `plans/host-migration/` (CitoTestUit, Examenkompas, Kennisnet, PeilingLezen, qti-player).

- Updated dependencies [[`88bf7b6`](https://github.com/Citolab/qti-components/commit/88bf7b697283fbc5725c1f93a7212459770eb41f)]:
  - @qti-components/base@3.0.0-next.27

## 2.0.0-next.11

### Minor Changes

- [#463](https://github.com/Citolab/qti-components/pull/463) [`4f1a68e`](https://github.com/Citolab/qti-components/commit/4f1a68e5ee7fda9617614f8b6e9ff93e870e17c3) Thanks [@herrKlein](https://github.com/herrKlein)! - Export the types that public signatures use, so the published types are whole
  ([host-api.md → Types that public signatures use](../plans/host-api.md)).

  - `@qti-components/elements`: the outcome and interaction event details (`OutcomeEntry`,
    `OutcomeChangedDetails`, `OutcomesChangedDetails`, `SetOutcomesDetails`,
    `InteractionChangedDetails`) and `PublicEventDeclaration`.
  - `@qti-components/test`: `ItemVariableValue`, `PostLoadTransformCallback`,
    `PostLoadTestTransformCallback`, `StoredValue` and `Condition`. `@qti-components/test/plugin-api`
    also exports the state types it uses and re-exports the `base` and `elements` types they name,
    so a plugin needs no other import.
  - `@qti-components/processing` exports `QtiRule` and the `QtiCondition*Base` classes, and
    `@qti-components/extended` exports `TestZoomControl` and `TtsButtonBase`, as types only; they are
    not for subclassing.
  - `@qti-components/interactions` re-exports `Choice`, `ChoiceInterface` and `ChoicesInterface`.
  - Signatures that named a local alias now write the type out. The types are the same.

### Patch Changes

- Updated dependencies [[`4f1a68e`](https://github.com/Citolab/qti-components/commit/4f1a68e5ee7fda9617614f8b6e9ff93e870e17c3)]:
  - @qti-components/base@3.0.0-next.25
  - @qti-components/utilities@2.0.0-next.1

## 2.0.0-next.10

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/base@3.0.0-next.24
  - @qti-components/utilities@2.0.0-next.0

## 2.0.0-next.9

### Major Changes

- [#460](https://github.com/Citolab/qti-components/pull/460) [`8026cf3`](https://github.com/Citolab/qti-components/commit/8026cf3575e7eb63a475a706c102ea43c47ff2d2) Thanks [@herrKlein](https://github.com/herrKlein)! - Each package's root entry exports only its public API, the names `plans/host-api.md` lists, as `@qti-components/base` already does. **Breaking:** these internal names leave the roots, and with them the umbrella's:

  - `interactions-core`: `ActiveElementMixin`, `ChoicesMixin`, `dragDropContext` and their types. They are still reachable through their module paths, which the interactions use.
  - `corrections`: `CorrectResponseMixin`, `CandidateCorrectionMixin`, `ChoiceCorrectionMixin`, `correctionPart`, `CorrectionConfig`, `CorrectResponseMode`.
  - `elements`: `dispatchDeclared`, `listenDeclared`, `PUBLIC_ITEM_EVENTS` (`/public-events` keeps them), `QtiAssessmentStimulusRefConnectedEvent`.
  - `extended`: the registration lists, `lockState`, `ttsContext`, `zoomLevel`, `bookmarkedItems`, `formatVariableValue`.
  - `interactions`: `qtiInteractionElements` (`/elements` keeps it).
  - `item`: `ItemViewMixin`.
  - `processing`: `qtiAndMixin`, `qtiSubtractMixin`, `QtiSumExpression` and the `QtiSet*Rule` classes.
  - `test`: `pluginElements`, `QTI_TEST_STATE_VERSION`, `ItemRefTemplateModel`, `QtiOutcomeProcessingProcessor`, `QtiTestVariablesExpression`.
  - `transformers`: `qtiTransformManifest`.
  - `portable-custom-interaction`: `inlineScriptText`, `inlineStyleText`.

  Three of them other packages use, so they move to a new `./internal` entry, which carries no compatibility promise: `@qti-components/elements/internal`, `@qti-components/test/internal` and `@qti-components/transformers/internal`. `@qti-components/transformers` gets an `exports` map (`.`, `./internal`, `./*`). No day-one host imports any of these names (host survey, 2026-12-07).

  `getItemByUri` in `@qti-components/loader` is public now, as the site's packages page already presented it.

## 1.7.0-next.8

### Patch Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

- Updated dependencies [[`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8)]:
  - @qti-components/base@3.0.0-next.23

## 1.7.0-next.7

### Minor Changes

- [#421](https://github.com/Citolab/qti-components/pull/421) [`3888a9e`](https://github.com/Citolab/qti-components/commit/3888a9e684621af173fb6d039ccb67b54eb28a93) Thanks [@herrKlein](https://github.com/herrKlein)! - Expressions in a test read submitted responses only (QTI 3 info model §7.47: "unsubmitted
  responses are not available during expression evaluation"; roadmap 1 T8d3). The test's outcome
  processing, branch rules, pre-conditions, `qti-test-variables` and `qti-default` read each item's
  response variables as the candidate last submitted them, NULL before the first submission: when its
  attempt ends in an individual part, when its simultaneous part is submitted. Outcome and template
  values are read as they are; `testContext` and `state` keep the current answers. A resumed `state`
  counts an item with `numAttempts` above 0 as submitted.

  A plain `Q01.SCORE` on an item selected more than once in a simultaneous part now reads the instance
  submitted last instead of NULL. A time-up that submits items of a simultaneous part now runs the
  test's outcome processing after it (§2.9), as `submit()` does.

  Host entries: "Test outcome processing reads submitted responses only (roadmap 1, T8d3)" in
  `plans/host-migration/citotestuit.md`, `kennisnet.md`, `examenkompas.md` and `peilinglezen.md`.

### Patch Changes

- Updated dependencies [[`3888a9e`](https://github.com/Citolab/qti-components/commit/3888a9e684621af173fb6d039ccb67b54eb28a93)]:
  - @qti-components/base@3.0.0-next.21

## 1.6.1-next.6

### Patch Changes

- [#410](https://github.com/Citolab/qti-components/pull/410) [`603f2a1`](https://github.com/Citolab/qti-components/commit/603f2a180e86e4eacb61062afc880bc3520c5b37) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-default` reads an item variable the way `qti-variable` does (QTI 3 info model §7.47):
  `Q01.2.SCORE` is the default of the second instance of a `with-replacement` item, and an item-ref
  or variable identifier with a `.` in it resolves. Before, it split on `.` and gave NULL for both.
- Updated dependencies [[`603f2a1`](https://github.com/Citolab/qti-components/commit/603f2a180e86e4eacb61062afc880bc3520c5b37)]:
  - @qti-components/base@3.0.0-next.20

## 1.6.1-next.5

### Patch Changes

- [#347](https://github.com/Citolab/qti-components/pull/347) [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa) Thanks [@herrKlein](https://github.com/herrKlein)! - `qti-position-object-interaction` is a real QTI interaction (3.2.16). It extends `Interaction`, so it
  has a `response-identifier`, a `point` response (each placement's centre point in the stage image's
  own coordinates), a form value, validity with `min-choices` / `max-choices` (default 1) and the
  change/submit message timing, `center-point`, `reset`, and restore through `response`. Placing: drag
  the object onto the stage or click it and then the stage; drag a copy to move it or off the stage
  to remove it; keyboard Enter places a copy at the stage centre, arrows move it, Delete removes it.
  Parts `object` (tokens `selected`, `used`), `point`, `message`; state `used`.

  `qti-position-object-stage` is now layout only: it no longer moves the object image itself.

  `mapResponsePoint` no longer throws on an unanswered single `point` response.

  Host notes: `plans/host-migration/citotestuit.md`.

- Updated dependencies [[`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa)]:
  - @qti-components/base@3.0.0-next.6

## 1.6.1-next.4

### Patch Changes

- [#307](https://github.com/Citolab/qti-components/pull/307) [`7bb058f`](https://github.com/Citolab/qti-components/commit/7bb058ff4a4755677fda7c4a2ebdddac42767f68) Thanks [@herrKlein](https://github.com/herrKlein)! - A `qti-response-if`, `qti-response-else-if`, `qti-outcome-if` or `qti-outcome-else-if` whose condition is a boolean variable or base value applies only when it is `true`. Before, `false` was read as the string `'false'`, which is truthy, so `<qti-response-if><qti-variable identifier="HINT"/>` ran whenever HINT had a value. The spec's own adaptive examples test booleans this way. Fixes [#340](https://github.com/Citolab/qti-components/issues/340).
- Updated dependencies [[`f99bbd0`](https://github.com/Citolab/qti-components/commit/f99bbd07c2dd1919f292806e520ddcc6cc0ac320)]:
  - @qti-components/base@3.0.0-next.4

## 1.6.1-next.3

### Patch Changes

- Updated dependencies [[`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6)]:
  - @qti-components/base@3.0.0-next.3

## 1.6.1-next.2

### Patch Changes

- [#309](https://github.com/Citolab/qti-components/pull/309) [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Record-cardinality responses for portable custom interactions. A `qti-response-declaration` with `cardinality="record"` now reads its correct response (`qti-value field-identifier="…" base-type="…"`) into a field map and keeps the declared field base types. A PCI that reports a record in QTI Appendix C JSON (`{ record: [{ name, base: { float | point | … } }] }`) has it stored as that field map (`{ time: '4.12', point: '455 250' }`) instead of `"[object Object]"`, gets it back in `boundTo` typed by the declaration, and receives the record correct response in `responseDeclaration`. `qti-field-value` accepts a variable declared with `cardinality="record"` and reports the field's base type, so `qti-gte`/`qti-lte` compare a float field and `qti-inside` tests a point field. `qti-correct` returns a record's correct response. `BaseType` gains `point`, and `@qti-components/base` exports `RecordValue`, `isRecordValue`, `readRecordFieldValues` and `inferRecordFieldBaseType`.

  Comparisons (`qti-gt`, `qti-gte`, `qti-lt`, `qti-lte`) with a NULL operand are NULL (false), as in QTI: a missing response or a missing record field used to count as 0, so `lte(RESPONSE, 5)` passed without a response.

  The PCI iframe takes the language of the interaction (the nearest `lang` or `xml:lang`, else the page's `lang`) instead of always `lang="en"`, so a PCI that follows `lang` shows its own texts in the item's language.

- Updated dependencies [[`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a)]:
  - @qti-components/base@2.5.0-next.2

## 1.6.1-next.1

### Patch Changes

- Updated dependencies [[`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd)]:
  - @qti-components/base@2.5.0-next.1

## 1.6.1-next.0

### Patch Changes

- Updated dependencies [[`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7)]:
  - @qti-components/base@2.4.1-next.0

## 1.6.0

### Minor Changes

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Complete `qti-contains`, and with it fix how every operator compares a directed pair.

  `qti-contains` carried its own `TODO: implement this for other types than directedPair`. Two things
  were wrong, and both changed scores:

  - **It tested intersection, not containment.** For `multiple` cardinality the check was
    `intersection.length > 0`, so one shared value was enough: `[A,B]` "contained" `[A,C]`. The spec
    wants every value of the second container present in the first, multiplicity included. Ordered
    containers were not handled at all; they now need the second to appear as a contiguous
    sub-sequence, so `[A,B,C]` contains `[B,C]` but not `[C,A]` or `[A,C]`.
  - **Only `directedPair` worked.** Every other base type hit an `unsupported baseType` error and
    returned false. All base types work now, compared the way `ScoringHelper` compares them.

  A first sub-expression of single cardinality is not what the spec describes — it wants two
  containers — but items in the wild write that and mean `qti-member`. That shape keeps working, with
  a warning, rather than silently scoring 0.

  **`directedPair` comparison ignored direction.** `ScoringHelper.compareSingleValues` sorted both
  operands the moment it split them, which made the `baseType === 'pair'` sort below it dead code and
  every directed pair order-insensitive: a candidate who matched the right two identifiers the wrong
  way round scored as correct. Only `pair` is unordered; a `directedPair` is now compared as written.

  This reaches every operator that compares values — `qti-match`, `qti-equal`, `qti-member`,
  `qti-contains` — so gap-match, associate and order interactions all score directed pairs correctly
  now. Nothing in the test or story suites depended on the old leniency, but authored items that did
  will score differently. `compareSingleValues` gained a spec of its own, since a mistake in it is a
  mistake in all of those operators at once.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Let an operator declare the base type its result always has, instead of guessing it from the value.

  The QTI vocabulary fixes the result type of some operators regardless of their operands:
  `qti-divide` is a float even when it divides two integers exactly, `qti-round` an integer whatever it
  rounds. Reading the type off the computed value cannot know that — `divide(8, 2)` is `4`, which looks
  like an integer — and `compareSingleValues` parses an integer with `parseInt`, so the other operand
  was compared with its fraction discarded:

  ```
  equal( divide(8, 2), 2.5 )   was true
  ```

  `QtiExpression` gains a `resultBaseType` that operators override. Declared as `float`:
  `qti-divide`, `qti-power`, `qti-math-constant`, `qti-stats-operator`, `qti-integer-to-float`,
  `qti-round-to`, and `qti-math-operator` for everything but `floor`, `ceil` and `signum`. Declared as
  `integer`: `qti-integer-divide`, `qti-integer-modulus`, `qti-round`, `qti-truncate`,
  `qti-container-size`, and those three `qti-math-operator` functions. Operators whose type follows
  their operands — a `qti-sum` of integers is an integer — declare nothing and are still read off the
  value.

  This is the root-cause half of the earlier `baseType: 'integer'` change, which stopped every result
  being labelled an integer but still inferred from the value.

  Alongside it, an integer comparison no longer truncates a fractional operand. `parseInt` reads "2"
  and "2.5" as the same number, so a response genuinely declared `base-type="integer"` matched a
  candidate's "4.5" against a correct "4". When either side has a fractional part the two are not the
  same number and are compared in full; two whole values still go through `parseInt`, keeping its
  tolerance of input like "12 euro".

  Covered end to end by a new item fixture, because no item in this repo computes with `qti-divide` or
  `qti-math-operator` — 0 of 295 — so nothing exercised numeric comparison through real response
  processing.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - **Interpolation tables now match on ranges, which changes existing scores.** An entry's
  `source-value` is the lower bound of a range, not a value to match exactly, and `include-boundary`
  (default `true`) says whether the bound itself is in range. Entries are tested in document order and
  the first one the value clears wins.

  We matched exactly and ignored `include-boundary` entirely, so a value between two entries found
  nothing and scored 0. Read this one before upgrading: a table in this repo's own fixture
  (`3 -> 2`, `2 -> 1`, `1 -> 0`, `0 -> 0`, every entry `include-boundary="false"`) now scores a raw 3 as
  1 where it used to be 2, and a raw 2 as 0 where it used to be 1. If your tables were authored
  against the old exact matching, their scores move. This also diverges deliberately from the Citolab
  scoring engine, which documents exact matching rather than ranges.

  `OutcomeVariable.interpolationTable` changes type with it, from `Map<number, number>` to an ordered
  `InterpolationTableEntry[]` — a Map keyed by source value cannot express a bound, a boundary rule or
  document order.

  `qti-lookup-outcome-value` returns `null` rather than `0` when nothing matches, and leaves the
  outcome at the default its declaration gave it instead of writing a score the table never specified.
  It never wrote on a miss before either; only the return value changed.

  **`qti-equal` supports `tolerance-mode="absolute"` and `"relative"`.** Both previously logged
  "toleranceMode is not supported yet" and returned false whatever the values, so a tolerant
  comparison could never succeed. `tolerance` takes one or two numbers (one means both sides);
  `absolute` reads them as offsets around the second expression, `relative` as percentages of it.
  `include-lower-bound` and `include-upper-bound` default to true and are read off the attribute
  rather than declared as Lit boolean properties, because QTI writes `include-lower-bound="false"` and
  Lit's boolean converter takes the mere presence of an attribute as true.

  **`qti-exit-test`** ends a test's outcome processing, the counterpart of `qti-exit-response` and
  caught the same way in `QtiOutcomeProcessingProcessor`.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Implement the four expressions and rules the scoring engine supports and we had no element for at
  all. Each was previously an unknown tag: inert, silently contributing nothing to a score.

  `qti-math-constant` returns `pi` or `e` as a float, and NULL for a name outside that vocabulary.

  `qti-exit-response` ends the attempt's response processing. An exit can sit at any depth — inside a
  `qti-response-condition` branch, inside a `qti-response-processing-fragment` — and has to stop every
  rule after it, not just its own siblings, so it throws a `QtiExitResponseSignal` that
  `qti-response-processing` catches at the top of the run. Unwinding the stack reaches every one of
  those loops without each having to report upwards. The outcomes set before the exit are kept,
  because a `qti-set-outcome-value` has already dispatched by the time the signal is thrown. Anything
  that is not the signal rethrows, so a genuine error in a rule still surfaces.

  `qti-response-processing-fragment` runs its rules in place, in document order, exactly as if they
  had been written where the fragment sits. A fragment held in a separate file is still not pulled
  in, because `qti-include` is not resolved — only the rules authored inside the element run.

  `qti-number-selected` counts the item references the test selected, narrowed by
  `section-identifier`, `include-category` and `exclude-category`. It counts the item refs in the
  document rather than the entries in the test context, so it is the same set `qti-test-variables`
  aggregates over and it is right before any item has been attempted.

  The last two share how they choose item refs, so that selection moved into one place
  (`internal/item-ref-selection`). `qti-test-variables` gains `section-identifier` from the move —
  it filtered by category but had no way to scope to a section.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Close the gaps between our scoring and the QTI expression vocabulary, found by comparing against
  the Citolab QTI scoring engine's supported-feature list. Four of these silently produced a wrong
  score rather than failing.

  **`qti-test-variables` never aggregated anything.** The test-level expression that sums an
  item variable across the test — the one that computes a test's total — always returned 0, or
  threw. Three faults stacked:

  - It resolved the test element from a `qti-assessment-test-connected` listener on itself, but that
    event bubbles _up_ from the test while the expression sits inside that test's
    `qti-outcome-processing`. The listener never fired. It now walks up with `closest()`.
  - The item-ref query read `qti-asssessment-test qti-assessment-item-ref` — three s's, and a
    descendant selector that would match nothing even spelled right, since it runs _on_ the test
    element. `test-base.ts` already had the correct form.
  - `exclude-category` overwrote the `include-category` result instead of narrowing it, so an item
    passing both attributes was decided by the exclude list alone. Both now apply, and each side
    reads `category` as the space-separated list the spec defines.

  **`weight-identifier` was a no-op.** `QtiAssessmentItemRef.weigths` was an empty `Map` nothing ever
  wrote to: the `<qti-weight>` children in the test document were never read, so every weight fell
  back to 1 and a `value="0"` item still counted. Replaced by a `weights` getter that reads them on
  access — they are not in the DOM at construction time. This repo's own `biologie` test masked it,
  because its zero-weight items are also excluded by category.

  The misspelled `weigths` is gone rather than kept as a deprecated alias. Nothing that worked is
  broken by that: the property only ever handed back an empty Map. An alias was the first attempt,
  but two accessors where one returns the other sends the custom-elements-manifest analyzer's type
  parser circular, failing `pnpm run cem`.

  **`qti-math-operator` `log` returned the natural logarithm.** The QTI vocabulary defines `log` as
  base 10 and `ln` as natural; both called `Math.log`. Any item using `log` scored against the wrong
  curve. Items relying on the old behaviour should move to `ln`, which is unchanged. Also adds
  `secant`/`cosecant`/`cotangent` (and the short `sec`/`csc`/`cot`), `toDegrees` and `toRadians`,
  which had no implementation and fell through to a null.

  **`qti-pattern-match` was unanchored.** `new RegExp(pattern).test(value)` matches a substring, so
  `[0-9]+` accepted `"abc123"`. XML Schema pattern semantics match the whole value; the pattern is
  now wrapped as `^(?:…)$` so a top-level alternation cannot escape the anchors. Compiled with the
  unicode flag first so `\p{L}` category escapes work, falling back without it for patterns that flag
  rejects.

  **`qti-field-value` threw on a missing field.** `qti-is-null` over a `qti-field-value` is the
  specified way to ask whether a record carries a field, which requires a missing one to be an
  ordinary NULL — throwing aborted the whole response-processing run instead. Every failure path is
  now NULL.

  **`qti-integer-modulus` disagreed with `qti-integer-divide` on negatives.** The divide rounds down
  (`Math.floor`) while the modulus used JavaScript's `%`, which truncates toward zero: `-7 divide 3`
  gave `-3` but `-7 modulus 3` gave `-1`, where floored division leaves `2`. The remainder is now
  computed to pair with the divide.

  **`qti-stats-operator` implemented two of six functions.** `median`, `popVariance`,
  `sampleVariance` and `sampleSD` warned and returned null; only `mean` and `popSD` worked. A sample
  statistic over a single observation is NULL rather than a division by zero.

  **`qti-match-table` was not read at all.** `qti-outcome-declaration` parsed only
  `qti-interpolation-table`, so `qti-lookup-outcome-value` against a match table always scored 0.
  Match-table targets keep their authored spelling, since a match table may map onto identifiers or
  strings rather than numbers.

  **`qti-repeat` had no iteration cap.** `number-repeats` may name a variable, so a bad value could
  build an unbounded container and hang the tab. Capped at 1000, matching the scoring engine.

### Patch Changes

- [#215](https://github.com/Citolab/qti-components/pull/215) [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54) Thanks [@BrianCitolab](https://github.com/BrianCitolab)! - Support `shape="default"` area map entries, which neither render nor score.

  A `default` area is the whole image. QTI 3.0 §7.9 ends its coords list with "default: no
  coordinates should be given", but the XSD makes `coords` `use="required"`, so real items carry
  filler — `0,0,100%,100%` in Citolab/qti-components#83. Both places that read an area treated that
  filler as geometry:

  `positionShapes` knew `circle`, `rect`, `ellipse` and `poly`, so a `default` entry fell to its
  `default:` branch, logged `Unsupported shape: default` and wrote no styles at all — showing the
  correct response left the area in the DOM with no size, invisible. It now spans the image, and the
  coords are deliberately not read: HTML, where the vocabulary comes from, settles it with "This area
  is the whole image. (The coords attribute is not used.)"

  `ScoringHelper.isPointInArea` had a `case 'default'` folded in with `case 'circle'`, which demands
  exactly three coords, so it rejected every real entry as an `Invalid circle definition` and a click
  outside the other areas scored nothing. `default` now returns true for any point without reading
  coords.

  A whole-image area overlaps every other area, which made a missing `break` in
  `qti-map-response-point` reachable for the first time: a point inside a smaller area scored that
  area _and_ the catch-all. §7.4 — "each area is tested in turn, with those listed first taking
  priority in the case where areas overlap and a point falls in the intersection" — so matching now
  stops at the first area containing the point.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Stop doing expensive work for log lines nobody reads, and log at the right level.

  Two traces serialised data on every expression evaluation, whether or not anything was listening —
  `console.debug` computes its arguments regardless of the console's level:

  - `qti-multiple` logged `this.innerHTML`, serialising its whole DOM subtree. It wraps the correct
    response in most choice items, so this ran on every scoring pass.
  - `qti-default` logged `JSON.stringify(itemContext)`, serialising an item's entire variable set —
    and did it _before_ the null check that may return early.

  Two more fired per child per expression evaluation in `QtiExpression.getVariables` and carried no
  information the caller did not already have. All four are gone; no debug infrastructure gated them,
  so they were development traces rather than diagnostics anyone could rely on.

  Error conditions in `qti-lte` and `qti-gte` were reported with `console.log` rather than
  `console.error` (and `qti-gte` named itself "qte"), and the `disableAfterIfMaxChoicesReached`
  deprecation notice used `console.log` where a deprecation belongs at `console.warn`. No
  `console.log` remains in shipped source.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Read two QTI attributes that never reached their properties.

  Lit derives an attribute name by lowercasing the property, so a camelCase property bound to a
  hyphenated QTI attribute has to name it explicitly. Two did not, and the attribute silently never
  arrived — no error, just the default.

  `qti-equal-rounded`'s `rounding-mode` was read as `roundingmode`, so every comparison used the
  `significantFigures` default. An item asking for **3 decimal places got 3 significant figures**: at
  that precision 54.598 and 54.608 are both 54.6, so a wrong answer scored full marks. The existing
  `decimalPlaces` specs did not catch it, because their values round the same under either mode.

  `qti-assessment-item`'s `time-dependent` was read as `timedependent`, so `timeDependent` stayed null
  and an item declaring `time-dependent="true"` still reported false to `test-navigation`, which reads
  it to build the computed item context.

  Found by running a computed-answer item end to end — template processing works out an answer with
  `qti-divide` and `qti-math-operator`, and response processing compares the candidate against it with
  `qti-equal-rounded`. Nothing in the repo exercised that shape before.

- [#218](https://github.com/Citolab/qti-components/pull/218) [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - **Expression results no longer claim to be integers, which changes comparisons.** Elements reached
  through `QtiExpression.getVariables` that declare no base type — every operator without a case of its
  own, and `qti-custom-operator` — were all labelled `integer`. `ScoringHelper.compareSingleValues`
  parses an integer with `parseInt`, so every non-integer result was truncated before it was compared:

  ```
  equal( divide(5, 2), 2.4 )   was true    // 2.5 and 2.4 both truncated to 2
  ```

  The base type is now read off the value: a whole number is `integer`, a fractional one `float`, a
  boolean `boolean`, anything else text. Items comparing the result of a `qti-divide`, `qti-product`,
  `qti-math-operator` or similar against a decimal will score differently — correctly — where they used
  to match on the truncated integer.

  **A NULL result is now an operand rather than a gap.** An expression evaluating to NULL was handled
  inconsistently: the old default branch kept it as a variable with a null value, while newer cases
  returned nothing and the operand was filtered out of the list entirely. Dropping it both hides the
  NULL from `qti-is-null` and shifts every operand after it, so a binary operator with a NULL first
  argument silently reads its second as its first. Every path now yields a variable whose value is
  null.

  **`qti-correct` naming an undeclared response no longer crashes the run.** It found the variable,
  deliberately defaulted it to null, and then dereferenced that null — `Cannot read properties of null
(reading 'baseType')` — taking down the whole response processing. A typo in an `identifier`, or an
  expression evaluated before its declaration registered, was enough. It is an unresolved variable, so
  it is NULL.

  `qti-is-null` gained a related fix: its `if (!variables)` guard never fired, because an empty array
  is truthy, and the read after it threw. An operand that resolves to nothing is now NULL.

- Updated dependencies [[`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`faf8844`](https://github.com/Citolab/qti-components/commit/faf884461a8fa9ad3a27e1a10e9311f2362595e5), [`4c59dc6`](https://github.com/Citolab/qti-components/commit/4c59dc6060fe83d0b92dde95e5c28924dbd87f54)]:
  - @qti-components/base@2.3.0

## 1.5.0

### Minor Changes

- [`0822231`](https://github.com/Citolab/qti-components/commit/0822231381b8b4d5d6f98c524e86cf2ef42f12ce) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Implement the `qti-printed-variable` formatting attributes: `format`, `base`, `index`, `power-form`, `field`, `delimiter` and `mapping-indicator`.

  The element rendered its value with `JSON.stringify(value, null, 2)` and declared none of these attributes, so every printed variable came out as JSON: a single value carried its quotes (`"ChoiceA"`, `"1"`), and an ordered or multiple variable printed as a pretty-printed array —

  > Here is a set of numbers: `["-98",\n  "2",\n  "-70",\n  "48"]`

  — instead of a delimited list. That is what made the mc_stat2 example look like it was printing nothing useful ([#134](https://github.com/Citolab/qti-components/issues/134)).

  Now a container prints its values joined by `delimiter` (default `;`), a record prints `name=value` pairs using `mapping-indicator` (default `=`), `index` selects one value of an ordered variable (1-based), `field` selects one field of a record, `base` prints an integer in another number base, `power-form` prints numeric values in exponential form, and `format` applies a printf-style conversion string (`%.2f`, `Score: %d`, flags `-+ 0#`, width, precision, and the conversions `d i u o x X f F e E g G s c`). A NULL variable — absent, null, or an empty container — prints nothing.

  Closes [#202](https://github.com/Citolab/qti-components/issues/202).

## 1.4.1

### Patch Changes

- [#198](https://github.com/Citolab/qti-components/pull/198) [`0173d1d`](https://github.com/Citolab/qti-components/commit/0173d1d93e6e780d97cf5c1412fad89cccf6743c) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Resolve test-level outcomes in variable expressions.

  The `variable` expression and `getVariables()` only consulted item scope, so a test-level outcome
  that had just been set — a total summed in outcome processing, say — could not be read back:
  `<qti-variable identifier="TEST_SCORE"/>` resolved to `undefined` and threw once used in a
  comparison.

  Item scope is resolved first, then the test-level outcome variables, mirroring how
  `qti-printed-variable` already does it — and an unresolved identifier now returns `null` instead of
  throwing. This is the pattern the QTI 3.0 spec's own feedback examples rely on: set a total via
  `qti-test-variables`, then branch on it with `qti-variable` in an `outcomeCondition`.

- Updated dependencies [[`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`db1364a`](https://github.com/Citolab/qti-components/commit/db1364adbf2f081f96cde3a9e5511a65c0a17d13), [`0173d1d`](https://github.com/Citolab/qti-components/commit/0173d1d93e6e780d97cf5c1412fad89cccf6743c)]:
  - @qti-components/base@2.2.0

## 1.4.0

### Minor Changes

- [#193](https://github.com/Citolab/qti-components/pull/193) [`7c7619c`](https://github.com/Citolab/qti-components/commit/7c7619c4a9ab8e98ec6ab7e5bfcc5475bc32aa3e) Thanks [@RyanPetersClassroomReady](https://github.com/RyanPetersClassroomReady)! - Add `qti-outcome-condition` with its `qti-outcome-if` / `qti-outcome-else-if` / `qti-outcome-else`
  branches.

  `outcomeCondition` is the QTI 3.0 counterpart of `responseCondition` and the element the spec's
  own feedback examples branch on. Without it, an `outcomeProcessing` block that uses one had no
  element to match and its rules never ran.

  The two conditions are structurally identical — a container that walks its branches in order and
  processes the sub-rules of the first one that applies — so that behaviour now lives in a shared
  `QtiConditionBase` / `QtiConditionIfBase` / `QtiConditionElseBase` family that both the response-
  and outcome- elements extend. `qti-response-condition` and its branches keep their existing
  behaviour.

### Patch Changes

- Updated dependencies [[`d14ea7d`](https://github.com/Citolab/qti-components/commit/d14ea7d5bfac76a138c9c870e11491c9c63469f9)]:
  - @qti-components/base@2.1.0
