---
"@strata-design-system/components": patch
---

Drawer: coordinated backdrop/panel transitions driven by the motion tokens and settled via `transitionend` (no fixed visibility delay, no permanent `will-change`, reduced-motion settles instantly), a single `requestClose(reason)` flow shared by Escape, backdrop, close button, `data-drawer-close` controls and programmatic close, topmost-overlay-only Escape handling, focus restored only after the exit transition, and typed lifecycle events (`drawer-before-show/show/shown`, `drawer-before-hide/hide/hidden`; `drawer-open`/`drawer-close` kept as aliases with `detail.reason`). AppShell navigation drawer joins the same overlay stack.
