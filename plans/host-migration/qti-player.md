# qti-player

Baseline: the examples in `/Users/patrickklein/Projects/Edtech/QTI/qti-player/examples`, on
`@next` / pkg.pr.new builds of `@citolab/qti-components`. Plain HTML pages, one per example.

### `src` on `qti-test`; `test-url` on `test-container` deprecated (roadmap 5 phase 2)

Status: recommended (deprecated alias until 11)
Members: `test-container` `test-url`
Do: in each example, move `test-url="…"` from `<test-container>` to `<qti-test src="…">`
(`examples/adaptief-item/index.html:92, 101`, `examples/rekenen/index.html:92` and the others with
the same markup). `test-url` keeps loading the test until 11, with one console warning per
container. When both are set, `src` wins.
Evidence: read from qti-components source and the example pages, not run

### Time limits are measured and end what they limit (roadmap 1, T5b)

Status: behaviour change; nothing required
Members: `state`, `qc-test-state-changed`, `clock`, `computedContext`, `qc-test-time-up`,
`timing-save-interval`, `pause-when-hidden`, `<test-time-up>`
Do: nothing. A test with `qti-time-limits` now saves the time spent in `state.session.timing` and,
while a limit is in force, sends `qc-test-state-changed` every 10 seconds and when the page is
hidden. When a `max-time` runs out the item on screen is scored as it stood, the items under the
limit close, and `qc-test-time-up` is sent; the test is not submitted. An example that wants the
player blocked places `<test-time-up submit>` inside `<test-navigation>`.
Evidence: no `qti-time-limits` in the example pages (grep), not run
