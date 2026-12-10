# STRATA testing

STRATA treats design rules and public component behavior as executable contracts.
Test files are organized by **what they protect**, not by the release or
implementation phase in which they were introduced.

## Commands

```bash
pnpm test                 # unit + contract tests (turbo)
pnpm test:visual          # Playwright: smoke, catalog, component screenshots
pnpm test:a11y            # axe accessibility checks
pnpm run audit            # tokens + design laws + icon policy
pnpm changeset status     # changeset validity (run before releases)
```

## Test ownership and organization

Keep tests in the package that owns the behavior. Within
`packages/components/test/`, use these naming rules:

- **Component behavior** — `<component>.test.ts` (for example,
  `button.test.ts`, `select.test.ts`, `carousel.test.ts`). A file should
  primarily test one public component and its observable contract.
- **Cross-component contract** — name the shared capability or invariant,
  followed by `.test.ts` (for example, `form-association.test.ts`,
  `overlay-accessibility.test.ts`, `focus-management.test.ts`,
  `selection-controls.test.ts`, `i18n.test.ts`).
- **Catalog and inventory** — `catalog-components.test.ts` and
  `catalog-gaps.test.ts` protect registration, discoverability, completeness
  and accessible names across the canonical inventory.
- **Regression** — use a domain or behavior name that describes the defect
  being prevented (for example, `semantic-regressions.test.ts`). Split unrelated
  regression areas into focused suites such as `data-table.test.ts`,
  `file-upload.test.ts` and `overlay-accessibility.test.ts`.
- **Helpers** — shared setup and polyfills belong in `test/helpers/`; helpers
  must not hide assertions or silently replace behavior under test.

Do not use release labels, delivery phases, sprint numbers, or temporary
implementation slices as permanent test-suite names. A release may add tests,
but after the work lands those tests belong to the component or contract they
protect. Likewise, avoid `slice1`/`slice2` filenames: consolidate related form
association coverage in `form-association.test.ts` and split unrelated suites
by behavioral responsibility, not arbitrary file size or authoring order.

## Layers

- `packages/components/test/` — Vitest + jsdom package-local tests:
  element registration, component behavior, public API/event contracts,
  form-associated controls, accessibility semantics, localization, URL
  safety, and focused regressions.
- `packages/testing/src/` — cross-package Vitest suites: canonical catalog
  inventory, registry/export synchronization and Lit metadata-derived
  controls, scale law, strict-monochrome and integration contracts.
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
    computed-background assertions on sidebar/topbar/canvas, viewer settings,
    and representative light/dark page screenshots.
  - `design-system.spec.ts`, `regression.spec.ts` — catalog contract and
    responsive layout checks.
  - `a11y.spec.ts` — critical axe violations on the catalog shell.

## Browser tests

Playwright serves the built Svelte catalog (`vite preview`) and verifies its
component canvas, responsive viewports, controls and rendered Lit elements.
Tests should assert public design-system behavior rather than implementation-
specific catalog markup where possible. Google Fonts requests are stubbed
(`font-stub.ts`) so rendering does not depend on the network.

## Accessibility

Critical axe violations fail CI. Keyboard/focus behavior and accessible
labels are tested alongside component contracts. The overlay family (Escape,
focus trap and focus restoration) is covered by focused overlay tests.

## Screenshots

Browser specs take screenshots only as render smoke checks (the capture must
succeed and be non-empty). STRATA stores no pixel baselines and runs no
pixel-diff comparison; geometry and styling are asserted through computed
styles and bounding boxes. Never commit images (see `AGENTS.md`).
