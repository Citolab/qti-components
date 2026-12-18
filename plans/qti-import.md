# `qti-import`: how a package will come out in our player

**In short:** this roadmap is the import checker (placed 2026-12-10, with the user): an optional
step in the loading chain that warns which elements, attributes and combinations our player does not
support or runs differently, such as an adaptive item in a simultaneous part (qti-decisions.md Q-4).
Its support profile is the support matrix (roadmap 5 phase 17), so what it reports as supported is
what the matrix says. I1–I3 start now and do not hold up 10.0; I4 is the basic profile's, after it.

Roadmap entry: roadmap I in [ROADMAP.md](ROADMAP.md) → The sub-roadmaps: I1–I3 start now, next to
10.0, without holding it up; I4 with the basic profile after it (placed 2026-12-10, with the user). Decisions go into this file until the package ships; then the
API goes into its README and this file is deleted.

## Goal

The player core does not check content (decided 2026-12-01); a separate, optional step does
(changed 2026-12-07). A separate package, `packages/qti-import` (`@qti-components/import`), runs
**before `qti-transform`** in the loading chain and says how the package will come out in our
player: which elements and attributes we do not support, and which combinations behave differently
from what the author may expect. It supports them deterministically, from the CEM. It **only warns**:
the document always passes through unchanged to the transform. It does not decide whether the
package is valid QTI.

It is a temporary step: a host that knows its assessments comply with the player (a prototype, a
tool that already ran the check on upload) leaves it out of the chain and pays nothing.

**Not this package** (decided 2026-12-03): whether a package is valid QTI 3 (the XSD, rules from the
spec text) and converting QTI 2.x. That is [qti-convert](https://github.com/Citolab/qti-convert),
which may use the XSD validator. `qti-import` assumes valid QTI 3 and says nothing about validity.

Who checks what (user, 2026-12-10):

| Tool                                                  | Its job                                                                              | Not its job                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------- |
| [qti-convert](https://github.com/Citolab/qti-convert) | Whether a package is valid QTI 3 (XSD, rules from the spec text); converting QTI 2.x |                                   |
| `qti-import` (this package)                           | Warn about what our player does not support, from the CEM                            | Validity                          |
| `qti-transformers`                                    | Convert QTI XML to the HTML the player renders, with small XML edits                 | Validity: it is a plain converter |

A validity rule we find missing goes to qti-convert as an issue. The binding check the transform
already has (`validateBindings()`, cardinality against `max-choices`) stays: it does no harm, but
it is not the transform's job, and no new rule is added there.

No player package depends on `@qti-components/import`; a spec asserts it. The host composes the
chain, so the step is opt-in and tree-shakable.

## Who calls it

- **The loading chain, at runtime**: `qtiImport()` before `qtiTransformItem()` / `qtiTransformTest()`
  in a host that takes QTI it did not check (see Chaining).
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

**Decided 2026-12-10, with the user: the profile is the support matrix.** Roadmap 5 phase 17
generates one row per QTI 3 element and attribute (supported, partial with its `Q-` entry, or not
supported) from the XSD, the CEM, the conformance stories and `qti-decisions.md`
(`tools/qti-support`, `buildMatrix()`, PR #504). I1 writes those rows into this package's `dist` at
build, so a release reports exactly what its matrix says, deterministically, and the site page and
the checker cannot disagree. A `partial` row gives a finding that links its `Q-` entry. Two things
the matrix does not cover stay here: values (`unsupported.value`, where the CEM types a union) and
the HTML and MathML the player renders. A wrong row (an attribute read by another element and not
yet annotated, phase 17's open step) is fixed in the matrix, never in this package.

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

### Profiles: basic and advanced

Proposed 2026-12-04 with the user, with the basic profile
([feature-modules.md](feature-modules.md) → The basic profile). The checker takes a profile:

```ts
checkPackage({ manifest, read, profile: 'basic' }); // or 'advanced', the default
```

- **`advanced`:** everything the player supports with every module plugged in; the checks above.
  It is the profile we work towards, and the default. A package is checked against the profile the
  host loads; the import map below picks between basic, basic plus some advanced interactions, and
  advanced.
- **`basic`:** the advanced profile minus what basic leaves out. A package that uses any of it gets a
  `profile.*` finding: `submission-mode="simultaneous"`, `qti-time-limits` and
  `allow-late-submission`, processing that reads `duration`, `qti-selection`, `qti-ordering
shuffle="true"`, `qti-assessment-section-ref`, `qti-branch-rule`, `qti-pre-condition`,
  `allow-review="false"`.

Those findings mean "will not run in basic", not "behaves differently", so they need a severity the
checker does not have yet:

| Code                   | Finding                                     | Severity |
| ---------------------- | ------------------------------------------- | -------- |
| `profile.not-in-basic` | an element or attribute value basic refuses | `error`  |

`kind` gains `'profile'`, `severity` gains `'error'`. A `profile.*` finding names the module that
would make it run (`time-limits`, `selection`…), so a host knows whether to plug it in or send
the test to the server.

The basic profile is not built from the CEM alone: the CEM lists elements and attributes, not which
values a module adds (`simultaneous` is a value of `submission-mode`). It comes from the modules'
own declarations (Q2).

### The import map: which features to load

Proposed 2026-12-07 with the user; widened 2026-12-08 (user): test features are modules too, the map
lists **features, not implementation**, and `qti-import` may run on the server, which writes the map
into the HTML page ([feature-modules.md](feature-modules.md) → Test features as modules). `qti-import`
decides which features a package needs and writes a standard **import map**
(`<script type="importmap">`), not a JSON file of its own. Outcomes: only `qti-test` (basic),
`qti-test` plus the features the package uses, or everything (advanced).

```ts
modulesFor({ manifest, read, base: '/features/10.0.0/' });
// → { importMap: { imports: { 'qti-test': '/features/10.0.0/test.js', 'qti-order-interaction': '/features/10.0.0/order-interaction.js', … } },
//     bootstrap: "import 'qti-test'; import 'qti-order-interaction'; …",
//     entries: ['@citolab/qti-components/test', '@citolab/qti-components/order-interaction', …] }
```

- It reads the interaction tags and test features the whole package uses (test and items), from the
  same declarations as the basic profile (Q2). A key is the feature's name (`qti-test`,
  `qti-order-interaction`, `qti-time-limits`); its URL points into one versioned `features/` folder.
- No `lit`, `base` or chunk entries: the `features/` build bundles them as shared chunks that the
  features import by relative URL. Every key points at the same build, or the page gets two Lits.
- `bootstrap` imports every key; an import map loads nothing by itself. The page puts both in its
  HTML.
- `qti-test` loads nothing at runtime; it only checks the features the test uses against the ones
  registered (feature-modules.md → What `qti-test` still does).
- A combination of test features that no test covers is refused (feature-modules.md →
  Combinations).
- The map must be in the page before the first module loads, so it comes from a build or upload
  step or from the server. A page has one map: a single-page app that opens another test with other
  features reloads.
- Support: Safari 16.4, Chrome 89, Firefox 108, inside the browser baseline (ROADMAP → B).
- A bundler host (CitoTestUit, React) resolves imports at build time and cannot use a map; for it
  `entries` lists the umbrella subpaths to import from `dist/`.
- CLI: `qti-import modules <directory>`. A missing feature at runtime is the one refusal of Q7: one
  error naming it.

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
| `behaviour.score-undeclared`                 | an item with response processing, or a hand-scored one, without a `SCORE` or `MAXSCORE` declaration | cannot tell right from wrong: a hand-scored interaction shows no verdict | info model §2.2.2.3 ("should"); Q-54 |

Candidates to check before they become rules: `allow-review="false"` in a linear part,
`max-attempts="0"` with `validate-responses` in an individual linear part, `qti-time-limits` with
`allow-late-submission` in a part submitted at the end (T5). Each rule is checked with the
`qti-spec-check` skill before it is added.

Where a rule follows from `delivery`, the checker asks `delivery` (`buildTestModel`'s resolved
session control, `readItemFacts`, the item rules) instead of repeating the logic, so the warning and
the player cannot drift apart.

### 3. Alternate text for images (a note, 2026-12-10)

Asked by the user, found in roadmap 5 phase 17: the conformance suite's A1 "Alternate Text for
Graphics" has a delivery criterion and an import criterion.

- **A1-L1-D1 (delivery):** an `img` carries its alternate text in `alt`. All the player can do is
  not drop the author's `alt`; a conformance story checks that, and the support matrix keeps the
  criterion.
- **A1-L1-I1 (import):** the alternate text remains associated with the image. That belongs here:
  whether `alt` is there is a check at import or authoring time, where it can still be fixed. So
  this package warns about an `img` with no `alt`, and keeps each `alt` on its own
  image through the chain.

Fixture: `public/assets/qti-conformance/Basic/A1/alternate-text-for-graphics.xml`. Not in a phase
yet, and no finding code chosen. Decided 2026-12-10 with the user: only a missing `alt` warns. An
empty `alt` (`alt=""`) is how HTML marks a decorative image, so it does not warn.

## Runtime and reuse

Plain TypeScript with no browser globals, like `@qti-components/delivery`: under Node with
`@xmldom/xmldom`, in a browser with `DOMParser`. The caller parses; the checker reads `delivery`'s
`XmlElement` interface (attributes and child elements).

**The core runs on client and server** (user, 2026-12-07). `checkPackage`, the profiles, `Finding`
and `modulesFor` (the import map) are one environment-neutral core: they take `XmlElement`s and a
`read` function and return plain data, with no `fs`, no `fetch` and no `DOMParser` inside. What
differs sits in thin adapters around it, outside the core:

- **Parsing and reading files:** the caller's (`@xmldom/xmldom` and `fs` on a server, `DOMParser`
  and `fetch` in a browser).
- **Mapping an interaction to a URL** for the import map: the caller passes `resolve(specifier) →
URL`, since a server writes the URLs of its CDN or `dist` and a browser the ones it loads from.
- **The CLI** (`qti-import check`, `qti-import modules`) is a Node adapter; the runtime chain is the
  browser one.

Two specs hold it: a node spec (no DOM globals) and a browser spec run the same fixtures and must
return the same findings and the same import map, so the two cannot drift.

From `@qti-components/delivery`: `XmlElement` and its helpers, `buildTestModel` (test parts,
`submission-mode`, item-refs, resolved session control) and `readItemFacts` (`adaptive`, correct
response). `buildTestModel` reads `qti-assessment-section` only, so the checker resolves section-refs
first. For "declared where" the checker reads each `qti-item-session-control` itself; `delivery` does
not change.

## Chaining

Like `qtiTransformItem()`: a factory that returns a chainable object, checks as steps, a terminal
call at the end. The terminal calls return the document **unchanged**, so the chain feeds the
transform:

```ts
const xml = qtiImportItem()
  .parse(source) // or await .load(uri)
  .profile('advanced') // optional; 'advanced' is the default
  .checkSupport() // the CEM: unsupported.element / attribute / value
  .checkCombinations() // behaviour.*
  .onFinding(f => console.warn(f.code, f.message, f.location)) // the default handler is console.warn
  .xml(); // the same document, plus findings() on the chain

qtiTransformItem().parse(xml).html();
```

- `.findings()` returns every `Finding` so far; `.xmlDoc()` returns the parsed document, so a host
  that already parsed does not parse twice.
- Nothing throws and nothing is removed because of a finding. A host that wants to refuse reads
  `findings()` itself.
- `qtiImportTest()` is the same chain for a test. The combination rules need the test **and** its
  items (an item alone does not know it sits in a simultaneous part), so it takes a resolver:
  `.load(uri).resolveItems(href => …)`. Without one it runs the test-only rules and says so in one
  `info` finding (Q8).
- Each check is also a plain function `(doc) => Finding[]`, so it runs inside transform's own
  `.fn(...)` step, and `checkPackage` is those functions over a manifest.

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
  /** warning by default; a host may treat any code as an error in its own step. The chain never does. */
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

- **Q1. Adaptive items in a simultaneous part.** Answered 2026-12-10, with the user: the player
  keeps running the item once, without its loop (qti-decisions.md Q-4), and this package warns about
  it (`behaviour.adaptive-in-simultaneous`, I3); that is why I1–I3 start now. Info model §5.159
  (`submission-mode`): "For this reason, adaptive items are not compatible with the simultaneous
  mode." §2.8.2 and impl. guide §4.1 carry the same paragraph without that sentence. Whether it is
  invalid QTI is qti-convert's.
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
  - **Reopened 2026-12-04 by the basic profile:** basic needs to know which attribute values a module
    adds (`submission-mode="simultaneous"`, `allow-review="false"`), which the CEM cannot say. If
    each module declares its tags and values, the basic profile is "the CEM minus the modules not
    loaded", and the runtime check reads the same declarations. That makes the alternative the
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
  rejects them in our conformance stories? Answered 2026-12-10, with the user: qti-convert. A story
  whose item the transform already rejects passes; any other is `todo` with a qti-convert issue
  (first: Q2-L2-D52, min-choices above max-choices, Citolab/qti-convert#1).
- **Q6. The name.** qti-convert already publishes `@citolab/qti-browser-import` (browser-side package
  import). `@qti-components/import` sits close to it; `@qti-components/player-profile` or
  `@qti-components/support-check` say better what this does.

- **Q7. Basic and a warn-only chain** (2026-12-04, reopened 2026-12-07). The chain only warns and
  passes through; "basic refuses, never ignores" needs a refusal. Proposed: `profile.not-in-basic`
  stays a finding (severity `error`, passes through like the rest); the refusal is the module scan
  failing with one error naming the missing modules, which the chain does not do.
- **Q8. Combination rules in a chain over one document.** The rules are across files. Options: the
  resolver above (recommended), or `checkPackage` only for combinations and the chain for
  `unsupported.*`.
- **Q9. Cost at runtime.** The profile ships in the bundle of whoever uses the step. Size it in I1;
  if it is large, load it lazily (`import()`), which makes the chain async.
- **Q10. The import map** (2026-12-07). Open: the specifier per interaction package (stable, and
  re-registered by `qti-interactions`); whether the three basic interactions are in the core or
  also modules; whether a runtime-injected map works on the baseline; one map or several per page.
  Not before 10.0: the basic profile is an experiment after the release (decided 2026-12-09).

## Phases (proposed)

| #   | Phase                                                                                                                                  | Needs                     |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| I1  | The support profile: the phase 17 matrix rows written at build, values from the CEM, the HTML/MathML list, Q2                          | roadmap 5 phase 17        |
| I2  | The package, `Finding`, the chain (`qtiImportItem`/`qtiImportTest`), `checkPackage`, the CLI, `unsupported.*`, run over fixtures in CI | I1                        |
| I3  | The `behaviour.*` rules, asking `delivery`                                                                                             | I2, T6; Q3, Q4 answered   |
| I4  | The `basic` profile: `profile.*` findings, severity `error`, read from the modules' declarations                                       | I2; basic decided; Q2, Q7 |

I1–I3 start now, next to 10.0; the release does not wait for them, since the package is opt-in and
on its own version line. I4 waits for the basic profile ([roadmap 8](roadmap-basic-profile.md)), after 10.0 (decided 2026-12-10). Q6, the package name, is answered before I2 publishes it; Q3 and Q4 before I3.

Each phase is one PR into `next` with a changeset (the package starts at 0.x on its own version line,
like `delivery`). Specs are node specs over small XML strings and our fixtures.

## Done when

- `qti-import check` over our fixtures gives no `unsupported.*` finding for anything the player
  supports, and a finding for each element or attribute it does not.
- Every case T6 documents as not supported in a simultaneous part has a `behaviour.*` finding.
- No player package depends on `@qti-components/import`, and it has no browser globals; both are specs.
