---
'@citolab/qti-components': major
'@qti-components/extended': major
'@qti-components/test': patch
'@qti-components/corrections': major
---

The test plugins are in the umbrella: `import '@citolab/qti-components/extended'` registers every plugin of `@qti-components/extended` and exports their classes, next to the package root or `/corrections`. `@qti-components/extended` no longer has the umbrella as a peer: it imports the core packages like the others the umbrella bundles, and its `/react` entry is gone (the umbrella's `/react` lists the plugins). Hosts import the plugins through the umbrella and drop the second package; installing `@qti-components/extended` next to the umbrella loads a second copy of the test's context.

The umbrella publishes its custom-elements manifest, the one Storybook reads and the JSX types are written from, as `dist/custom-elements.json` (`package.json` → `customElements`, export `./custom-elements.json`), so a host can check its markup against it from `node_modules` (for example with `wctools validate`). Multi-word attributes are kebab-case, as on our other elements: the labels of `test-show-correct-response` and `item-show-correct-response` are `show-correct-text`, `hide-correct-text` and `no-correct-response-text`, those of `item-show-candidate-correction` `show-candidate-correction-text`, `hide-candidate-correction-text` and `no-correct-response-text` (**breaking**: they were Lit's run-together defaults, `showcorrecttext` and so on, with no alias), and `requestTimeout` on `qti-test` reflects to `request-timeout`, the name `plans/host-api.md` gives it. The manifest and the JSX types now list attribute names markup can set; they listed the camelCase property names.

Host migration: [qti-player](../plans/host-migration/qti-player.md) (also "The corrections buttons' label attributes are kebab-case"), [CitoTestUit](../plans/host-migration/citotestuit.md), [Examenkompas](../plans/host-migration/examenkompas.md), [Kennisnet](../plans/host-migration/kennisnet.md), [PeilingLezen](../plans/host-migration/peilinglezen.md) ("The test plugins are in the umbrella"). Decision: `plans/host-api.md` → "The umbrella bundles the test plugins as `/extended`; one custom-elements manifest".
