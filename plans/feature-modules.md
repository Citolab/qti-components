# Feature modules: load only the QTI a test or item uses

Status: **to investigate** (proposed 2026-12-03, not decided). Slot: `ROADMAP.md` → "Not yet in a
sub-roadmap"; a decision is due with roadmap 1 T8 (it fixes the processing order that features
would hook into), building it after 10.0.

## The idea

Each optional QTI feature (`qti-time-limits`, `qti-selection`, branch rules and pre-conditions,
adaptive selection, PCI, the processing operators…) becomes a **feature module**: pure logic in
`@qti-components/delivery` (or `qti-processing`) with its own JSON vectors, registered with the
delivery core only when the test or item uses its tag. A test without `qti-time-limits` never loads
the time-limit code.

- **Browser:** the feature's element (`qti-time-limits`) imports its module when it registers, or
  the loader imports it when it sees the tag.
- **Server:** it parses the same XML, sees the same tags and registers the same modules. Same code,
  same answers, as `delivery` promises today.

## The rule that keeps it sound

**The XML decides which features load, not the custom element.**

- The server has no custom elements; logic that lives in an element cannot run there.
- `delivery` builds its model from the XML before any element upgrades (roadmap 1 T1). A feature
  that arrives with the element's upgrade comes too late: a stored state's `timing` is already read.
- So `buildTestModel` (or the loader) scans the document for feature tags and resolves their
  modules before the test starts. An element may still trigger the import in the browser, as a
  shortcut, but never holds the logic.

## Sketch

```ts
// delivery core: knows the hook, not the features
interface DeliveryFeature<M = unknown, A = unknown> {
  name: string;                       // 'timeLimits'
  tags: readonly string[];            // ['qti-time-limits']
  readModel(el: XmlElement): M;       // what buildTestModel reads for it
  follow?(state: DeliveryState, model: TestModel, now: number): DeliveryState; // at every update
  rules?(model: TestModel, state: DeliveryState, now: number): A;              // derived answers
  phase?: 'beforeResponseProcessing' | 'afterOutcomeProcessing' | …;            // where it hooks in
}
```

T5a already has this shape without the hook: `timeLimitsOf`, `followTiming`, `timeLimitRules`.

## What it would change

| Gain                                             | Cost                                                                                                                                          |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Smaller bundles for tests without the feature    | `DeliveryState` gets optional parts per feature (`timing?`); `parseDeliveryState` keeps an unknown part unread (like `plugins`) or refuses it |
| One module per QTI feature, with its own vectors | The order between features is a contract: the core defines phases (T8's processing order)                                                     |
| Server and browser share the modules             | Loading is async: a "features ready" moment before the test starts                                                                            |
| Fits roadmap 3 (processing operators per item)   | Gains are small for small features (time limits: a few KB); real for CAT, PCI, corrections, operators                                         |

## Questions to answer

1. Measure first: bundle size per feature today, with tree-shaking. Is a dynamic `import()` worth
   it, or are separate entry points (`@qti-components/delivery/time-limits`) enough?
2. Which phases does the core expose? Fixed with T8 (implementation guide §4.5.3).
3. A stored state with a part whose feature is not loaded: keep unread, or refuse?
4. Who resolves features on the server (roadmap 2): the host, or `delivery` from the XML alone?
5. Relation to `qti-extended` plugins: same registration, or kept apart (plugins are ours, features
   are QTI)?

## The 10.0 API is not touched

This must only extend what 10.0 defines in [host-api.md](host-api.md), never change it:

- **Hosts see no difference.** `qti-test`, `qti-item`, their properties, events, `computedContext`
  and `QtiTestState` keep their 10.0 shape. A feature loaded on demand fills the same fields a
  static import fills; a field for a feature the test does not use is absent, as it is today.
- **`@qti-components/delivery` is experimental (0.x)**, outside host-api.md's promises
  (→ Experimental packages). The feature hook lands there first; nothing in the public surface
  depends on it.
- **No new required import for a host.** Feature resolution is automatic from the XML; a host that
  imports the umbrella package keeps working. Opting in to smaller bundles (a lighter entry point)
  is additive, a minor.
- If the investigation finds that something public must change, it goes to roadmap 5's API or to
  11, not into 10.x.
