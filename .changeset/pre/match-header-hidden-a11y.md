---
'@qti-components/match-interaction': patch
---

`qti-header-hidden` on a tabular match interaction no longer takes the column headers out of the accessibility tree. The top row is still not painted, but its headers are visually hidden rather than `display: none`, so screen readers still identify each column (vocabulary §1.2.8.2).
