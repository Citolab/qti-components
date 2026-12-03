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

### The test starts by itself: `state` may be a promise, `start-at`, `navigate` defaults to `item` (roadmap 5 phase 2)

Status: recommended
Members: `start-at` (new), `navigateTo`
Do: the examples already restore with `state` before load and set `navigate`, so they start as
before. The `#/<id>` deep link that navigates on the first `qc-test-navigated`
(`examples/adaptief-item/index.html:74-80` and the same in the other examples) opens the saved item
first and then jumps; set `start-at` from the hash before the test loads instead:
`if (location.hash) test.startAt = location.hash.slice(2)`. In a linear part `start-at` is ignored
with a warning, as the jump was refused before.
Evidence: read from qti-components source and the example pages, not run
