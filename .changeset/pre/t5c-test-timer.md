---
'@qti-components/extended': minor
---

New plugin `<test-timer>` (roadmap 1, T5c): shows the candidate the time left of a `qti-time-limits` `max-time`, as `m:ss` or `h:mm:ss`, read from `computedContext` so it never counts on its own. `scope` picks the test (default), `test-part`, the innermost `section` with a limit, or the `item`; it is hidden where that level has no `max-time`. `warn-at` sets the `warning` state from that many seconds left; `expired` is set when the time is over. The time is a `role="timer"` labelled by the element's content; parts `label` and `time`. With it the conformance criterion T2-L2-D1 passes. Documented on the site's qti-test → Time limits page.
