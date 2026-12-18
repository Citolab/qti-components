---
'@qti-components/test': minor
'@citolab/qti-components': minor
---

The data a `<template item-ref>` renders with is host API: `xmlDoc` (the item, placed by the template), `identifier` (the item instance) and `item` with the stamp item's fields, so `{{ item.index }}` prints the question number next to every question, also when a whole section shows at once. Nothing changes in behaviour. Host migration: [qti-player](../plans/host-migration/qti-player.md) → "The question number in `<template item-ref>`".
