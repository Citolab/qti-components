# `qti-import`: how a package will come out in our player

Roadmap entry: a row in [ROADMAP.md](ROADMAP.md) → "Not yet in a sub-roadmap"; the phases below
are a proposal until it gets a slot. Decisions go into this file until the package ships; then the
API goes into its README and this file is deleted.

## Goal

The player does not check content at runtime (decided 2026-12-01). When a package is imported, a
separate package, `packages/qti-import` (`@qti-components/import`), says how it will come out in
our player: which elements and attributes we do not support, and which combinations behave
differently from what the author may expect. It warns; it does not decide whether the package is
valid QTI.

**Not this package** (decided 2026-12-03): whether a package is valid QTI 3 (the XSD, rules from the
spec text) and converting QTI 2.x. That is [qti-convert](https://github.com/Citolab/qti-convert),
which may use the XSD validator. `qti-import` assumes valid QTI 3 and says nothing about validity.

The player never imports `@qti-components/import`; a spec asserts that no player package depends
on it.

## Who calls it

- **Authoring tools**: QTI-Editor on save or export, so the author sees what our player will do.
- **A host's upload step**: after qti-convert has validated or converted the package; a server
  (Node) or a browser.
- **CI**: a Node CLI, `qti-import check <directory>`, over our own fixtures, so we see when a
  fixture uses something we do not support.

## Two kinds of check

### 1. Supported elements and attributes, read from the CEM

The custom elements manifest (`custom-elements.json`) describes what the player supports. The
checker walks every QTI document in the package and compares it with a **support profile** built
from the CEM:

| Code                    | Finding                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| `unsupported.element`   | a `qti-*` element with no entry in the profile: it renders as an unknown element, as plain content |
| `unsupported.attribute` | an attribute the element's entry does not list: the player ignores it                              |
| `unsupported.value`     | a value outside the attribute's type when the CEM types it as a union (`'linear' \| 'nonlinear'`)  |

What the CEM has today (generated 2026-12-03 on `next`): 140 `qti-*` elements, 73 of them with no
attributes. That is right for most operators (`qti-match`), not for all. The profile is only as good
as the CEM, so I1 starts by closing the gaps:

- **Supported, but not a custom element.** `delivery` reads `qti-selection`, `qti-ordering` and
  (after T5) `qti-time-limits` from the XML, and T1 merges `qti-assessment-section-ref` into its
  section. None of them is registered, so none is in the CEM. They need an entry of their own (Q2).
- **Attributes the CEM misses.** The analyzer reads `@property` only off literal `LitElement`
  subclasses and needs `@attr` JSDoc otherwise. A missing attribute shows up as a false
  `unsupported.attribute`; running the checker over our fixtures in CI finds them.
- **Attributes that are not QTI.** The CEM also lists runtime attributes (`disabled`, `readonly`,
  `response`, `name`, `data-status`). They make the allowlist slightly wider; harmless, since the
  checker assumes valid QTI.
- **HTML, MathML and global attributes.** `p`, `img`, `table`, `math` and the global attributes
  (`class`, `id`, `xml:lang`, `dir`, `data-*`, `aria-*`, `label`) are not in the CEM. The profile has
  one list of the ones the player renders natively.

The profile is generated at build time from the CEM into the package's `dist` (the CEM itself is not
committed), so a published version carries the profile of its release. A spec checks that every
element the umbrella package registers has a profile entry, so a component without CEM JSDoc fails
CI instead of producing false warnings.

### Profiles: lite and full

Proposed 2026-12-04 with the user, with the lite profile
([feature-modules.md](feature-modules.md) → The lite profile). The checker takes a profile:

```ts
checkPackage({ manifest, read, profile: 'lite' }); // or 'full', the default
```

- **`full`:** everything the player supports with every module plugged in; the checks above.
- **`lite`:** the full profile minus what lite leaves out. A package that uses any of it gets a
  `profile.*` finding: `submission-mode="simultaneous"`, `qti-time-limits` and
  `allow-late-submission`, processing that reads `duration`, `qti-selection`, `qti-ordering
shuffle="true"`, `qti-assessment-section-ref`, `qti-branch-rule`, `qti-pre-condition`,
  `allow-review="false"`.

Those findings mean "will not run in lite", not "behaves differently", so they need a severity the
checker does not have yet:

| Code                  | Finding                                    | Severity |
| --------------------- | ------------------------------------------ | -------- |
| `profile.not-in-lite` | an element or attribute value lite refuses | `error`  |

`kind` gains `'profile'`, `severity` gains `'error'`. A `profile.*` finding names the module that
would make it run (`time-limits`, `selection`…), so a host knows whether to plug it in or send
the test to the server.

The lite profile is not built from the CEM alone: the CEM lists elements and attributes, not which
values a module adds (`simultaneous` is a value of `submission-mode`). It comes from the modules'
own declarations (Q2).

### 2. Combinations: how the player behaves

Rules across attributes and files, each with a plain-language effect. The first list, from
roadmap 1 (T6's plan) and QTI:

| Code                                         | Combination                                                                        | What our player does                         | Basis                                    |
| -------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------- |
| `behaviour.adaptive-in-simultaneous`         | an adaptive item referenced from a simultaneous part                               | runs it as one attempt, no adaptive loop     | T6; info model §5.159 (Q1)               |
| `behaviour.end-attempt-in-simultaneous`      | `qti-end-attempt-interaction` in an item of a simultaneous part                    | disables it                                  | T6; info model §2.4.5 vs §2.8.2          |
| `behaviour.printed-variable-in-simultaneous` | `qti-printed-variable` of an outcome in a simultaneous part                        | shows the background score as it is          | T6                                       |
| `behaviour.skipping-in-simultaneous`         | `allow-skipping` declared on or inside a simultaneous part                         | ignores it                                   | info model §7.19 (individual only)       |
| `behaviour.validate-in-simultaneous`         | `validate-responses` declared there                                                | ignores it                                   | info model §7.19 (individual only)       |
| `behaviour.attempts-in-simultaneous`         | `max-attempts` other than 1 there                                                  | one attempt                                  | info model §2.8.2, §5.159 (Q3)           |
| `behaviour.feedback-in-simultaneous`         | feedback in an item of a simultaneous part, or `show-feedback="true"` there        | shows no feedback during the part            | info model §2.8.2 (Q4)                   |
| `behaviour.attempts-on-adaptive`             | `max-attempts` resolving onto an adaptive item                                     | ignores it; `completionStatus` ends the item | info model §7.19                         |
| `behaviour.branching-in-nonlinear`           | `qti-pre-condition` or `qti-branch-rule` on an item or section of a nonlinear part | ignores them                                 | info model §5.6; T8                      |
| `behaviour.solution-without-answer`          | `show-solution="true"` on an item with no correct response or mapping              | has no solution to show                      | `readItemFacts().hasCorrectResponse`; T3 |

Candidates to check before they become rules: `allow-review="false"` in a linear part,
`max-attempts="0"` with `validate-responses` in an individual linear part, `qti-time-limits` with
`allow-late-submission` in a part submitted at the end (T5). Each rule is checked with the
`qti-spec-check` skill before it is added.

Where a rule follows from `delivery`, the checker asks `delivery` (`buildTestModel`'s resolved
session control, `readItemFacts`, the item rules) instead of repeating the logic, so the warning and
the player cannot drift apart.

## Runtime and reuse

Plain TypeScript with no browser globals, like `@qti-components/delivery`: under Node with
`@xmldom/xmldom`, in a browser with `DOMParser`. The caller parses; the checker reads `delivery`'s
`XmlElement` interface (attributes and child elements).

From `@qti-components/delivery`: `XmlElement` and its helpers, `buildTestModel` (test parts,
`submission-mode`, item-refs, resolved session control) and `readItemFacts` (`adaptive`, correct
response). `buildTestModel` reads `qti-assessment-section` only, so the checker resolves section-refs
first. For "declared where" the checker reads each `qti-item-session-control` itself; `delivery` does
not change.

## API

```ts
import { checkPackage } from '@qti-components/import';

const findings = await checkPackage({
  manifest: 'imsmanifest.xml',
  read: path => parse(files[path]) // (path) => XmlElement | Promise<XmlElement>; the caller parses
});
```

`checkItem` and `checkTest` check one document, for an editor with one file open. `read` resolves a
package path; the checker never touches a file system or the network.

```ts
interface Finding {
  /** Stable: `unsupported.attribute`, `behaviour.adaptive-in-simultaneous`. Hosts key on it. */
  code: string;
  kind: 'unsupported' | 'behaviour';
  /** warning by default; a host may treat any code as an error in its own upload step. */
  severity: 'warning' | 'info';
  location: {
    file: string;
    element: string; // 'qti-assessment-test/qti-test-part[@identifier=P1]/qti-item-session-control'
    attribute?: string;
    line?: number; // when the parser gives it (xmldom does, a browser does not)
  };
  /** The other end of a combination: the item finding points at its test part. */
  related?: Finding['location'][];
  /** What it relies on: the CEM entry, or the rule's QTI section and roadmap phase. */
  basis: string;
  /** English, one sentence, says what the player does; hosts translate by `code`. */
  message: string;
}
```

## Questions (not decided)

- **Q1. Adaptive items in a simultaneous part.** Info model §5.159 (`submission-mode`): "For this
  reason, adaptive items are not compatible with the simultaneous mode." §2.8.2 and impl. guide §4.1
  carry the same paragraph without that sentence; T6's plan says the spec does not forbid it. Here it
  is a warning either way; whether it is invalid QTI is qti-convert's, and T6's text should cite §5.159.
- **Q2. Where supported but unregistered elements are declared** (`qti-selection`, `qti-ordering`,
  `qti-time-limits`, `qti-assessment-section-ref`). Recommended: in the CEM, so "the CEM describes
  what is supported" holds without exceptions, not in a list exported by `delivery`.
  - **Now (I1):** JSDoc-only declarations the analyzer picks up, one per tag, with `@attr` for every
    attribute `delivery` reads.
  - **Later:** [feature modules](feature-modules.md) (to investigate, after 10.0; the file is not on
    `next` yet) give each optional QTI feature a registered element that imports its module. That
    element replaces the JSDoc-only declaration under the same CEM entry, so `qti-import` does not
    change. The element must be a literal `LitElement` subclass with `@attr` JSDoc, or the CEM lists
    the tag without its attributes.
  - `qti-assessment-section-ref` is not a feature (T1 merges it), so its JSDoc-only declaration stays.
  - Alternative, not recommended: read each `DeliveryFeature`'s `tags` from `delivery` in the profile
    build. That makes a second source next to the CEM.
  - **Reopened 2026-12-04 by the lite profile:** lite needs to know which attribute values a module
    adds (`submission-mode="simultaneous"`, `allow-review="false"`), which the CEM cannot say. If
    each module declares its tags and values, the lite profile is "the CEM minus the modules not
    loaded", and the runtime scan reads the same declarations. That makes the alternative the
    natural source for modules, with the CEM for the rest. Not decided.
- **Q3. `max-attempts` above 1 in a simultaneous part.** §2.8.2 says one attempt; §7.19 says a value
  above 1 means feedback must be shown, with no exception. The warning describes what we do (one
  attempt) either way.
- **Q4. Feedback in a simultaneous part.** "Feedback cannot be seen during the test" (§2.8.2), but
  review after the test is out of scope and `show-feedback` applies after the last attempt (§7.19),
  which there is the end of the part. Does our player show feedback after the part? If so, this is
  no warning.
- **Q5. Invalid Examples.** `.claude/rules/tests.md` says an Invalid Example passes when it is
  rejected "by the XSD or by the runtime". With no runtime checks and validity in qti-convert, who
  rejects them in our conformance stories?
- **Q6. The name.** qti-convert already publishes `@citolab/qti-browser-import` (browser-side package
  import). `@qti-components/import` sits close to it; `@qti-components/player-profile` or
  `@qti-components/support-check` say better what this does.

- **Q7. A runtime refusal in lite** (2026-12-04). "The player does not check content at runtime"
  (2026-12-01) and "lite refuses, never ignores" meet here. Proposed: the full report comes from
  this checker before delivery; at runtime lite only fails when the module scan finds a module that
  is not plugged in, with one error naming the modules. That is a missing module, not a content
  check, and the player still never imports this package. Needs the user's confirmation, since it
  touches the 2026-12-01 decision.

## Phases (proposed)

| #   | Phase                                                                                                                            | Needs                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| I1  | The support profile: CEM gaps closed (Q2), the HTML/MathML list, the profile generated at build, the registered-elements spec    | none                        |
| I2  | The package: `Finding`, `checkPackage`/`checkItem`/`checkTest`, the CLI, the `unsupported.*` checks, run over our fixtures in CI | I1                          |
| I3  | The `behaviour.*` rules, asking `delivery`                                                                                       | I2, T6; Q1, Q3, Q4 answered |
| I4  | The `lite` profile: `profile.*` findings, severity `error`, read from the modules' declarations                                  | I2; lite decided; Q2, Q7    |

Each phase is one PR into `next` with a changeset (the package starts at 0.x on its own version line,
like `delivery`). Specs are node specs over small XML strings and our fixtures.

## Done when

- `qti-import check` over our fixtures gives no `unsupported.*` finding for anything the player
  supports, and a finding for each element or attribute it does not.
- Every case T6 documents as not supported in a simultaneous part has a `behaviour.*` finding.
- No player package depends on `@qti-components/import`, and it has no browser globals; both are specs.
