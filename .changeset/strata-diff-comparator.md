---
"@strata-design-system/components": minor
"@strata-design-system/core": patch
---

`strata-diff` now runs a real Myers/LCS comparator (`utils/diff.ts`) instead of rendering two static panes: `old`/`new` produce unified hunks with configurable `context`, per-line or per-word `granularity`, insertions/deletions/modifications, a change summary (`diff.summary` i18n keys, en+es), large-input guard (`DIFF_MAX_LINES`) and empty/identical/unicode handling. `mode="side-by-side"` pairs rows; `granularity="none"` keeps the historical two-pane rendering.
