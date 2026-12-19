---
"@strata-design-system/components": patch
---

Add `variant="plain"` to `strata-menu` for integration into parent surfaces: it removes the card chrome (background, border, radius, padding) while keeping the navigation landmark, item styles and states. `strata-app-shell` now detects a `strata-menu` in its sidebar slot and renders a plain container instead of a nested `<nav>`, so AppShell → Drawer → Menu → MenuItem composes without duplicate landmarks or a card inside the drawer; arbitrary sidebar content keeps the shell's labelled `<nav>`.
