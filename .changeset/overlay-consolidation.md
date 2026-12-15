---
"@strata-design-system/components": patch
---

Consolidate overlay management: `strata-app-shell` now delegates its mobile navigation drawer to a real `strata-drawer` (single backdrop, scroll lock, focus trap and dismissal), `strata-modal` uses the shared overlay stack with topmost-only Escape and settles its exit on `animationend` instead of a fixed 300 ms timeout, and `strata-popover` joins the same stack so nested overlays dismiss in LIFO order. Select, DateField, Tooltip and ViewerSettings keep their specialized popup behaviors; Tooltip now stops Escape propagation when it consumes the key.
