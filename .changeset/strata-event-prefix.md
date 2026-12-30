---
"@strata-design-system/components": patch
---

Unify custom event names under the `strata-` prefix. `strata-tabs`, `strata-pagination`, `strata-accordion-item`, `strata-message-bar`, `strata-modal`, `strata-drawer`, `strata-popover` and `strata-badge` now emit canonical `strata-*` events (e.g. `strata-tab-change`, `strata-pagination-change`, `strata-modal-before-close`, `strata-remove`) in addition to the previous unprefixed names, which keep firing as deprecated aliases during the `next` line. `strata-modal-before-close` stays cancelable and `preventDefault()` on either name blocks the close; internal design-system listeners were migrated to the canonical names, and `HTMLElementEventMap` types both spellings.
