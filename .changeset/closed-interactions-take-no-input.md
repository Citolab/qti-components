---
'@qti-components/slider-interaction': patch
'@qti-components/custom-interaction': patch
'@qti-components/portable-custom-interaction': patch
'@citolab/qti-components': patch
---

A closed interaction takes no input. A slider, a custom interaction or a portable custom interaction that is `disabled`, also when the item arrives closed with a restored response, keeps its response: the slider ignores mouse and touch, the custom and portable custom interactions set `inert` on their iframe, and a portable custom interaction does not publish an answer its iframe reports while disabled. A drag still running when the item closes changes nothing. The candidate's answer stays visible and unchanged, and input works again when `disabled` is lifted. No host change is needed.

Known limitation: the iframe of a custom or portable custom interaction is `inert` while closed, which also hides its content, the candidate's answer included, from assistive technology. The slider has no keyboard input. See `plans/show-solution.md` step 1 and `plans/qti-decisions.md` Q-77.
