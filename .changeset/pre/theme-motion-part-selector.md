---
'@qti-components/theme': minor
'@citolab/qti-components': minor
---

Look: the control of a choice or hottext (the radio or checkbox) presses with it again while the pointer is down. Its rule carried an invalid selector, `::part(cell):active ::part(control)`, so browsers dropped the whole rule; that selector is gone, and a spec now asks the browser about every selector in `item.css` and `native.css`. Without the fix, the theme also failed to build under a Lightning CSS minifier (Vite 8, Astro 7).
