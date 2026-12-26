---
"@strata-design-system/components": patch
---

refactor(copy-field): reuse the official strata-button component. The Copy action now uses `<strata-button>` instead of an inline `<button>` with duplicated styles, so all Button behavior (disabled, loading, hover, active, focus-visible, variants, sizes, keyboard navigation) is inherited from the Design System's single source of truth.

The CopyField's `disabled` property and the absence of a value are mapped to strata-button's `disabled` property. The button uses `size="medium"` (40px) so it matches the value field's control height exactly, and `variant="elevated"` `color="primary"` for its visual treatment.

No public API changes; the `label`, `value`, `copy-label`, `copied-label`, and `disabled` properties and the `strata-copy`/`strata-copy-error` events remain unchanged.
