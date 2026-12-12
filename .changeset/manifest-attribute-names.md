---
'@qti-components/test': patch
'@citolab/qti-components': patch
---

The custom-elements manifest, and the JSX types written from it, now list the attribute of a Lit property without an explicit name as the browser sees it: lowercased. `test-show-correct-response`, `item-show-correct-response` and `item-show-candidate-correction` listed `showCorrectText`, `hideCorrectText`, `noCorrectResponseText` (and the candidate-correction texts) as attributes, which HTML can never set; the JSX types now offer `showcorrecttext` and friends as attributes next to the camelCase properties, which stay. `requestTimeout` on `qti-test` reflects to `request-timeout`, the name `plans/host-api.md` and the Delivery options page give it (it was `requesttimeout`; nothing reads the option yet, so no host is affected). Found by running `wctools validate` on the qti-player cookbook.
