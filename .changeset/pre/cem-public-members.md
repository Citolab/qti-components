---
'@citolab/qti-components': major
'@qti-components/extended': major
'@qti-components/test': major
'@qti-components/item': patch
'@qti-components/corrections': patch
---

**Breaking:** the custom-elements manifest, and the JSX types generated from it (`qti-components-jsx.d.ts`, `qti-extended-jsx.d.ts`), list only public members. Private, protected, `#private` and static members are gone everywhere. A QTI element keeps only its attribute-backed properties (its QTI attributes, and `response`, `disabled`, `readonly` and `name` on the form-associated interactions), so `value`, `configContext`, `validate()`, `saveResponse()`, `calculate()` and similar internals are no longer JSX props or Storybook controls. Our own elements list only what the host API names, plus the attributes of controls and plugins.

- `checkDisabled()` on `<test-next>`, `<test-prev>` and `<test-end-attempt>`, and `sectionItems` and `itemIndex` on the first two, are `#private`. `<test-view-toggle>`'s `_switchView()` and `myTemplate`, and `<test-scoring-buttons>`' `myTemplate`, are `#private` too.
- Tagged `@internal`, so out of the manifest but still on the class: `updateAssessmentItemView` on the correction elements, the `computedContext` of the correction and print controls, `_internalDisabled` and `_handleTestElementChange` on the navigation controls, `testDoc` and `testXML` on `<test-container>`, `itemDoc` on `<item-container>`, and `_ttsContext` on `<test-item-to-speech>`.
- `<test-lock>`'s `unlock()` is now part of the host API.
