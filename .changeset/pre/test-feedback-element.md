---
'@qti-components/test': minor
'@citolab/qti-components': minor
---

`<test-feedback>` shows the test's feedback (`qti-test-feedback`) where the host places it. With `access="atEnd"` (the default) it shows the end-of-test feedback that applies once the test is submitted; with `access="during"` the during-the-test feedback after each run of outcome processing. It shows a copy of the feedback's content, styled by the page, and is hidden while nothing applies. Before, a host had to read `getTestFeedback()` and render the feedback itself. Feedback on a test part counts for the whole test until test parts get their boundaries (roadmap 1 T7).
