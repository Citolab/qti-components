# Closed items, review and the solution state, as QTI defines them

**Before 10.0** (moved back from 10.x on 2026-12-22, with the user: Kennisnet is upgrading its player
now). Status: agreed 2026-12-22; nothing of it is built. The decision it builds on is
[qti-decisions.md](qti-decisions.md) Q-56; step 4 rewrites that entry. When it is built, its
decisions stay in the logs and this file is deleted.

**Aim.** The library does what QTI writes, no more. What Kennisnet wants beyond that (the answer key
next to the candidate's answer, marks, when each shows) stays in the `index.html` of qti-player's
Wikiwijs pages, on host API that exists.

## What QTI says

- **Closed** (info model §2.2.1, §2.3): the candidate can no longer change the responses; when the body is
  shown, its interactions are disabled.
- **Review** (§7.19 `allow-review`, default true): the candidate may look at the item with their own
  responses after the last attempt. False: they can not.
- **Solution** (§7.19 `show-solution`, default false): "controls whether or not the system may provide the
  candidate with a way of entering the solution state". §2.2.1: "the candidate's responses are
  temporarily replaced by the correct values supplied in the corresponding response declarations (or
  NULL if none was declared)". §2.3: the correct values "must be visible and the associated
  interactions disabled".

QTI does not say how the candidate enters the state (a button, a page), how it looks, or that right and
wrong are marked. Supporting the state is optional.

## How it is developed

Side by side with qti-player, on the test package `public/sessie`, in `examples/minimal`: no theme
and no page logic, so what it shows is our default behaviour. Nine questions, two tests:

| Test            | Part                                        | Session control                                                |
| --------------- | ------------------------------------------- | -------------------------------------------------------------- |
| `formative.xml` | nonlinear, individual, `max-attempts="0"`   | `allow-review`, `show-feedback` and `show-solution` all `true` |
| `summative.xml` | nonlinear, simultaneous, `max-attempts="1"` | the same                                                       |

| Question     | What it is there for                                                   |
| ------------ | ---------------------------------------------------------------------- |
| `keuze`      | modal feedback next to a solution                                      |
| `dropdown`   | two questions inside one sentence, each with its own key               |
| `tekst`      | a text field; the mapping accepts more answers than the one in the key |
| `matrix`     | a table, several answers                                               |
| `gatentekst` | drag and drop with a bank of words                                     |
| `volgorde`   | an order                                                               |
| `punt`       | **no correct response**, only an area mapping                          |
| `open`       | **no correct response**, scored by a person                            |
| `teller`     | a PCI with a correct response; it implements the `solution` status     |

## What happens today

Run on 2026-12-22 in Chromium, on `next` plus the inline modal feedback, with the corrections package:

| After Inleveren (`submit()`)    | `summative`                                | `formative`                         |
| ------------------------------- | ------------------------------------------ | ----------------------------------- |
| Item sessions                   | closed, items disabled                     | **still open**, answers can change  |
| `showSolution(true)`            | accepted                                   | **refused**: "keuze is interacting" |
| On screen in the solution state | **nothing changes**, in all nine questions | not reached                         |

Also seen:

- In `formative`, `show-solution="true"` alone makes the corrections package mark right and wrong
  after every Nakijken. QTI ties no marks to `show-solution`.
- **A closed PCI still takes input**: with `disabled` true after `submit()`, a click changed the response from
  1 to 2. ROADMAP "Also in 10.x" had this from reading the code, with the slider and the custom interaction.
- `qti-map-response` threw on an empty answer. Fixed the same day (#623, Q-73).

## Steps

Each starts with a story or spec that fails; one PR per step into `next`. Steps 1 and 2 do not need each
other; 3 needs 2 only for the formative test; 4 needs 3.

### 1. A closed interaction takes no input

- [ ] The PCI, the slider and the custom interaction refuse input while `disabled`, also when the item
      arrives closed (a restored state). This is the first step of 10.x in ROADMAP.md, pulled forward:
      closing more items (step 2) would otherwise expose it more often.

### 2. `submit()` closes the item sessions of an individual part

- [ ] `submit()` ends every item session of an individual part (`endItemSession` → `closed`), also of
      items never opened. `test-navigation` then disables them, as it does after a simultaneous
      hand-in. It happens too when the test has no outcome processing, where `submit()` returns false.
- [ ] It ends no attempt: an answer changed since the last Nakijken stays unscored and is not
      counted. QTI asks the system to make unsubmitted responses clear to the candidate; signalling them
      stays in T7.
- [ ] The part is listed in `session.submittedParts`, so a restored state is closed again, and
      `activeTestpart.submitted` is true. Today both are for simultaneous parts only: check every
      reader (`derive-computed-context.ts`, `live-values.ts`, `delivery-state-conversion.ts`,
      `test-navigation.ts`). `submit()` sends `qc-test-part-submitted` for it, with the items that
      had an attempt.
- [ ] Review needs no new call: a closed item with `allow-review` true shows the
      candidate's own responses, disabled. That is QTI's review state in everything but the name.

Not here, still [T7](roadmap-qti-navigation.md): leaving a part ends it, no way back into an
earlier part, feedback per part, and `allow-review="false"` (Q-38, still reported only).

### 3. The corrections package shows the solution

The core decides who may enter the state and keeps it (`showSolution`, #508). The corrections
package shows it. A host on the core package alone keeps the state without anything on screen;
the docs and the JSDoc of `showSolution` say so.

- [ ] In the solution state each interaction is **replaced** by a copy that holds the declared correct
      response and takes no input. The original stays in the page, hidden, with the candidate's
      response untouched, and comes back on leaving. The code to build on is
      `toggleFullCorrectResponse` (`correct-response.mixin.ts`).
- [ ] What must differ from that code, which shows Kennisnet's look:

      | Case                                   | `full` today                     | Solution state                                     |
      | -------------------------------------- | -------------------------------- | -------------------------------------------------- |
      | The original                           | stays visible                    | hidden                                             |
      | No correct response declared           | no copy                          | an empty copy (NULL)                               |
      | The answer is right                    | no copy                          | a copy all the same                                |
      | A PCI                                  | a green box, "Correct Response:" | the PCI in status `solution`, without the box      |
      | Marks and answer key asked by the host | shown                            | hidden with the original; back on leaving          |

- [ ] The state belongs to the item session: it holds when the candidate goes to another question and back.
- [ ] A screen reader can read the copy. Today's copy is `inert`, which hides it from assistive
      technology, while QTI says the values must be visible. Try `readonly` first; it must not dim.
- [ ] One story per interaction with `showSolution(true)`, in the corrections package. One that
      can not show its key is a `Q-` entry and a "partial" row in the support matrix.
- [ ] `<test-show-solution>`, in the corrections package next to `<test-show-correct-response>`:
      enabled when the item may enter the state (`rules.mayBeginSolution`), pressed while it is in it.

### 4. Nothing shows by itself on `show-solution`

- [ ] `TestNavigationCorrection.afterAttemptEnded` goes: no marks and no key because of
      `show-solution`. Marks come only from `showCandidateCorrection(true)`, the key next to the
      answer only from `showCorrectResponse(true)`. **Breaking**, so it has to be in 10.0.
- [ ] The conformance story "With show-solution, the correct response shows once my attempts are used"
      and `test-navigation-correction.show-solution.spec.ts` are rewritten for the state entered on
      request.
- [ ] Decisions: Q-56 (shown by the corrections package, as a copy in place; no overlay option), Q-60
      (`submit()` closes individual parts), and "The solution state" in `host-api-decisions.md`.
      `host-api.md`: `showSolution`, `submit()`, `qc-test-part-submitted`, `activeTestpart.submitted`,
      `<test-show-solution>`, and `solution-display` out.
- [ ] Host-migration entries for CitoTestUit, Examenkompas, Kennisnet and Peilinglezen, which today
      say the correct response shows once the attempts are used; and for every host that calls
      `submit()` on an individual part and lets the candidate go on.

### 5. qti-player

- [ ] `minimal` gets `<test-show-solution>`, with a browser test that walks both tests through all nine
      questions: hand in, see the solution, go back to the own answer.
- [ ] The Wikiwijs pages drop their `disabled` workaround; `submit()` locks the questions. Their look
      stays theirs, in `index.html`: `showCorrectResponse(true)` with `correctResponseMode: 'full'`,
      and `showCandidateCorrection(true)`. The recorded comparison with the official player
      (`pnpm test:e2e`) must not change.

Done when both tests of `sessie` do in `minimal` what "What QTI says" describes, and the Wikiwijs
pages need no workaround for closing or locking a question.

## Dropped

- **`solution-display="overlay"`**: planned for Kennisnet's look, but `showCorrectResponse(true)` with
  `correctResponseMode: 'full'` already gives it. It would be a non-QTI option on a QTI state.
- **Each interaction shows the solution in place**, without a copy: it touches every interaction
  and its form value; the copy exists, and works for all of them at once.
- **`<qti-item>.showSolution`**: decided against on 2026-12-18 (Q-70); a standalone item has no
  session control.

## Decided

2026-12-22, with the user:

1. **`submit()` closes every individual part**, as QTI's end of a test. A host that uses `submit()` for
   an intermediate score and lets the candidate go on must stop doing that (a host-migration entry).
2. **The solution state does not survive a restore.** The item comes back closed, showing the
   candidate's answer, and the candidate asks for the solution again. Keeping the state needs a change
   to the stored format; that comes with roadmap 1 T8d2. It becomes a `Q-` entry in step 4.
3. **`allow-review="false"` stays out of 10.0** (Q-38, T7). No day-one host is known to use it, and QTI
   does not say what the candidate sees instead. qti-player's `classroomready` package does set it; it
   has no effect until this is built.
