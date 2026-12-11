---
'@qti-components/processing': patch
'@citolab/qti-components': patch
---

A `qti-printed-variable` in test-level content, such as `qti-test-feedback`, prints the test's outcome. Before, it read only an item's variables, so `<qti-printed-variable identifier="TEST_SCORE"/>` in test feedback printed nothing. Inside an item it still prints the item's variable. Found in #197.
