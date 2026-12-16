---
"@strata-design-system/components": minor
---

Reorganize opt-in Extras and remove `strata-overlay`.

- New `strata-tile` element replaces `strata-overlay`: a background image
  with a short overlaid title on a contrast scrim, rendered as an anchor when
  `href` is set.
- `strata-overlay`, its types and styles are removed entirely.
- `AuthCard`, `ThemeToggle` and `ViewerSettings` are no longer registered by
  the main entrypoint. Each Extras component is importable individually via
  `@strata-design-system/components/extras/<name>` (`tile`, `auth-card`,
  `theme-toggle`, `viewer-settings`); importing Core registers none of them.
- The core bundle no longer ships the Extras runtime or `Overlay.css`; type
  exports for the moved elements remain available from the main entrypoint.
