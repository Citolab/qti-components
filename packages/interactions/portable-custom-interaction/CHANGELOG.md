# @qti-components/portable-custom-interaction

## 2.0.0-next.19

### Patch Changes

- [#629](https://github.com/Citolab/qti-components/pull/629) [`6d3102a`](https://github.com/Citolab/qti-components/commit/6d3102a4fd3db37e71307bb1671eb714b4364990) Thanks [@herrKlein](https://github.com/herrKlein)! - A closed interaction takes no input. A slider, a custom interaction or a portable custom interaction that is `disabled`, also when the item arrives closed with a restored response, keeps its response: the slider ignores mouse and touch, the custom and portable custom interactions set `inert` on their iframe, and a portable custom interaction does not publish an answer its iframe reports while disabled. A drag still running when the item closes changes nothing. The candidate's answer stays visible and unchanged, and input works again when `disabled` is lifted. No host change is needed.

  Known limitation: the iframe of a custom or portable custom interaction is `inert` while closed, which also hides its content, the candidate's answer included, from assistive technology. The slider has no keyboard input. See `plans/show-solution.md` step 1 and `plans/qti-decisions.md` Q-77.

## 2.0.0-next.18

### Minor Changes

- [#627](https://github.com/Citolab/qti-components/pull/627) [`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1) Thanks [@herrKlein](https://github.com/herrKlein)! - An empty answer is valid unless the item sets a minimum, as QTI says, so `validate-responses="true"` no longer keeps `<test-end-attempt>` disabled on it. This changes text entry, gap match, graphic gap match, associate, upload, custom interactions and PCIs. To refuse an unanswered item, use `allow-skipping="false"`.

  - `min-associations` is 0 by default on gap match, graphic gap match and associate (it was 1).
  - A `qti-match-tabular` follows `min-associations` and `max-associations` instead of asking for one answer per row. QTI's default maximum is 1, so a table with more rows to answer sets `max-associations`.
  - Once loaded, a PCI is invalid only while its `checkValidity()` gives false, now also before the first answer; undefined is no verdict. While it is still loading, an empty response is invalid.
  - `isDefaultResponse` is true for a multiple response that was given and emptied, so `allow-skipping="false"` refuses it.

  What hosts do: [upgrades](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/upgrades.md), and per host [Kennisnet](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/kennisnet.md), [CitoTestUit](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/citotestuit.md), [Examenkompas](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/examenkompas.md), [PeilingLezen](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/peilinglezen.md), [qti-player](https://github.com/Citolab/qti-components/blob/next/plans/host-migration/qti-player.md).

### Patch Changes

- [#628](https://github.com/Citolab/qti-components/pull/628) [`3be76e9`](https://github.com/Citolab/qti-components/commit/3be76e968da1b9d09cb83f094c49d1ab72af088b) Thanks [@herrKlein](https://github.com/herrKlein)! - An unanswered PCI no longer passes validation while its module is still loading. Until the PCI has loaded, an empty response is invalid and a response that is already there is valid; from then on its `checkValidity()` decides. A PCI that fails to load does not keep the item invalid.
- Updated dependencies [[`4b7812c`](https://github.com/Citolab/qti-components/commit/4b7812c5801c3b194248f27dfc468c50bc3929b1)]:
  - @qti-components/base@3.0.0-next.41
  - @qti-components/interactions-core@3.0.0-next.21

## 2.0.0-next.17

### Patch Changes

- [#604](https://github.com/Citolab/qti-components/pull/604) [`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248) Thanks [@herrKlein](https://github.com/herrKlein)! - Docs: each interaction's description now opens with the summary from the QTI implementation guide and ends with a link to its section there ("QTI: [3.2.2 Choice Interaction](…)"). No behaviour changes.
- Updated dependencies [[`00159fe`](https://github.com/Citolab/qti-components/commit/00159fe97069c2ae436a3febb18babb47004e248)]:
  - @qti-components/interactions-core@3.0.0-next.17

## 2.0.0-next.16

### Patch Changes

- [#466](https://github.com/Citolab/qti-components/pull/466) [`8310fad`](https://github.com/Citolab/qti-components/commit/8310fad36e8058c5a0c9ba2b250e8de9c5a0111b) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - A record response no longer keeps NULL fields. QTI has no NULL field, so a field with a NULL value is not part of the record, and a record without fields is NULL (1EdTech/qti-documentation#18):

  - A field a PCI reports as `"base": null`, or as a list without values, is left out of the stored record. It was stored as `field: null`.
  - A `qti-value` with no text in a record's `qti-default-value` is left out of the record. It was stored as `field: ''`.
  - A record left with no fields is NULL. A PCI that reports only NULL fields (a graph with no points plotted) now leaves the response NULL, so `qti-is-null` on it is true and the item counts as unanswered. Before, the record of NULL fields counted as a response.

  `qti-field-value` on a left-out field is NULL, as it was for a NULL field, so scoring a record that still has fields does not change.

- Updated dependencies [[`8310fad`](https://github.com/Citolab/qti-components/commit/8310fad36e8058c5a0c9ba2b250e8de9c5a0111b)]:
  - @qti-components/base@3.0.0-next.28

## 2.0.0-next.15

### Patch Changes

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

- Updated dependencies [[`4f1a68e`](https://github.com/Citolab/qti-components/commit/4f1a68e5ee7fda9617614f8b6e9ff93e870e17c3)]:
  - @qti-components/interactions-core@3.0.0-next.11
  - @qti-components/base@3.0.0-next.25
  - @qti-components/utilities@2.0.0-next.1

## 2.0.0-next.14

### Major Changes

- [#461](https://github.com/Citolab/qti-components/pull/461) [`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1) Thanks [@herrKlein](https://github.com/herrKlein)! - **Breaking:** the `exports` maps no longer have a `"./*": "./dist/*"` entry, so only the entry points they name can be imported, not any file in `dist`. No day-one host imports a file that way (host survey, 2026-12-07).

  - `@qti-components/interactions-core` drops `./mixins/*`, `./internal/*` and `./elements/*/*`. `ChoicesMixin`, `ActiveElementMixin` and the hotspot helpers that the interactions share are in a new `./internal` entry, which carries no compatibility promise. `VocabularyMixin` comes from the root. `./elements/*` stays.
  - `Choice`, `ChoiceInterface` and `ChoicesInterface` are exported from `@qti-components/interactions-core`. The choice-based interactions' public types use them.
  - `@qti-components/loader` and `@qti-components/utilities` get an `exports` map with `.` only.

### Patch Changes

- Updated dependencies [[`b782253`](https://github.com/Citolab/qti-components/commit/b782253c1038ef5152aa603a9ba4699fc2e312b1)]:
  - @qti-components/base@3.0.0-next.24
  - @qti-components/interactions-core@3.0.0-next.10
  - @qti-components/utilities@2.0.0-next.0

## 2.0.0-next.13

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

### Patch Changes

- Updated dependencies [[`8026cf3`](https://github.com/Citolab/qti-components/commit/8026cf3575e7eb63a475a706c102ea43c47ff2d2)]:
  - @qti-components/interactions-core@3.0.0-next.9

## 1.3.0-next.12

### Patch Changes

- [#459](https://github.com/Citolab/qti-components/pull/459) [`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8) Thanks [@herrKlein](https://github.com/herrKlein)! - `@qti-components/base` exports only its public API from its root entry, the names `plans/host-api.md` lists. **Breaking:** the 52 internal names leave the root, and so the umbrella's root and `qti-base` entries. The ones other `@qti-components` packages use (`itemContext`, `interactionContext`, `boxSizing`, `setState`, `responseAttributeConverter`, `ScoringHelper`, …) move to a new entry point `@qti-components/base/internal`. It carries no compatibility promise and may change in any release. The others are no longer exported. No day-one host imports any of them (host survey, 2026-12-07).

  Newly public: `registerCustomOperator`, `unregisterCustomOperator` and their types `CustomOperator` and `CustomOperatorValue`, as the response-processing guide already showed. Also public now are `ResponseValue`, `RecordValue` and `DeliveryOptionsInterface`, the types public signatures use.

  The packages that used those internals import them from `@qti-components/base/internal` now, so they are released with it.

- Updated dependencies [[`d61e56d`](https://github.com/Citolab/qti-components/commit/d61e56d5a764d75ad34151075f9dcb6e8201dae8)]:
  - @qti-components/base@3.0.0-next.23
  - @qti-components/interactions-core@3.0.0-next.8

## 1.3.0-next.11

### Patch Changes

- [#444](https://github.com/Citolab/qti-components/pull/444) [`e147d04`](https://github.com/Citolab/qti-components/commit/e147d040f83965a80e912769c7c1516c0d31e2cf) Thanks [@herrKlein](https://github.com/herrKlein)! - Delivery options are attributes on `qti-test` and `qti-item`: `validation-display-mode`, `disable-at-max-choices`, `allow-reorder`, `inline-choice-prompt`, `inline-choice-autosize`, `pci-sandbox` and `pci-allow`, plus `info-item-category`, `timing-save-interval` and `pause-when-hidden` on `qti-test`. Each has a camelCase property that reflects to it. `configContext` is now a view over them. Reading it builds the object from the attributes. **Breaking:** assigning it sets only the keys it names (`undefined` removes one) and keeps the others, where it used to replace the whole object. `pciIframe` reads and writes `pci-sandbox` and `pci-allow`. Keys that are no attribute, such as the corrections options, pass through as given.

  Deprecated until 11, each warns once:

  - `disableAfterMaxReached` and `disableAfterIfMaxChoicesReached`: use `disableAtMaxChoices`.
  - `reportValidityAfterScoring`.
  - `auto-score-items` on `test-navigation`.
  - `require-answer` on `test-end-attempt`.

  `test-navigation.configContext` is now a deprecated alias of the test's, so options set there reach the interactions, which they did not before. Host migration: `plans/host-migration/` (citotestuit, kennisnet, examenkompas, peilinglezen and qti-player, "Delivery options are attributes", roadmap 5 phase 6).

- Updated dependencies [[`e147d04`](https://github.com/Citolab/qti-components/commit/e147d040f83965a80e912769c7c1516c0d31e2cf)]:
  - @qti-components/base@3.0.0-next.22

## 1.3.0-next.10

### Patch Changes

- [#365](https://github.com/Citolab/qti-components/pull/365) [`13f8313`](https://github.com/Citolab/qti-components/commit/13f8313f4fcf0ef2f42722fb1909f9116cd265e0) Thanks [@denisebroekman](https://github.com/denisebroekman)! - The PCI iframe keeps its native frame role: it no longer has `role="application"`, so screen-reader users can still move through the PCI by headings and landmarks. A PCI that is a desktop-like widget sets `role="application"` on its own container inside its document. The redundant `aria-hidden="false"` is gone too.

  Each PCI frame now has its own name, set as its `title` (and as the frame document's `<title>`): the `aria-labelledby` or `aria-label` authored on the interaction, else its `qti-prompt`, else "Interactive question N", N counting the PCIs in the item. It used to be "QTI PCI Iframe" for every PCI.

## 1.3.0-next.9

### Minor Changes

- [#356](https://github.com/Citolab/qti-components/pull/356) [`7f5175a`](https://github.com/Citolab/qti-components/commit/7f5175a47b0024b1f1119915ea75fd29c819c264) Thanks [@herrKlein](https://github.com/herrKlein)! - `ConfigContext.pciIframe` sets the `sandbox` and `allow` attributes of the iframe every portable custom interaction runs in, so a delivery environment decides it once: on `qti-test` for every item of the test (`test.configContext = { pciIframe: { sandbox: 'allow-scripts' } }`), or on `qti-item` for one item. `sandbox: 'allow-scripts'` gives PCIs an opaque origin, away from the host page's DOM, storage and login (for PCIs from a source the host does not trust); `allow` delegates permissions such as `autoplay` or, without a sandbox, `microphone`. An opaque origin never gets the microphone or camera, so a host that sandboxes cannot run a recording PCI. Without the setting nothing changes: the frame is same-origin with the page and has no `allow`.

### Patch Changes

- Updated dependencies [[`7f5175a`](https://github.com/Citolab/qti-components/commit/7f5175a47b0024b1f1119915ea75fd29c819c264)]:
  - @qti-components/base@3.0.0-next.7

## 1.3.0-next.8

### Patch Changes

- [#351](https://github.com/Citolab/qti-components/pull/351) [`0497eab`](https://github.com/Citolab/qti-components/commit/0497eab926dbaa5f315fd519737ce60c33a3723e) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - A PCI bound to a response with base-type `file` no longer loses its file. The item now stores the PCI's `{ data, mime, name }` as a data URL, the value `qti-upload-interaction` stores for the same file, instead of `"[object Object]"`. A PCI gets `{ data, mime }` back in `boundTo`, also for a data URL an upload interaction stored. The same applies to `list` file responses, `file` record fields, and template and context variables. The file name is not kept, as with an upload.

## 1.3.0-next.7

### Patch Changes

- Updated dependencies [[`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa), [`0f2339a`](https://github.com/Citolab/qti-components/commit/0f2339a8f4a24c0c00dc3a8cbe63dd79018703aa)]:
  - @qti-components/interactions-core@3.0.0-next.7
  - @qti-components/base@3.0.0-next.6
  - @qti-components/theme@3.0.0-next.6

## 1.3.0-next.6

### Patch Changes

- Updated dependencies [[`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3), [`f450725`](https://github.com/Citolab/qti-components/commit/f450725ce5d9223345b33a52654a9d85dc5b9ce8), [`d37349b`](https://github.com/Citolab/qti-components/commit/d37349b2144112ae61cd0ff2dae7c1166089cbf3)]:
  - @qti-components/interactions-core@3.0.0-next.6
  - @qti-components/base@3.0.0-next.5
  - @qti-components/theme@2.3.0-next.5

## 1.3.0-next.5

### Patch Changes

- Updated dependencies [[`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6), [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6), [`9e22536`](https://github.com/Citolab/qti-components/commit/9e225363df4072db7c9a7a7d680528611d5302b6)]:
  - @qti-components/base@3.0.0-next.3
  - @qti-components/theme@2.3.0-next.3
  - @qti-components/interactions-core@2.2.0-next.4

## 1.3.0-next.4

### Patch Changes

- Updated dependencies [[`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd), [`9c83247`](https://github.com/Citolab/qti-components/commit/9c83247192fb9b0fe073cf21056ab80e6b579ecd)]:
  - @qti-components/theme@2.3.0-next.2
  - @qti-components/interactions-core@2.2.0-next.3

## 1.3.0-next.3

### Patch Changes

- [#316](https://github.com/Citolab/qti-components/pull/316) [`b58d409`](https://github.com/Citolab/qti-components/commit/b58d4093456e38c992bf08cbbbc85ddf97abea40) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - The PCI iframe is now exactly as high as its content: it no longer adds 100px of empty space below it. The iframe keeps the width of its host instead of a fixed pixel width, so a PCI follows the item layout when it gets narrower, e.g. when QTI layout columns stack.

## 1.3.0-next.2

### Minor Changes

- [#309](https://github.com/Citolab/qti-components/pull/309) [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - The PCI iframe no longer loads anything from a public CDN. RequireJS (2.3.8, minified) and the QTI 3 shared vocabulary stylesheet (`native.css`: `qti-layout-row`, `qti-well`, `qti-padding-*`, …) are inlined into the iframe from this version of qti-components. It used to load RequireJS from cdnjs, and the whole qti-components bundle and `item.css` from unpkg (`@latest`). That bundle and the full `item.css` are not needed to run a PCI and are no longer loaded by default: a host that wants them in the iframe names its own copy with `data-components-cdn-url` / `data-components-css-url` (for example its own build of `@citolab/qti-components/cdn/index.js` and `item.css`). `data-require-js-url` still loads a different RequireJS instead of the inlined one. `@qti-components/theme` exports the vocabulary sheet as text: `@qti-components/theme/native-css`.

### Patch Changes

- [#309](https://github.com/Citolab/qti-components/pull/309) [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a) Thanks [@Marcelh1983](https://github.com/Marcelh1983)! - Record-cardinality responses for portable custom interactions. A `qti-response-declaration` with `cardinality="record"` now reads its correct response (`qti-value field-identifier="…" base-type="…"`) into a field map and keeps the declared field base types. A PCI that reports a record in QTI Appendix C JSON (`{ record: [{ name, base: { float | point | … } }] }`) has it stored as that field map (`{ time: '4.12', point: '455 250' }`) instead of `"[object Object]"`, gets it back in `boundTo` typed by the declaration, and receives the record correct response in `responseDeclaration`. `qti-field-value` accepts a variable declared with `cardinality="record"` and reports the field's base type, so `qti-gte`/`qti-lte` compare a float field and `qti-inside` tests a point field. `qti-correct` returns a record's correct response. `BaseType` gains `point`, and `@qti-components/base` exports `RecordValue`, `isRecordValue`, `readRecordFieldValues` and `inferRecordFieldBaseType`.

  Comparisons (`qti-gt`, `qti-gte`, `qti-lt`, `qti-lte`) with a NULL operand are NULL (false), as in QTI: a missing response or a missing record field used to count as 0, so `lte(RESPONSE, 5)` passed without a response.

  The PCI iframe takes the language of the interaction (the nearest `lang` or `xml:lang`, else the page's `lang`) instead of always `lang="en"`, so a PCI that follows `lang` shows its own texts in the item's language.

- Updated dependencies [[`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a), [`d0a05aa`](https://github.com/Citolab/qti-components/commit/d0a05aa7415a8fa98b21557481231bc434b06f6a)]:
  - @qti-components/theme@2.3.0-next.1
  - @qti-components/base@2.5.0-next.2

## 1.2.1-next.1

### Patch Changes

- Updated dependencies [[`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd), [`ea9e3c1`](https://github.com/Citolab/qti-components/commit/ea9e3c156cb477b20a23918a47ef3fbe83fdedbd)]:
  - @qti-components/base@2.5.0-next.1
  - @qti-components/interactions-core@2.1.4-next.1

## 1.2.1-next.0

### Patch Changes

- Updated dependencies [[`05c1822`](https://github.com/Citolab/qti-components/commit/05c1822887d82c5627c9bc526e97495618fa7cb7)]:
  - @qti-components/base@2.4.1-next.0
  - @qti-components/interactions-core@2.1.4-next.0
