# Test plugins (`qti-extended`)

- **Ours, placed by hosts.** The plugins are written by us; a host places them and does not write
  its own (`plans/host-api-decisions.md` → Decided, 2026-12-10). A plugin uses the public API plus the plugin
  API that is internal to us (`@qti-components/test/plugin-api`, `computedContext` as a Lit
  context), and nothing else (`plugin-boundary.spec.ts`). When a plugin needs more, add it to the
  plugin API; never a private import from another package's internals.
- **Each plugin ships**: a main docs story plus an `.api` story (`.claude/rules/stories.md`);
  styling through parts, states and the tier-1 inputs, plus a component token (`@cssprop`) where a
  host needs a knob of this element only (CONTRACT §8); a correct rendering on a bare page with no
  theme, painting itself from the tier-1 inputs like the `test-*` controls; a page on the Astro
  site. Its tag, the attributes `host-api.md` → Test plugins lists and its component tokens are
  host API.
- Bundled by the umbrella as `@citolab/qti-components/extended`, which registers them all; a host
  imports them there. `@qti-components/extended` imports the core packages directly, never the
  umbrella (`plans/host-api-decisions.md` → Decided, 2026-12-12).
