---
"@strata-design-system/components": patch
---

Unified semantic status language via a single internal `StatusIndicator` primitive (`statusIndicatorStyles` in `utils/`): four `data-status` geometries — warning triangle, error square (discreet `radius-small` corners), success circle, info diamond — all inscribed in one `--strata-status-indicator-size` box (8px default) and inked with `currentColor` so each context supplies its own semantic color. `strata-badge` tones now render this indicator instead of the uniform bullet; `strata-audit-event`'s status dot and `strata-notification-item`'s level marker reuse the same primitive. Provenance keeps its hue taxonomy markers (source type ≠ status), Timeline keeps its structural axis markers, and Alert/MessageBar keep panel-scale Carbon icons — the primitive targets compact indicators only.
