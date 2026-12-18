# Roadmap G: guardrails, the rulebook and its checks

**In short:** this roadmap is the rulebook and its checks: one instruction file, rule checks,
fixtures against the XSD, the CI gates (the accessibility gate among them) and the design-system
contract as specs.

A sub-roadmap (see [ROADMAP.md](ROADMAP.md)), moved out of ROADMAP.md on 2026-12-14 without changes.
G1 and the part of G5 phase 17 needs are in 10.0; G2–G4 and the rest of G5 are 10.x. The rules in
[ROADMAP.md](ROADMAP.md) → "In every phase" apply.

## Status

| #   | Step                                          | Release                 | Needs | Status                          |
| --- | --------------------------------------------- | ----------------------- | ----- | ------------------------------- |
| G1  | One rulebook and the Claude setup             | 10.0                    | none  | done (PR #352)                  |
| G2  | Rule references and the story policy as specs | 10.x                    | G1    | todo                            |
| G3  | Every fixture against the QTI 3 XSD           | 10.x                    | G1    | todo                            |
| G4  | CI gates, the accessibility gate among them   | 10.x                    | G1    | todo                            |
| G5  | The design-system contract as specs           | part in 10.0, rest 10.x | G1    | the part phase 17 needs is done |

```mermaid
flowchart LR
  G1["G1 rulebook"]:::done --> G2["G2 rule checks"]
  G1 --> G3["G3 fixtures vs XSD"]
  G1 --> G4["G4 CI gates, axe"]
  G1 --> G5["G5 contract specs"]
  G4 --> S2["roadmap 6: S2"]
  classDef done fill:#d4edda,stroke:#2e7d32,color:#1b4d20
```

Plan: this file. Decided with the user on 2026-10-28, topic by topic; the decisions are the rules
in `CLAUDE.md` and `.claude/rules/`. Each step is its own PR into `next`.

- [x] **G1** One rulebook and the Claude setup (PR #352): `CLAUDE.md` is the one instruction file (`AGENTS.md`,
      `SKILLS.md` and `.github/skills/` folded in), path-scoped rules, permissions and git hooks for
      Claude, skills, two read-only reviewer agents, `.mcp.json` with the QTI servers.
- [ ] **G2** `guidance-references.spec.ts` (every path and script a rule names exists) and
      `story-policy.spec.ts` (suffix taxonomy, one docs story per component, `query-exception:`,
      reasons on `todo`/`xfail`/`a11y-todo`, the `storySort` table of contents), each with a
      shrink-only list of today's violations.
- [ ] **G3** Every fixture validates against the QTI 3 XSD (pinned to the suite's version); first
      measure which Invalid Examples the XSD rejects, the rest are rejected by the runtime and their
      stories assert it.
- [ ] **G4** CI gates: `tsc` over stories, specs and tools; the accessibility gate below; changeset
      presence (`astro check` and the site build, with a link check, are in CI since 5·25 D1);
      Chromatic removed; and, once confirmed, `prettier --check`, stylelint over `*.styles.ts`,
      ESLint on `tools/**/*.mjs`, code under `docs/` out of the skip filter; `syncpack`
      (`pnpm run deps:lint`) for consistent dependency versions (issue #250).
- [ ] **G5** The design-system contract as specs, generic over the CEM: every `part=` has `@csspart`
      and every `:state()` has `@cssstate`; interactions work with no theme; states never reflow;
      the `--qc-*` inputs the theme reads equal the tier-1 list and the Theming page; JSDoc on every
      host-api member; the CONTRACT §6 VRT guard restored.

Done when: CI fails on a broken rule reference, a story outside the taxonomy, an invalid fixture, an
axe violation without `a11y-todo`, a type error in a story or spec, and an undocumented part or state.

## The accessibility gate

Decided 2026-10-28, before the phases; built in the guardrails work (G4). Not built yet.

Every story is checked by axe (`@storybook/addon-a11y`), and a violation fails the story, locally
and in CI: `a11y: { test: 'error' }` in `.storybook/preview.ts`, which today has `'todo'` locally
and `'off'` in CI, so axe fails nothing.

A story opts out only with the `a11y-todo` tag and a reason that names an issue or a phase:

```ts
export const Default: Story = {
  // a11y-todo: #412 hotspot areas have no accessible name
  tags: ['a11y-todo']
};
```

- The tag is `a11y-todo`, never `todo`: `todo` means "placeholder", and vitest skips those stories
  entirely.
- One story at a time: never on a file's `meta`, and never by switching off a single axe rule.
- The tagged stories are the list of known violations. It is visible in the sidebar as a badge
  (`.storybook/manager.ts`, next to `todo` and `xfail`) and through the tag filter, and it only
  shrinks. The stories that fail when the gate goes on get the tag, with a reason that names this
  work.

How it is enforced:

- `.storybook/preview.ts`:
  - a `beforeEach` turns the tag into `parameters.a11y.test = 'todo'` (the addon reads only the
    parameter, never tags);
  - an `afterEach` fails a tagged story once its axe report is `passed`
    ("axe passes now: remove the a11y-todo tag"), so a fix must remove the tag.
- `story-policy.spec.ts` fails on an `a11y-todo` tag with no `// a11y-todo: #123 …` or `phase N`
  reason above it.
- Review catches a new story that arrives with the tag; nothing else stops it.

To check when building it:

- whether `parameters` changed in the project's `beforeEach` reach the addon's `afterEach`;
- whether the project's `afterEach` runs after the addon's, so the report exists when it looks.

If not, the stale check moves into a vitest setup file, as `.storybook/vitest.vrt.setup.ts` does.
