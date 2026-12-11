---
'@qti-components/extended': minor
---

New plugin `<test-feature-support-check>`: placed above the test, it checks once whether the browser supports what a test needs, and shows nothing when it does. When a required feature is missing it shows a red banner (`status="unsupported"`: the test does not run reliably), when only something optional is missing an orange one (`status="limited"`). The banner names the missing features and the browser with its version; the `unsupported` and `limited` slots take the host's own message, and `missing` lists the features for a host that logs them. It checks capabilities, never the browser's name: in Chrome terms 125 runs every test and 128 everything as intended. See the "Browser support" page.
