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

- `apps/` — executables or deployables. Only `apps/catalog` (the internal Svelte playground) lives here.
- `packages/` — what gets published to npm: `@strata-design-system/tokens`, `@strata-design-system/core`, `@strata-design-system/components`, `@strata-design-system/prose`.
- `integrations/` — platform adapters that consume `packages/*` and translate STRATA into a foreign system's conventions. Currently `@strata/integration-aspnet`, `@strata/integration-mediawiki` and `@strata/integration-vitepress`; see `integrations/README.md` for the contract.
- `tooling/` — lint rules, token validation and shared configuration.

## Packages

- `@strata-design-system/tokens`: primitive and semantic design tokens, CSS output, typography and a monotone-first (warm ink on paper) color contract with a single accent ink.
- `@strata-design-system/core`: shared type contracts, theme utilities and the Scale Law.
- `@strata-design-system/components`: publishable Lit Web Components and their public TypeScript contracts.
- `@strata-design-system/prose`: platform-agnostic reading layer (serif body, editorial measure, filetes) exported as `prose.css`. Any site can consume it on top of `@strata-design-system/tokens`.
- `@strata/integration-aspnet` (private): self-contained static web asset bundle (`strata.css`, `strata-fonts.css`, `strata.js`, `manifest.json`) for ASP.NET Core MVC/Razor hosts under strict CSP.
- `@strata/integration-mediawiki` (private): MediaWiki 1.39+ skin; keeps only `.mw-*` chrome and delegates article styling to `@strata-design-system/prose`.
- `@strata/integration-vitepress` (private): minimal VitePress theme consuming tokens + prose — proof the reading layer is platform-agnostic.
- `@strata/testing`: component contract, accessibility and visual tests.
- `@strata/catalog` (private, `apps/catalog`): internal Svelte playground that consumes the component package.

## Icons

There is intentionally no `@strata/icons` abstraction. Components use `iconify-icon` directly. `@iconify-json/carbon` is the only permitted collection.

## Test organization

Component tests are organized by component behavior or shared contract, not by release phase. Release milestones are historical delivery context; they are not permanent test taxonomy. See [Testing](TESTING.md) for test ownership, naming and suite boundaries.

## Component source of truth

`packages/components/src/elements/index.ts` is the public export boundary and `ComponentCatalog.ts` is the canonical inventory (76 entries). The Svelte catalog uses a typed registry (`apps/catalog/src/lib/componentRegistry.ts`) that mirrors the canonical inventory and carries maturity, events, slots, accessibility notes and curated control metadata.

Catalog property controls are not a second API list: `apps/catalog/src/lib/props.ts` reads each element's Lit `elementProperties` at runtime, derives control types (text/boolean/number/select/list) and real default values, and merges the curated registry on top. `Snippet.svelte` serializes the live values back into consumer-ready HTML using the real attribute names. Editorial scenarios under `apps/catalog/src/lib/scenarios/` compose only public component APIs.

Shared behavior belongs in `StrataElement` only when it is genuinely common. Component-specific behavior and styles stay with the component. CSS is split into `component-base.css` plus component-local styles so each shadow-root component does not receive the full system stylesheet. There is no compatibility layer or migration bridge in the production package.
