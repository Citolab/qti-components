# QTI 3 XSD, vendored

The schemas the support matrix reads (roadmap 5 phase 17, [qti-support-matrix.md](../../../plans/archive/qti-support-matrix.md),
decision 1). Vendored byte for byte: do not reformat, trim or edit them. The SHA-256 below is the
check; a changed file means a new pin, not an edit.

| File                        | Source URL                                                                    | Fetched    | SHA-256                                                            |
| --------------------------- | ----------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `imsqti_asiv3p0p1_v1p0.xsd` | https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/imsqti_asiv3p0p1_v1p0.xsd | 2026-12-09 | `bd82f6df3c7acec951fffc78548325a01e9e9bc91d5768d7415bdcbdc018341d` |
| `imsqti_asiv3p0_v1p0.xsd`   | https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/imsqti_asiv3p0_v1p0.xsd   | 2026-12-09 | `01290bee61a090fa83d2d313f6821156eac9364a7a1f99caa21b1e8fbe0e8bac` |

- **3.0.1 is the reference** (decision 1): the suite's fixtures name both, 3.0.1 is the later one. A row
  that 3.0 lacks is marked "3.0.1" by the generator; 3.0 is kept only for that comparison.
- **Pinned to the suite**: the conformance suite is at `b058156e3d7c7bcc45e18b1c5cb334d8e556c5e2`
  (`apps/e2e/src/stories/conformance/conformance-todo.ts`), whose fixtures name these two schemas. The
  suite itself ships no XSD.
- **Not vendored**: the schemas the ASI files import (MathML `mathml3.xsd`, SSML `ssmlv1p1-core.xsd`,
  `xml.xsd`, `XInclude.xsd`). The support matrix reads the `asi` element and attribute declarations
  only. Roadmap G3 (fixtures validate against the XSD) will need them; vendor them then, under this
  folder, with the same table.
- **Size**: about 18 MB each, mostly documentation annotations. Kept whole because the hash is the
  pin.
