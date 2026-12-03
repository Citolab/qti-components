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
