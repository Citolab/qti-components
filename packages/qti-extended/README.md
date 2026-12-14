# @qti-components/extended

Test plugins for [`@citolab/qti-components`](https://www.npmjs.com/package/@citolab/qti-components):
ready-made elements for a candidate's or scorer's toolbar that most players otherwise write
themselves. You place them inside `<test-navigation>`; each one reads the test's state and acts on
it through a public request. No code of your own.

> Links below point to the `next` branch while 10.0 is in prerelease.

## Install

The umbrella bundles these plugins as `@citolab/qti-components/extended`; install the umbrella and
import them there:

```sh
npm install @citolab/qti-components
```

```js
import '@citolab/qti-components'; // or '@citolab/qti-components/corrections'
import '@citolab/qti-components/item.css';
import '@citolab/qti-components/extended'; // registers the plugins, nothing else
```

The plugins never register the test, items or interactions themselves, so the imports load in any
order. Installing this package on its own next to the umbrella loads a second copy of the test's
context: import through the umbrella.

## Replace your own code with a plugin

| If your player has its own …                              | Use                                                                         |
| --------------------------------------------------------- | --------------------------------------------------------------------------- |
| question overview, progress dots, "answered" list, report | `<test-stamp>` with a `<template>` (reads `activeTestpart.items`, scores …) |
| links to a question or section                            | `<test-item-link item-id>`, `<test-section-link section-id>`                |
| bookmarks / "mark for review"                             | `<test-bookmark>` (kept in `state`, `session.plugins.bookmarks`)            |
| candidate / scorer view switch                            | `<test-view-toggle>`                                                        |
| zoom buttons                                              | `<test-zoom-in>`, `<test-zoom-out>`, `<test-zoom-reset>`                    |
| special-character picker                                  | `<test-character-sheet characters="…">`                                     |
| scorer's score buttons and verdict text                   | `<test-scoring-buttons>`, `<test-scoring-feedback>`                         |
| locking the test when the candidate leaves the page       | `<test-lock>` (`unlock()` for a proctor's action)                           |
| a countdown and a "time is up" screen                     | `<test-timer>`, `<test-time-up>`                                            |
| a browser check before the test starts                    | `<test-feature-support-check>`                                              |

```html
<qti-test src="/packages/exam/assessment.xml">
  <test-navigation>
    <header>
      <test-bookmark></test-bookmark>
      <test-zoom-out></test-zoom-out><test-zoom-in></test-zoom-in>
      <test-stamp>
        <template>
          <template type="repeat" repeat="{{ activeTestpart.items }}">
            <test-item-link item-id="{{ item.instance }}">{{ item.index }}</test-item-link>
          </template>
        </template>
      </test-stamp>
    </header>
    <test-container></test-container>
    <nav><test-prev></test-prev><test-next></test-next></nav>
  </test-navigation>
</qti-test>
```

The core package keeps the basic controls: `<test-next>`, `<test-prev>`, `<test-end-attempt>`,
`<test-submit>`, `<test-container>`, `<test-navigation>`.

## What is public

The tags, the attributes and the component tokens listed in
[`plans/host-api.md` → Test plugins and `<test-stamp>`](https://github.com/Citolab/qti-components/blob/next/plans/host-api.md#test-plugins)
are the contract. The package also holds elements that page does not list yet (text-to-speech,
print helpers): they work, but may change in any release.

- **Styling:** the plugins paint themselves from the theme's `--qc-*` inputs and the `--button-*`
  slots
  ([CONTRACT §8](https://github.com/Citolab/qti-components/blob/next/packages/qti-theme/CONTRACT.md#8-token-tiers)),
  so they match the rest of the test and render on a page without a theme. `::part()` and
  `:state()` are internal.
- **Plugins are ours.** Hosts place them; writing your own plugin against the internal plugin API
  is not supported. Missing one? Open an issue.
- **React:** `@qti-components/extended/react` has the JSX types; extend `IntrinsicElements` with it
  next to `@citolab/qti-components/react`.

## Upgrading

[`plans/host-migration/`](https://github.com/Citolab/qti-components/tree/next/plans/host-migration)
says per existing host which of its own features these plugins replace (bookmarks, zoom, the
character picker, the question overview). The
[qti-player cookbook](https://github.com/Citolab/qti-player) uses every plugin in complete,
self-contained example pages.

## License

GPL-3.0-only. Source, issues and docs: [github.com/Citolab/qti-components](https://github.com/Citolab/qti-components).
