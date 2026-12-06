# STRATA Design System

STRATA is a contemporary editorial design system for mobile-first interfaces. Its visual language combines classic newspaper discipline with contemporary magazine clarity.

## Core laws

- **One tonal family — ink on paper — establishes structure.**
- **Color is an exception, never a system — but it is obligatory when its absence reduces clarity.** (One scoped exception: taxonomy hues tell tags and categories apart; see `docs/DESIGN-LAWS.md` §4.) STRATA is monotone-first (the warm ink ramp of the editorial CVs); a single accent — the second ink — marks links, focus and selection, and only three desaturated status colors exist, always paired with a non-color cue. Semantic color must be used for destructive, success and warning actions — including solid surfaces when emphasis warrants it; component-level rules live in `docs/COMPONENT-UX-CONTRACT.md`.
- **Typography leads hierarchy.** Source Serif 4 is the reading (body) family, Source Sans 3 is the interface family (dashboards, menus), and Source Code Pro is reserved for tags, data and numeric alignment. Fonts load from Google Fonts, never from the repository (`@strata-design-system/tokens/fonts.css`).
- **Physical scale determines structural weight.** `micro → small → medium → large → hero` controls radius (0–12 px) and border monotonically; resting elevation is 0 — separation comes from hairlines, whitespace and tonal surfaces, and only floating layers cast a paper shadow.
- **Semantic importance never overrides physical scale.**
- **Carbon Icons via Iconify is the only icon collection.** Use `iconify-icon` with `carbon:*` names.

## Architecture

```text
apps/catalog            # internal Svelte playground (private)
packages/tokens         # @strata-design-system/tokens — published
packages/core           # @strata-design-system/core — published
packages/components     # @strata-design-system/components — published
packages/prose          # @strata-design-system/prose — published reading layer
packages/testing        # @strata/testing — private
integrations/mediawiki  # @strata/integration-mediawiki — private
integrations/vitepress  # @strata/integration-vitepress — private
tooling                 # lint, token validation and release checks
docs
```

See `docs/ARCHITECTURE.md` for the layout convention: `apps/` are executables, `packages/` are publishable, `integrations/` are platform adapters and `tooling/` holds lint and validators.

## Commands

```bash
pnpm install
pnpm catalog        # dev server → http://localhost:5174
pnpm check
pnpm test:visual
pnpm test:a11y
```

The Svelte catalog is a private development tool under `apps/catalog`. It renders the canonical component registry with live property controls derived from Lit metadata, copyable snippets and composed editorial scenarios — see `docs/CATALOG-GUIDE.md`. Published Web Components remain in `@strata-design-system/components`.

## Documentation

Start at [`docs/README.md`](docs/README.md) for the maintained documentation index. The component registry, public Lit metadata and test suites are the sources of truth for current API, maturity and coverage; the repository does not maintain static audit or coverage snapshots.

- `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `docs/COMPONENT-CONTRACT.md`, `docs/COMPONENT-UX-CONTRACT.md`, `docs/DESIGN-LAWS.md`.
