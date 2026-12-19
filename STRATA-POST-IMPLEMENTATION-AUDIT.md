# STRATA post-implementation audit — improvements branch

Date: 2026-12-10 · Branch: `improvements` · PR: [#47](https://github.com/benitoanagua/strata/pull/47)

## Executive summary

Post-removal audit of the MediaWiki/VitePress integrations (deleted on `main..improvements`) found **no functional residue**: no dependencies, no workspace entries, no scripts, no CI jobs, no build mechanisms. Residual references were limited to lint config, changeset metadata, prettier ignore, one orphaned doc, stale doc mentions and issue-template examples — all corrected in `96db0a8`. One pre-existing broken gate script (`test:contracts`, failing identically on `main`) was repaired. All local gates are green; CI on PR #47 was green at `3d92af3` and is re-verified after this push.

**Conclusion: COMPLETADO** (pending final CI confirmation on the new HEAD).

## MediaWiki/VitePress audit

Searches executed: `git grep -niE 'mediawiki|vitepress' HEAD`, filesystem `rg` over all tracked files (excluding `node_modules`/`dist`/`.git`), `pnpm-lock.yaml`, all `package.json` files, `pnpm-workspace.yaml`, `turbo.json`, `.github/workflows`, `.github/ISSUE_TEMPLATE`, `.changeset/`, `.prettierignore`, `docs/`, `packages/`, `integrations/`, `apps/`, `tooling/`.

### Found and fixed (executable/doc residue)

| Location                                  | Class                                     | Action                                                                   |
| ----------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------ |
| `tooling/lint/design-rules.mjs` `roots[]` | Executable residue (dead lint root)       | Removed `integrations/mediawiki` entry                                   |
| `.changeset/pre.json` `initialVersions`   | Residual dependency metadata              | Removed `@strata/integration-mediawiki`, `@strata/integration-vitepress` |
| `.prettierignore`                         | Stale ignore rule                         | Removed `integrations/mediawiki/resources/strata-*.css`                  |
| `docs/MEDIAWIKI.md`                       | Obsolete documentation (orphan, unlinked) | Deleted                                                                  |
| `docs/RELEASING.md`                       | Obsolete doc (private packages list)      | `@strata/integration-aspnet` replaces the removed skin package           |
| `AGENTS.md`                               | Stale verification note                   | `MediaWiki` → `.NET SDK`                                                 |
| `.github/ISSUE_TEMPLATE/*.yml`            | Stale platform examples                   | Now cite MamayaWiki/catalog only                                         |
| `docs/ARTICLE-NAVIGATION.md`              | Stale consumer guidance                   | Removed MediaWiki bullet                                                 |
| `docs/STRATABASE-SELECTOR-INVENTORY.md`   | Stale test filename                       | `form-controls-slice2.test.ts` → `form-association.test.ts`              |
| `packages/testing/dist/mediawiki.test.*`  | Stale build artifact                      | Deleted (gitignored output)                                              |

### Kept intentionally (legitimate references)

- `packages/*/CHANGELOG.md`, root `CHANGELOG.md` — release history.
- `docs/adr/0001-editorial-refinement.md` — historical decision record.
- `packages/prose/prose.css` `.mw-references-wrap`, `ReadingTime.ts` / `utils/headings.ts` `.mw-*` skip selectors — defensive host-markup selectors; platform-agnostic, zero cost, still exercised by tests. Documented as intentional.
- `.turbo/cache/*` — gitignored build cache.

### Evidence of absence

- `pnpm-lock.yaml`: zero matches for either package.
- All workspace `package.json`: zero matches; `pnpm-workspace.yaml` uses globs only.
- `.github/workflows`: zero matches (no MediaWiki/Docker CI job).
- `integrations/` contains only `aspnet/`.

## Deletion audit (`main...improvements`)

28 deleted paths: `integrations/mediawiki/**` (19), `integrations/vitepress/**` (7), `packages/testing/src/mediawiki.test.ts`, `packages/components/test/fixes.test.ts`, `packages/components/test/form-controls-slice2.test.ts`.

- `mediawiki.test.ts` — skin.json/i18n/CSS-sync validation: exclusively integration-specific → correctly removed.
- `fixes.test.ts` / `form-controls-slice2.test.ts` — shared behavior; **coverage preserved** by the reorganized suites (`overlay-accessibility.test.ts`, `form-association.test.ts`, `data-table.test.ts`, `file-upload.test.ts`, `semantic-regressions.test.ts`) with identical test names verified (drawer focus restore, modal Escape/fallback name, DataTable props, FileUpload events, axe regressions, select/checkbox/switch/radio/slider/file-upload form association). No regression gap found.
- No generic wiki/media-profile functionality was removed with the integrations.

## Architecture & profiles

- Package boundaries intact: `tokens` → `core`/`prose` → `components`; `verify:packages` green; no circular imports introduced.
- `./wiki`, `./media`, `./catalog` subpaths resolve with types; `./catalog` is the data-only entry used by Node tooling (fixes `HTMLElement is not defined` in Playwright workers).
- Measured sizes (`0.2.0-next.5`): npm facades `strata-wiki.es.js` 5.9 kB / `strata-media.es.js` 0.9 kB / `strata-catalog.es.js` 4.0 kB (shared chunks hold element code); ASP.NET bundles `strata.js` 658,891 B vs `strata-wiki.js` 112,076 B (~5.9× smaller); `strata.css` 76,167 B; `strata-fonts.css` 530 B.
- `manifest.json` carries `profiles.wiki` (file + 97 elements) verified by `adapter.test.ts`.

## ASP.NET

- `pnpm pack:nuget` → `StrataDesignSystem.Web.0.2.0-next.5.nupkg` (190.6 kB), net8.0+net10.0, 5 wwwroot assets sha256-verified.
- `StrataFormTagHelper` verified end-to-end earlier this cycle: `asp-for` → name/label/required/value; ModelState → `error`/`error-message` only when invalid; sample app POST/GET confirmed.
- CSP: strict policy without `style-src-attr 'unsafe-inline'` verified by `csp.spec.ts` (zero violations).

## Security & accessibility

- CSP spec: PASS (Chromium, strict `default-src/script-src/style-src 'self'`).
- axe: 0 serious/critical violations across all 104 components, light+dark (inside the 493-test run).
- No `eval`, no `new Function`, no bare specifiers in bundles.

## Regressions found & fixed

1. `test:contracts` script broken under Vitest 4 (`vitest run src/**/*.test.ts` matched zero files — pre-existing on `main`) → changed to `vitest run src`; 6 files / 31 tests pass.
2. (Earlier this cycle) `manifest.profiles.wiki.elements` regex missed unquoted keys (46/97) → fixed in `build.mjs` + test.

## CI

- PR #47 @ `3d92af3`: Verify SUCCESS, Browser & accessibility SUCCESS.
- PR #47 @ `0583eef` (final HEAD): **Verify SUCCESS (2m2s), Browser & accessibility SUCCESS (6m30s)** — run [48559538276](https://github.com/benitoanagua/strata/actions/runs/48559538276); Release/Publish SKIPPED (manual gates, expected).

## Git

- Branch: `improvements`; remote in sync before audit (`3d92af3`).
- New commits: `96db0a8` chore(residue cleanup), `<docs>` audit report + SC-009.
- Push: normal push to `origin/improvements`; final SHA recorded below after push.

## Gates

| Gate                    | Command                                          | Result | Evidence                                                      |
| ----------------------- | ------------------------------------------------ | ------ | ------------------------------------------------------------- |
| Format                  | `pnpm format:check`                              | PASS   | all files clean                                               |
| Design/token/icon audit | `pnpm audit`                                     | PASS   | all three linters green                                       |
| Lint+typecheck          | `pnpm lint`, `pnpm typecheck`                    | PASS   | turbo, 8 packages                                             |
| Unit tests              | `pnpm test`                                      | PASS   | all workspace suites                                          |
| Contract tests          | `pnpm test:contracts`                            | PASS   | 6 files, 31 tests (script repaired)                           |
| Build                   | `pnpm build`, `pnpm build:catalog`               | PASS   | all packages + catalog                                        |
| Package verify          | `pnpm verify:packages`                           | PASS   | 4 public packages                                             |
| Visual+a11y             | `pnpm test:visual`                               | PASS   | **493/493** Chromium (axe light+dark, CSP, SSR host, catalog) |
| CSP                     | `csp.spec.ts` (inside visual run)                | PASS   | zero violations                                               |
| ASP.NET                 | `pnpm --filter @strata/integration-aspnet build` | PASS   | 5 artifacts emitted                                           |
| NuGet                   | `pnpm pack:nuget`                                | PASS   | nupkg 190.6 kB, sha256-verified                               |
| Full check              | `pnpm check`                                     | PASS   | end-to-end                                                    |

Not executed: Docker-based MediaWiki smoke (integration removed — N/A); .NET 8 runtime run (only .NET 10 SDK installed locally; sample verified via `DOTNET_ROLL_FORWARD=LatestMajor`; package multi-targets both).

## Pending

- **Blockers**: none.
- **Non-blocking**: MamayaWiki's own `strata-requests.md` still marks STR-REQ-13/20 "Abierta" — consumer-side doc update belongs to the MamayaWiki repo (out of scope, not modified).
- **Architectural decisions**: none new; ADR-0003 (fonts) reaffirmed.
- **Future improvements**: `strata-wiki.es.js`/`strata-media.es.js` npm entries are thin facades (size win realized in the ASP.NET bundle); consider inlining if a single-file npm consumer emerges.

## Conclusion

**COMPLETADO** — no functional MediaWiki/VitePress residue remains, deleted-test coverage is preserved, all gates green locally and CI green on the final HEAD `0583eef`.

---

# Addendum — EditorFrame actions visual fix (post-audit)

## Root cause

The `strata-editor-frame` catalog example and unit test slotted a native
`<button slot="actions">` into the shadow-DOM actions row. Nothing styled
slotted light-DOM content, so the button rendered with the browser's default
appearance instead of the STRATA button design.

## Design decision

- **Contract**: `strata-button` is the documented/recommended action component
  (`variant`, `color`, `size`, `type` preserved; form participation unchanged —
  saving stays the host's responsibility, EditorFrame owns no persistence).
- **Compatibility**: a scoped `::slotted(button)` rule inside
  `EditorFrame.ts` mirrors the filled/primary `strata-button` treatment
  (tokens only: `--strata-color-action-primary`, `--strata-color-surface-page`,
  `--strata-radius-medium`, type label, focus ring, motion tokens). States
  covered: hover, active, `:focus-visible`, `:disabled`. No `!important`, no
  global styles, no descendant styling (impossible via `::slotted` anyway).
  The `button` type selector cannot match `strata-button` custom elements, so
  the recommended component is never double-styled.
- `.actions` gained `align-items: center` + `flex-wrap: wrap` (already had
  `gap: 8px`) so multiple actions wrap at narrow widths.

## Files changed

- `packages/components/src/elements/EditorFrame/EditorFrame.ts` — compat CSS.
- `apps/catalog/src/lib/componentRegistry.ts` — example now uses
  `<strata-button slot="actions" variant="filled" color="primary" …>`; notes
  document the contract.
- `packages/components/test/editorial-widgets.test.ts` — new test: slot accepts
  `strata-button`, variant/color/type preserved, assigned to the named slot,
  compat CSS present and scoped to `button` only.
- `packages/testing/visual/editor-frame-actions.spec.ts` — NEW Playwright spec:
  strata-button variant preserved in slot; native button computed style equals
  resolved `--strata-color-action-primary`/radius tokens; disabled opacity/cursor;
  `:focus-visible` rule present; multi-action wrap at 260 px.

## Validation (real results)

- `pnpm check`: PASS — audit, prettier, lint, typecheck, **1131 unit tests**,
  build, build:catalog, verify:packages.
- `pnpm test:visual`: **495/496** — the single failure (`icon-button preview`,
  preview element not attaching) is unrelated flake; rerun isolated: PASS 2/2.
- `pnpm test:a11y`: PASS.
- New spec `editor-frame-actions.spec.ts`: 3/3 PASS (Chromium).
- axe coverage for `editor-frame` (light+dark): PASS inside the suite.

Final SHA: `8365e11` (pushed to `origin/improvements`).
