/**
 * QTI elements and attributes we support without an element of our own: a parent or a processing
 * step reads them. The support matrix shows each as "supported", read by `reader`.
 *
 * `node` is `qti-x` (an element) or `qti-x@attr` (an attribute). `reader` is the repo file that
 * reads it. The drift spec fails when the reader does not contain the element's name literally, or,
 * for an attribute, the attribute's name as a quoted string, so an entry cannot outlive the code
 * that reads it. Add an entry only after reading the code, not a
 * comment or an error message that happens to name it.
 */
export const READ_BY = [
  {
    node: 'qti-correct-response',
    reader: 'packages/qti-delivery/src/model/item-facts.ts',
    note: 'childElement(declaration, …)'
  },
  {
    node: 'qti-mapping',
    reader: 'packages/qti-delivery/src/model/item-facts.ts',
    note: 'childElement(declaration, …)'
  },
  { node: 'qti-map-entry', reader: 'packages/qti-delivery/src/model/item-facts.ts', note: 'childElement(mapping, …)' },
  {
    node: 'qti-area-mapping',
    reader: 'packages/qti-delivery/src/model/item-facts.ts',
    note: 'childElement(declaration, …)'
  },
  {
    node: 'qti-area-map-entry',
    reader: 'packages/qti-delivery/src/model/item-facts.ts',
    note: 'childElement(areaMapping, …)'
  },
  {
    node: 'qti-default-value',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: 'querySelectorAll of the record'
  },
  {
    node: 'qti-value',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: 'qti-default-value > qti-value'
  },
  {
    node: 'qti-weight',
    reader: 'packages/qti-test/src/components/qti-assessment-item-ref/qti-assessment-item-ref.ts',
    note: ':scope > qti-weight'
  },
  {
    node: 'qti-ordering',
    reader: 'packages/qti-transformers/src/test/section-elements.ts',
    note: 'isLocal(el, …) in the test transform'
  },
  {
    node: 'qti-selection',
    reader: 'packages/qti-transformers/src/test/section-elements.ts',
    note: 'isLocal(el, …) in the test transform'
  },
  {
    node: 'qti-assessment-section-ref',
    reader: 'packages/qti-transformers/src/test/section-refs.ts',
    note: 'merged on load (Q-13)'
  },
  { node: 'qti-time-limits', reader: 'packages/qti-delivery/src/model/test-model.ts', note: 'childElement(owner, …)' },
  {
    node: 'qti-match-table',
    reader: 'packages/qti-elements/src/components/qti-outcome-declaration/qti-outcome-declaration.ts',
    note: 'querySelector in the outcome declaration'
  },
  {
    node: 'qti-match-table-entry',
    reader: 'packages/qti-elements/src/components/qti-outcome-declaration/qti-outcome-declaration.ts',
    note: 'querySelectorAll in the match table'
  },
  {
    node: 'qti-interaction-modules',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: '#getInteractionModules()'
  },
  {
    node: 'qti-interaction-module',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: '#getInteractionModules()'
  },
  {
    node: 'qti-interaction-markup',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: '#addMarkupToIframe()'
  },
  {
    node: 'qti-template-variable',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: 'getTemplateVariables()'
  },
  {
    node: 'qti-context-variable',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: 'getContextVariables()'
  },
  // Attributes of the elements above, each where it is read.
  {
    node: 'qti-interaction-modules@primary-configuration',
    reader: 'packages/qti-transformers/src/item/configure-pci.ts',
    note: 'read by the configurePci transform'
  },
  {
    node: 'qti-interaction-module@primary-path',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: '#getInteractionModules()'
  },
  {
    node: 'qti-interaction-module@fallback-path',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: '#getInteractionModules()'
  },
  {
    node: 'qti-template-variable@template-identifier',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: 'getTemplateVariables()'
  },
  {
    node: 'qti-context-variable@identifier',
    reader: 'packages/interactions/portable-custom-interaction/src/qti-portable-custom-interaction.ts',
    note: 'getContextVariables()'
  },
  {
    node: 'qti-mapping@default-value',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#mapping in the response declaration'
  },
  {
    node: 'qti-mapping@lower-bound',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#mapping in the response declaration'
  },
  {
    node: 'qti-mapping@upper-bound',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#mapping in the response declaration'
  },
  {
    node: 'qti-map-entry@map-key',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#mapping in the response declaration'
  },
  {
    node: 'qti-map-entry@mapped-value',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#mapping in the response declaration'
  },
  {
    node: 'qti-map-entry@case-sensitive',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#mapping in the response declaration'
  },
  {
    node: 'qti-area-mapping@default-value',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#areaMapping in the response declaration'
  },
  {
    node: 'qti-area-mapping@lower-bound',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#areaMapping in the response declaration'
  },
  {
    node: 'qti-area-mapping@upper-bound',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#areaMapping in the response declaration'
  },
  {
    node: 'qti-area-map-entry@shape',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#areaMapping in the response declaration'
  },
  {
    node: 'qti-area-map-entry@coords',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#areaMapping in the response declaration'
  },
  {
    node: 'qti-area-map-entry@mapped-value',
    reader: 'packages/qti-elements/src/components/qti-response-declaration/qti-response-declaration.ts',
    note: '#areaMapping in the response declaration'
  },
  {
    node: 'qti-match-table-entry@source-value',
    reader: 'packages/qti-elements/src/components/qti-outcome-declaration/qti-outcome-declaration.ts',
    note: 'matchTable in the outcome declaration'
  },
  {
    node: 'qti-match-table-entry@target-value',
    reader: 'packages/qti-elements/src/components/qti-outcome-declaration/qti-outcome-declaration.ts',
    note: 'matchTable in the outcome declaration'
  },
  {
    node: 'qti-time-limits@min-time',
    reader: 'packages/qti-delivery/src/model/test-model.ts',
    note: 'timeLimitsOf(owner)'
  },
  {
    node: 'qti-time-limits@max-time',
    reader: 'packages/qti-delivery/src/model/test-model.ts',
    note: 'timeLimitsOf(owner)'
  },
  {
    node: 'qti-time-limits@allow-late-submission',
    reader: 'packages/qti-delivery/src/model/test-model.ts',
    note: 'timeLimitsOf(owner)'
  },
  {
    node: 'qti-selection@select',
    reader: 'packages/qti-transformers/src/test/select-sections.ts',
    note: 'applied on load by the test transform'
  },
  {
    node: 'qti-selection@with-replacement',
    reader: 'packages/qti-transformers/src/test/select-sections.ts',
    note: 'applied on load by the test transform'
  },
  {
    node: 'qti-ordering@shuffle',
    reader: 'packages/qti-transformers/src/test/shuffle-sections.ts',
    note: 'applied on load by the test transform'
  },
  {
    node: 'qti-assessment-section-ref@href',
    reader: 'packages/qti-transformers/src/test/section-refs.ts',
    note: "fetched by href, merged with the reference's identifier (Q-13)"
  },
  {
    node: 'qti-assessment-section-ref@identifier',
    reader: 'packages/qti-transformers/src/test/section-refs.ts',
    note: "fetched by href, merged with the reference's identifier (Q-13)"
  },
  {
    node: 'qti-weight@identifier',
    reader: 'packages/qti-test/src/components/qti-assessment-item-ref/qti-assessment-item-ref.ts',
    note: 'weights, keyed by identifier'
  },
  {
    node: 'qti-weight@value',
    reader: 'packages/qti-test/src/components/qti-assessment-item-ref/qti-assessment-item-ref.ts',
    note: 'weights, keyed by identifier'
  },
  {
    node: 'qti-value@field-identifier',
    reader: 'packages/qti-base/src/lib/record.ts',
    note: "the fields of a record's qti-value elements"
  },
  {
    node: 'qti-value@base-type',
    reader: 'packages/qti-base/src/lib/record.ts',
    note: "the fields of a record's qti-value elements"
  }
];
