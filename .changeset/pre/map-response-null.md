---
'@qti-components/processing': patch
'@citolab/qti-components': patch
---

`qti-map-response` gives 0 for a question without an answer. It threw for a string, pair or directed pair response when the item maps it without a `qti-is-null` check, which stopped the scoring: in a part with simultaneous submission as soon as the question was opened, in an individual part when the candidate ended the attempt. For other base types an unanswered question got the mapping's default value, and an empty container its lower bound; both are 0 now, as in QTI's `map_response` template. `qti-map-response-point` gives 0 instead of NULL. An answer without a map entry still gets the default value and the bounds.
