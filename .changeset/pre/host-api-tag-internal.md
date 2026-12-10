---
'@qti-components/base': patch
'@qti-components/elements': patch
'@qti-components/loader': patch
'@qti-components/transformers': patch
'@qti-components/test': minor
'@citolab/qti-components': minor
---

Every exported name `plans/host-api.md` does not list is tagged `@internal` (roadmap 5, phase 10); nothing changes at runtime, and the published `.d.ts` keeps them: the tag says a host cannot rely on them.

- `@internal`: the Lit context objects `computedContext`, `configContext`, `qtiContext`, `sessionContext` and `testContext` (a host sets the contexts through the properties of the same name); `getItemByUri`; `dispatchPublic`, `listenPublic`, `PUBLIC_EVENTS`, `pluginState` and `controlStyles` from the plugin API, and the item events' `dispatchPublic` / `listenPublic`.
- `@qti-components/test` now also exports the details of its public events, `NavigationTarget`, `NavigationFailure` and `StateRefusal`, with `PublicEventMap` and `PublicEventName`. Until now only the plugin API did.
- `ModuleResolutionConfig` stays public: CitoTestUit imports it for `configurePci`.
- The mixins QTI-Editor builds on and each interaction's `/styles` entry stay public where they are.

Host-migration entries: `plans/host-migration/qti-player.md` (`test-color-scheme` and the plugin API).
