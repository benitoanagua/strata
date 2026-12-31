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

- **wiki**: 89 components for knowledge navigation, forms, dashboard/data presentation, prose, review, provenance, history, audit and integration primitives.
- **media**: 1 component today — Quote. Media-specific components will be added only when a real media consumer and distinct contract justify them.
- **extra**: 12 optional presentation/catalog components that remain available through individual entrypoints and are excluded from the Wiki and Media bundles.

The profile split is an additive packaging boundary, not a deletion policy. The main root entry remains the compatibility entry point. The `./wiki`, `./media` and data-only `./catalog` export subpaths are shipped (`src/wiki.ts`, `src/media.ts`, `src/catalog.ts`), verified against generated declarations, and covered by `packages/components/test/profiles*.test.ts`. `STRATA_COMPONENT_PROFILES` marks every canonical tag; the ASP.NET adapter emits a matching `strata-wiki.js` bundle.

ADR: [0002 — Wiki and media profiles](adr/0002-wiki-media-profiles.md).

### Extras

The 12 opt-in Extras are `Card`, `Carousel`, `Gallery`, `Grille`, `Logo`, `RankedList`, `Slideshow`, `Sticky`, `ThemeToggle`, `Ticker`, `Tile` and `ViewerSettings`. They are documented in the catalog but excluded from the Wiki and Media bundles. Each ships as an independent subpath export — `@strata-design-system/components/extras/<name>` — so consumers import and register exactly what they need. `AuthCard` remains in the Wiki profile because it is used by multiple authentication/access views.

`ContextSwitcher` is not canonical and is not in the Wiki profile; its legacy root-bundle export remains temporarily for backwards compatibility. New consumers should compose Select or host-owned organization patterns instead. The root entrypoint remains backwards compatible; it is not the same as the focused Wiki/Media profile bundles.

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
