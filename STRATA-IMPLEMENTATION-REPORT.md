# STRATA implementation report — improvements branch

Date: 2026-12-10 · Branch: `improvements` · Base remote: `origin/improvements` @ `4d22625`

## Summary

| Area                                                         | Status                                                     |
| ------------------------------------------------------------ | ---------------------------------------------------------- |
| Phase 0 baseline                                             | COMPLETED                                                  |
| STR-REQ-20 slotted breadcrumb styling                        | COMPLETED                                                  |
| Phase 1 tokens/design/a11y audit                             | COMPLETED (no new violations; design-rule lint green)      |
| Phase 2 `strata-diff` real comparator                        | COMPLETED                                                  |
| Phase 3 editorial components                                 | COMPLETED (`code-block`, `correction`)                     |
| Phase 4 dashboard/editor components                          | COMPLETED (`stat`, `stat-group`, `editor-frame`)           |
| Phase 5 CSP (`styleMap`/inline styles)                       | COMPLETED + Playwright CSP spec                            |
| Phase 6 wiki/media profiles + subpaths + bundles             | COMPLETED                                                  |
| Phase 7 self-hosted fonts                                    | COMPLETED as decision: **rejected** (ADR-0003, design law) |
| Phase 8 ASP.NET (wiki bundle, manifest profiles, TagHelpers) | COMPLETED — verified end-to-end in sample app              |
| Phase 9 MamayaWiki requirements                              | COMPLETED for STR-REQ-13/15/20 scope of this round         |
| Phase 10 full validation                                     | COMPLETED — all gates green locally                        |

Key decisions: ADR-0002 (wiki/media profiles — now implemented), ADR-0005 (diff line/word granularity), ADR-0003 reaffirmed (Google Fonts stays; self-hosting rejected). New data-only `./catalog` subpath added so Node/SSR tooling reads profile metadata without loading Lit elements.

## Changes

### Components (`@strata-design-system/components`)

- **New elements**: `strata-code-block`, `strata-correction`, `strata-stat`, `strata-stat-group`, `strata-editor-frame` — registered in `ComponentCatalog.ts`, `elements/index.ts`, catalog registry, with unit tests (`editorial-widgets.test.ts`, `profiles*.test.ts`) and axe/screenshot coverage via the catalog.
- **`strata-diff`**: new `utils/diff.ts` (Myers/LCS): `diffLines`, `diffWords`, hunks, `context`, summary, `DIFF_MAX_LINES` = 5000 cap → degrade + localized `diff.tooLarge`. Props: `granularity="line|word|none"` (default `line`), `context`; `none` keeps historical two-pane rendering.
- **Profiles**: `STRATA_COMPONENT_PROFILES` (104 entries; wiki 97 / media 7) + `strataComponentsForProfile` + `StrataProfile` type.
- **New subpath exports**: `./wiki`, `./media`, `./catalog` (data-only, Node-safe). `vite.config.mts` gained `strata-wiki.es`, `strata-media.es`, `strata-catalog.es` entries.
- **CSP**: `Progress`, `ReadingProgress`, `Skeleton`, `DateField`, `Select`, `Grille` — all `styleMap`/inline `style=` removed; CSSOM writes + custom properties only.
- **STR-REQ-20**: `Breadcrumb` shadow links + scoped light-DOM rules in `global.css` for slotted `<ol><li><a>` (accent link color, both themes, no JS, no global CSS).
- **i18n** (`@strata-design-system/core`): `diff.noChanges`, `diff.summary`, `diff.tooLarge`, `editor.*` keys (en+es).

### ASP.NET integration (`@strata/integration-aspnet` / `StrataDesignSystem.Web`)

- `scripts/build.mjs` emits 5 artifacts; `strata-wiki.js` built from `src/wiki-entry.ts` (wiki profile only). `manifest.json` gains `profiles.wiki` (file + element list).
- `nuget/TagHelpers/StrataFormTagHelper.cs` (STR-REQ-13): `asp-for` → `name`/`label`/`required`/`value`/`checked`; ModelState → `error`/`error-message` only when invalid. Uses `[ViewContext]` injection (same mechanism as `InputTagHelper`). `FrameworkReference Microsoft.AspNetCore.App` added; `AllowMissingPrunePackageData` for SDKs lacking pruning metadata.
- Sample app: `asp-for` binding in `Index.cshtml`, `@addTagHelper *, StrataDesignSystem.Web` in `_ViewImports.cshtml`, package ref bumped to `0.2.0-next.5`.
- `test/adapter.test.ts`: 5-file contract + profile/manifest/wiki-bundle exclusion assertions.
- README rewritten sections: artifact table, CSP note, TagHelpers, wiki bundle.

### Tooling / docs

- `tooling/lint/design-rules.mjs`: circular-radius allowlist + `EditorFrame.ts .status::before`; `docs/DESIGN-LAWS.md` enumeration updated.
- Docs updated: `README.md`, `docs/ARCHITECTURE.md`, `docs/COMPONENT-CATALOG.md`, `docs/STRATA-MAMAYAWIKI-ARCHITECTURE.md` (Release D → implemented), `docs/consumers/mamayawiki.md` + `mamayawiki-adoption-next.md`, `docs/SPEC-CHANGES-improvements.md` (SC-005..008).
- Changesets: `wiki-media-profiles`, `strata-diff-comparator`, `csp-safe-styles`, `breadcrumb-slotted-links`.
- ADRs: `0005-diff-line-word.md` (renumbered from a colliding `ADR-0002-*` filename).

## Validations

| Gate            | Command                                                                                      | Result | Evidence                                                                                                             |
| --------------- | -------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| Install         | `pnpm install --frozen-lockfile`                                                             | PASS   | clean install, lockfile unchanged                                                                                    |
| Format          | `pnpm format:check`                                                                          | PASS   | all files Prettier-clean                                                                                             |
| Design audit    | `pnpm audit` (token validator + design-rules + icon-rules)                                   | PASS   | "token contract passed", "design-rule lint passed", icon audit passed                                                |
| Lint/Typecheck  | `pnpm lint`, `pnpm typecheck` (turbo, 8 pkgs)                                                | PASS   | 0 errors                                                                                                             |
| Unit tests      | `pnpm test` (turbo, 7 tasks)                                                                 | PASS   | components suite incl. new diff/profile/editorial tests; `@strata/testing` 31; aspnet adapter 12                     |
| Build           | `pnpm build` + `pnpm build:catalog`                                                          | PASS   | all packages + catalog app                                                                                           |
| Package verify  | `pnpm verify:packages`                                                                       | PASS   | 4 public packages verified                                                                                           |
| Visual tests    | `pnpm test:visual`                                                                           | PASS   | **493/493** Playwright Chromium (incl. axe coverage light+dark, CSP spec, breadcrumb-slotted spec, catalog contract) |
| Accessibility   | covered by `test:visual` (`visual/a11y.spec.ts` + per-component axe in `components.spec.ts`) | PASS   | 0 serious/critical violations                                                                                        |
| CSP             | `packages/testing/visual/csp.spec.ts`                                                        | PASS   | strict policy, zero violations, popovers/DateField functional                                                        |
| ASP.NET build   | `pnpm --filter @strata/integration-aspnet build`                                             | PASS   | strata.js 658,891 B; strata-wiki.js 112,076 B                                                                        |
| NuGet           | `pnpm pack:nuget`                                                                            | PASS   | `StrataDesignSystem.Web.0.2.0-next.5.nupkg` (190.7 kB, net8.0+net10.0, 5 wwwroot assets, sha256-verified)            |
| ASP.NET runtime | sample app POST/GET (Kestrel, roll-forward to .NET 10)                                       | PASS   | `asp-for` → name/label/required/value; ModelState → `error`/`error-message` rendered; omitted when valid             |

Note: local machine only has the .NET 10 runtime; the net8.0 sample was verified via `DOTNET_ROLL_FORWARD=LatestMajor`. The NuGet package multi-targets net8.0;net10.0 and packs cleanly.

## Git

- Branch: `improvements` (synced with `origin/improvements` before work; no upstream drift during work)
- Commits (oldest→newest):
  - `9f1f54b` fix(components): eliminate inline style attributes for strict CSP
  - `c3e2e6a` fix(components): style slotted breadcrumb links for both themes (STR-REQ-20)
  - `3002409` feat(components): real line/word comparator for strata-diff (ADR-0005)
  - `7b69141` feat(components): wiki/media profiles, subpath exports and editorial components (ADR-0002)
  - `cabefd6` feat(aspnet): wiki bundle, profile metadata and form TagHelpers (STR-REQ-13)
  - `<docs commit>` docs: Release D status, consumer docs, SPEC-CHANGES SC-005..008, implementation report
- Push: `git push origin improvements` — `HEAD` == `origin/improvements` @ `e4ed797` (+ this report touch-up commit).

## Pending / limitations

- Self-hosted fonts: intentionally **rejected** (design law; ADR-0003). No binaries shipped.
- `strata-wiki.js`/`strata-media.es.js` npm entries are thin re-export facades; element code lives in shared chunks — the ASP.NET `strata-wiki.js` is the bundle where the size win is realized (112 kB vs 659 kB).
- `FacetPanel.selected` still accepts objects only (catalog does not serialize it); unchanged contract.
- CI on `improvements` runs on `pull_request`/`main` events; post-push status should be checked on the next PR or via `workflow_dispatch` if available.
