---
'@qti-components/extended': minor
---

New plugin `<test-time-up>` (roadmap 1, T5b): when the test's `max-time` has run out without `allow-late-submission`, it covers the test with a modal that Escape does not close, and with `submit` it submits the test once (`qc-test-submit`). It reads `computedContext.time.timeUp`, so a page that restores a state whose time was up is blocked again. It reflects `time-up`, fires `time-up` when it shows, and has the parts `dialog` and `notice`. Documented on the site's qti-test → Time limits page.
