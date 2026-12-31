---
"@strata-design-system/components": patch
---

Fix badge-group vertical rhythm. `strata-badge` hosts are now `inline-flex`, so the host box shrink-wraps the chip exactly — an `inline-block` host wrapped the `inline-flex` chip in a line box whose strut inherited the surrounding line-height, adding phantom space inside every badge. Added `.strata-badge-group` to the shared `StrataFoundation.css` (shipped in `styles.css`/`strata.css`): flex-wrap with a single `gap: var(--strata-space-2)` token for both axes, `align-items`/`align-content` controlled, list reset — the contract light-DOM badge groups (catalog fixtures, SSR/Razor hosts) must use so wrapped rows keep a constant row-gap equal to the column-gap. `strata-filter-bar` chips and `strata-entry` tags mirror the same contract inside their shadow styles.
