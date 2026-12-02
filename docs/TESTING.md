# STRATA testing

STRATA treats design rules as testable contracts.

## Commands

```bash
pnpm test                 # unit + contract tests (turbo)
pnpm test:visual          # Playwright: smoke, catalog, component screenshots
pnpm test:a11y           # axe accessibility checks
pnpm run audit          # tokens + design laws + icon policy
pnpm changeset status   # changeset validity (run before releases)
```

## Layers

- `packages/components/test/` — Vitest + jsdom unit and contract tests:
  element registration, mount/a11y-name sweep over every canonical catalog entry
  (`catalog-components.test.ts`), value-event contracts (`api-contracts`),
  editorial/article-nav behavior, font and status-semantics rules, and
  regression tests for audit fixes (`fixes.test.ts`).
- `packages/testing/src/` — cross-package Vitest suites: catalog inventory
  (`catalog.test.ts`), registry/canonical/export synchronization and Lit
  metadata-derived controls (`catalog-registry.test.ts`), scale-law,
  strict-monochrome and MediaWiki contract checks.
- `packages/testing/visual/` — Playwright against the built catalog
  (`vite preview` on port 5174):
  - `smoke.spec.ts` — catalog loads, property updates, reset.
  - `catalog.spec.ts` — inventory counts, compact tree state (only route
    ancestors expanded), exclusive sibling expansion, deep links, search and
    restore-on-clear, selection of every canonical entry, typed controls
    (boolean/number), reset, snippet generation + clipboard copy, API/a11y
    tabs, compound fixtures, all five scenarios, surface/viewport controls.
  - `components.spec.ts` — axe scan (critical+serious) and a render smoke
    screenshot for every catalog entry in light and dark themes.
  - `dark-mode.spec.ts` — theme/surface matrix (light/dark × auto/light/
    dark/grid), `prefers-color-scheme` system theme, preference persistence,
    computed-background assertions on sidebar/topbar/canvas, the viewer
    settings panel, and representative light/dark page screenshots.
  - `design-system.spec.ts`, `regression.spec.ts` — catalog contract and
    responsive layout checks.
  - `a11y.spec.ts` — critical axe violations on the catalog shell.

## Browser tests

Playwright serves the built Svelte catalog (`vite preview`) and verifies its
component canvas, responsive viewports, controls and rendered Lit elements.
Tests assert design-system behavior rather than implementation-specific
catalog markup where possible. Google Fonts requests are stubbed
(`font-stub.ts`) so rendering does not depend on the network.

## Accessibility

Critical axe violations fail CI. Keyboard/focus behavior and accessible
labels are tested alongside component contracts; the overlay family
(Escape, focus trap/restore) is covered in `fixes.test.ts`.

## Screenshots

Browser specs take screenshots only as render smoke checks (the capture must
succeed and be non-empty). STRATA stores no pixel baselines and runs no
pixel-diff comparison; geometry and styling are asserted through computed
styles and bounding boxes. Never commit images (see `AGENTS.md`).
