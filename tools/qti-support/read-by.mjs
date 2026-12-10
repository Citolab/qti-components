/**
 * QTI elements and attributes we support without an element of our own: a parent or a processing
 * step reads them. The support matrix shows each as "supported", read by `reader`.
 *
 * `node` is `qti-x` (an element) or `qti-x@attr` (an attribute). `reader` is the repo file that
 * reads it. The drift spec fails when the reader does not contain the node's name literally, so an
 * entry cannot outlive the code that reads it. Add an entry only after reading the code, not a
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
  }
];
