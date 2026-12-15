---
"@strata-design-system/components": patch
---

Make the popover close button opt-in and drop the redundant header

`strata-popover` no longer renders a header or `strata-close-button` by
default — the panel starts directly with its content and dismissal stays
conventional (Escape, outside click, trigger toggle). Set `closable` to show
the header with an explicit close button, or `label` for a titled header
without one. The catalog quick-view cards now mount the real closed trigger
instead of an "Abrir" launcher, so every story has a single open mechanism.
