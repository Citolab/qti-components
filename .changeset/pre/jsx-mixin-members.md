---
'@citolab/qti-components': patch
---

The React and Solid JSX types of `<qti-test>` and `<qti-item>` now include the members their
mixins declare: `state`, `view`, `startAt`, `clock`, the transform callbacks, `navigate` and
`requestTimeout` on `qti-test`, and `view` on `qti-item`. Attribute-only props are no longer emitted
as `undefined?:`. `state` is still typed as its getter, so set it in code, not as a prop.
