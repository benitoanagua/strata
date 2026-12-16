# STRATA architecture

STRATA is a pnpm + Turborepo monorepo. The design system is deliberately layered without unnecessary abstraction.

```text
@strata-design-system/tokens
      ↓
@strata-design-system/core
      ↓
@strata-design-system/components
      ↓
@strata-design-system/prose ──→ integrations/*
      ↓
apps/catalog
      ↓
@strata/testing
```

## Repository layout convention

- `apps/` — executables or deployables. `apps/catalog` is the internal Svelte playground.
- `packages/` — publishable packages: tokens, core, components and prose.
- `integrations/` — platform adapters. ASP.NET Core is the supported adapter for MamayaWiki; other adapters retain their separately documented status.
- `tooling/` — lint rules, token validation and shared configuration.
- `docs/adr/` — accepted architecture decisions.

## Consumer profiles

The public component inventory is broad. The recommended wiki consumer surface is a focused profile, while media-oriented components remain available as an opt-in profile.

- **wiki**: knowledge navigation, forms, dashboard/data presentation, prose, review, provenance, audit and integration primitives.
- **media**: carousel, slideshow, gallery, ticker, grille, ranked-list, share, slider and author-box where their primary consumer role is media/editorial presentation rather than the wiki workflow.

The profile split is an additive packaging boundary, not a deletion policy. The main root entry remains the compatibility entry point. The `./wiki`, `./media` and data-only `./catalog` export subpaths are shipped (`src/wiki.ts`, `src/media.ts`, `src/catalog.ts`), verified against generated declarations, and covered by `packages/components/test/profiles*.test.ts`. `STRATA_COMPONENT_PROFILES` marks every canonical tag; the ASP.NET adapter emits a matching `strata-wiki.js` bundle.

ADR: [0002 — Wiki and media profiles](adr/0002-wiki-media-profiles.md).

### Extras

Eight components are opt-in Extras: `Tile`, `ThemeToggle`, `ViewerSettings`, `Logo`, `Grille`, `Carousel`, `Slideshow` and `Card`. They are always visible and documented in the catalog, but the main entrypoint neither registers nor bundles them. Each ships as an independent subpath export — `@strata-design-system/components/extras/<name>` for `tile`, `theme-toggle`, `viewer-settings`, `logo`, `grille`, `carousel`, `slideshow` and `card` (`src/extras/*.ts`, `dist/extras-*.js`) — so consumers import and register exactly what they need. `AuthCard` stays in Core. `strata-overlay` was removed; `strata-tile` is its faithful successor under the Tile identity (same structure, styles, API and behavior, renamed).

## Packages

- `@strata-design-system/tokens`: semantic design tokens, CSS output, typography and color contract.
- `@strata-design-system/core`: shared type contracts, theme utilities and scale rules.
- `@strata-design-system/components`: publishable Lit Web Components and public TypeScript contracts.
- `@strata-design-system/prose`: platform-agnostic reading layer exported as `prose.css`.
- `@strata/integration-aspnet`: static web asset bundle for ASP.NET Core MVC/Razor.
- `@strata/testing`: component contract, accessibility and visual tests.
- `@strata/catalog`: internal Svelte catalog.

## Component source of truth

`packages/components/src/elements/index.ts` is the public export boundary and `ComponentCatalog.ts` is the canonical inventory. The Svelte catalog registry mirrors the inventory and carries maturity, events, slots, accessibility notes and curated controls. Any profile metadata must be synchronized between the canonical inventory and interactive registry.

## Runtime constraints

Untrusted user/AI content is rendered as text, never as executable HTML. SSR/light-DOM content remains useful without JavaScript. Components may depend on Lit at build/consumer level, but STRATA must not add browser runtime dependencies beyond its existing component stack. Strict CSP remains a contract: no inline script, eval or required inline style attributes.

See [Testing](TESTING.md), [Design Laws](DESIGN-LAWS.md), [component contracts](COMPONENT-CONTRACT.md) and [ADR 0002](adr/0002-wiki-media-profiles.md).
