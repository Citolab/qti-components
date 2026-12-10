/**
 * Suite IDs that differ from the ID our story carries, because the suite's own README has a typo.
 * The suite's ID stays in `criteria.json` and in the table's "suite" column; the join uses the
 * `to` ID. Each entry states its evidence, so the alias can be checked against the suite at the pin.
 *
 * Approved 2026-12-10 (user, decision 1 of the support-matrix review).
 */
export const ALIASES = [
  {
    from: 'Q22-L1-D2',
    to: 'Q2-L1-D2',
    evidence: 'Basic Q2 multiple-cardinality README: "Q22-L1-D2" under DELIVERY, one of Q22-L1-D2..D7'
  },
  {
    from: 'Q22-L1-D3',
    to: 'Q2-L1-D3',
    evidence: 'Basic Q2 multiple-cardinality README: "Q22-L1-D3" under DELIVERY'
  },
  {
    from: 'Q22-L1-D4',
    to: 'Q2-L1-D4',
    evidence: 'Basic Q2 multiple-cardinality README: "Q22-L1-D4" under DELIVERY'
  },
  {
    from: 'Q22-L1-D5',
    to: 'Q2-L1-D5',
    evidence: 'Basic Q2 multiple-cardinality README: "Q22-L1-D5" under DELIVERY'
  },
  {
    from: 'Q22-L1-D6',
    to: 'Q2-L1-D6',
    evidence: 'Basic Q2 multiple-cardinality README: "Q22-L1-D6" under DELIVERY'
  },
  {
    from: 'Q22-L1-D7',
    to: 'Q2-L1-D7',
    evidence: 'Basic Q2 multiple-cardinality README: "Q22-L1-D7" under DELIVERY'
  },
  {
    from: 'Q2-L1-DI08',
    to: 'Q2-L1-I208',
    evidence: 'Basic Q2 single-cardinality README: "Q2-L1-DI08" (sv-3c) between I207 and I209; IMPORT, not on the page'
  },
  {
    from: 'Q2-L1D215',
    to: 'Q2-L1-D215',
    evidence: 'Basic Q2 single-cardinality README: "Q2-L1D215" under DELIVERY, between Q2-L1-D214 and D216'
  }
];
