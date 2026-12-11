---
'@citolab/qti-components': patch
---

`ref` in `@citolab/qti-components/react` takes a React ref (`ref={useRef<QtiTest>(null)}`), as it already did in `@qti-components/extended/react`. One manifest run writes the JSX types of both packages, and the umbrella's file was left without the widened `ref` once the extended package built after it (#549). A host can drop its ref wrapper: see [CitoTestUit](../plans/host-migration/citotestuit.md#react-types-ref-takes-a-refobject-mixin-members-become-props-issues-549-551).
