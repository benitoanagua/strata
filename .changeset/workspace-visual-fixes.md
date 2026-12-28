---
"@strata/catalog": patch
---

`strata-catalog`: fix Workspace visual defects and reduce Live Scenario container padding.

**Metric cards**: badges no longer overlap descriptive text. Cards now use a
flex column layout with a `metric-head` row (label + optional badge) and a
separate `metric-foot` row, both with explicit gaps and wrapping. Card
heights stay consistent while allowing content to grow.

**Library toolbar**: search field and selectors now align compactly with no
excess vertical space. Fields use `flex: 1` / fixed widths with consistent
heights, and wrap to a column on mobile.

**Sidebar**: removed duplicate `border-right` so the sidebar has a single
visual delimiter provided by `strata-app-shell`.

**Navigation**: removed the redundant Workspace hamburger button;
`strata-app-shell collapsible="auto"` already provides the drawer control.
Mobile drawer opens/closes via AppShell's built-in toggle and closes after
section selection.

**Live Scenario container**: reduced padding on `.scenario-page`,
`.scenario-viewport .canvas`, `.preview-viewport` and `.preview-stage` so
the scenario content uses nearly all available space. Scoped to
`.scenario-page` / `.scenario-viewport` so component previews are unaffected.

**Responsive**: settings grid stacks to one column on tablet; audit table
scrolls horizontally on narrow mobile; metrics and grids adapt from 4/2/1
columns across breakpoints; mobile header wraps search field to full width.

Verified with unit tests (70 catalog, 1717 components), typecheck, lint,
build and Gallery visual tests (20/20, light + dark).
