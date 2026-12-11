# @citolab/qti-components

Lit web components that render and run [1EdTech QTI 3](https://www.1edtech.org/standards/qti/index)
assessment items and tests in the browser: every interaction, response and outcome processing,
navigation, time limits and a candidate's saved state. Framework-free custom elements, so they work
in plain HTML, React, Angular, Vue or anything else that renders HTML.

The test plugins (bookmark, zoom, overview, scoring buttons, …) are a separate package,
[`@qti-components/extended`](https://www.npmjs.com/package/@qti-components/extended).

> Links below point to the `next` branch while 10.0 is in prerelease.

## Install

```sh
npm install @citolab/qti-components
```

```js
import '@citolab/qti-components'; // registers every element
import '@citolab/qti-components/item.css'; // the theme, once, globally
```

Or without a build step: `import 'https://unpkg.com/@citolab/qti-components/cdn';`

Use `@citolab/qti-components/corrections` instead of the root to get the same elements with answer
keys and corrections (`showCorrectResponse`, `showCandidateCorrection`). Import one of the two,
never both.

## A test in five lines

```html
<qti-test src="/packages/maths/assessment.xml" navigate="item">
  <test-navigation>
    <test-container></test-container>
    <nav><test-prev></test-prev><test-next></test-next></nav>
  </test-navigation>
</qti-test>
```

```js
const test = document.querySelector('qti-test');
test.state = await load(); // resume, before or after the test loads
test.addEventListener('qc-test-state-changed', e => save(e.detail));
```

Behaviour comes from the QTI package (`navigation-mode`, `submission-mode`, `max-attempts`,
feedback, rubric blocks, outcome processing), not from options on the elements.

## The public API: what you may use

You talk to one element: `<qti-test>` for a test, `<qti-item>` for one item on its own. You set
its properties, call its methods and listen to its events. Everything else is something you place
(`test-navigation`, `test-container`, our controls and plugins), something you style (the design
tokens) or something you extend (base classes, transforms).

**[`plans/host-api.md`](https://github.com/Citolab/qti-components/blob/next/plans/host-api.md) is
the contract.** A member on that page keeps working within a major and changes only with a migration
note. Anything not on it is internal and may change in any release, even when it works today.

- **Events:** listen to the `qc-*` events only (`qc-test-state-changed`, `qc-test-navigated`,
  `qc-item-rendered`, `qc-item-response-changed`, …). The older `cito-*` and `qti-*` names are
  still sent for one major and log a deprecation warning; a warning in the console means "rename
  this".
- **Styling:** the design tokens only: the `--qc-*` inputs, the `--button-*` slots on the controls,
  and the component tokens an element documents. They are listed in
  [`packages/qti-theme/CONTRACT.md` §8](https://github.com/Citolab/qti-components/blob/next/packages/qti-theme/CONTRACT.md#8-token-tiers)
  and shipped as `@citolab/qti-components/tokens.json` (W3C Design Tokens). `::part()`, `:state()`,
  `--qti-*` variables and selectors into our shadow roots are internal. If a look cannot be had
  with the tokens, ask for a token.
- **React:** `@citolab/qti-components/react` has the JSX types (`IntrinsicElements`); add
  `@qti-components/extended/react` for the plugins. React 19 sets props on custom elements as
  properties, so objects such as `itemData` can be passed as props.

## Upgrading an existing player

Before writing code of your own, check whether the library already does it. Most hand-written player
code (saving and resuming, bookmarks, zoom, a question overview, scoring buttons, an answer key,
time limits) has a built-in element, plugin or property now.

- **[`plans/host-migration/`](https://github.com/Citolab/qti-components/tree/next/plans/host-migration)**
  lists, per existing host (CitoTestUit, Examenkompas, Kennisnet, the qti-player cookbook), what it
  used and what it must change, with the reason. Read the file closest to your player: most entries
  apply to any host.
- **[Citolab/qti-player](https://github.com/Citolab/qti-player)** is a cookbook of complete players
  (exam, formative, adaptive, Examenkompas, Wikiwijs), each one self-contained HTML page on the
  public API alone.
- The [changelog](https://github.com/Citolab/qti-components/blob/next/packages/qti-components/CHANGELOG.md)
  says per release what changed; breaking changes point to their migration entries.

## For coding agents

When you add or upgrade this library in a project:

1. Use only what `plans/host-api.md` lists. Do not query into shadow roots, use members it does not
   list or import from `dist/` or `/internal` paths.
2. Replace the project's own code with our elements and `@qti-components/extended` plugins where one
   exists; do not wrap or re-implement them.
3. Listen to `qc-*` events; replace every `cito-*` / `qti-*` listener.
4. Style with `--qc-*` tokens and `--button-*` slots; remove `::part()` and `--qti-*` overrides.
5. Persist `qc-test-state-changed`'s `detail` and assign it back to `state` to resume.
6. Run the app and clear every deprecation warning in the console.
7. Missing a hook, event or token? Open an issue rather than working around it.

## Packages inside

This package bundles and re-exports the core packages (`/qti-base`, `/qti-elements`,
`/qti-interactions`, `/qti-item`, `/qti-test`, `/qti-processing`, `/qti-loader`,
`/qti-transformers`, `/corrections`). With this package installed, import from these subpaths
rather than also installing `@qti-components/*` packages, so one copy of Lit and its contexts is
loaded. `<package>/internal` entry points carry no compatibility promise.

## License

GPL-3.0-only. Source, issues and docs: [github.com/Citolab/qti-components](https://github.com/Citolab/qti-components).
