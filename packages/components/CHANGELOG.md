# @strata-design-system/components

## 0.2.0-next.5

### Minor Changes

- e5ca09c: Editorial refinement (see `docs/adr/0001-editorial-refinement.md`):

  - Warm ink-on-paper neutrals and an enabled accent ink (links, focus, selection).
  - Radius scale `0 / 2 / 4 / 8 / 12 px`, growing with physical size.
  - Paper shadows (`--strata-shadow-popover|modal`) for floating layers only; resting elevation stays 0.
  - Display type tier (`--strata-type-display-large|medium`) for article titles.
  - Motion tokens (`--strata-ease-*`) and `prefers-reduced-motion` collapse of `--strata-motion-*`.
  - `STRATA_SCALE_LAW` radii updated; new `STRATA_FLOATING_LAYERS` export.

### Patch Changes

- Updated dependencies [e5ca09c]
  - @strata-design-system/tokens@0.2.0-next.5
  - @strata-design-system/core@0.2.0-next.5

## 0.2.0-next.4

### Patch Changes

- 189bca3: `strata-app-shell`: el skip link pasa dentro del landmark `banner` (header)
  para que axe `region` no lo reporte como contenido fuera de landmarks.
  - @strata-design-system/tokens@0.2.0-next.4
  - @strata-design-system/core@0.2.0-next.4

## 0.2.0-next.3

### Minor Changes

- 8577093: feat: feedback de la primera adopción real (MamayaWiki) — i18n, SSR, CSP, layout y formularios

  Nuevos componentes (maturity beta, SSR-first, light DOM):

  - `strata-app-shell`: shell de aplicación con landmarks (banner/navigation/main), skip link, sidebar colapsable en drawer <900 px (`collapsible="auto|never"`), token `--strata-layout-sidebar-width`. Resuelve el apilado móvil (VIS-01).
  - `strata-page-header`: encabezado de página con `<h1>` real (`level` 1–6), slots `breadcrumb`/`meta`/`actions`, sin regla duplicada.
  - `strata-auth-card`: tarjeta de acceso centrada con `<h1>`, descripción y acciones.
  - `strata-filter-bar` `mode="form"`: barra de filtros GET declarativa — `<form method="get">` en light DOM con controles STRATA, funciona sin JS y serializa a URL compartible.
  - `strata-dirty-guard`: guarda de cambios sin guardar — `data-strata-dirty-guard` (o atributo `strata-dirty-guard`) en `<form>` marca `data-dirty`, activa `beforeunload` solo con cambios, limpia en submit/reset; escucha `strata-input`/`strata-change` y eventos nativos; sin estado persistido.

  Internacionalización (STR-REQ-09): diccionario `en`/`es` integrado en `@strata-design-system/core` (`strataT`, `strataLangFor`, `registerStrataI18n`); `lang` del elemento/ancestro decide, fallback `en`; los atributos del host siempre ganan. Todos los textos internos (labels por defecto, aria-labels, mensajes de validación, overlays) pasan por el diccionario. Guarda `test/i18n-literals.test.ts` contra literales nuevos.

  Semántica y SSR:

  - `strata-breadcrumb`: acepta `<ol><li><a>` en light DOM como fuente de verdad (legible antes de `strata.js`), `items` como alternativa, `aria-current="page"` en el último ítem.
  - `strata-section-header`: `<h2>`–`<h6>` nativos según `level`, `count` como insignia sin chevrón, variante `bare` sin regla.
  - `strata-list-item`: rol válido (`div role="listitem"`), `highlight` envuelve el término en `<mark>` (texto seguro) — cubre excerpts de búsqueda.
  - `strata-select`: `appearance:none` + `carbon:chevron-down` con tokens (sin flecha nativa).
  - `strata-empty-state`: `align="start"` y variante `inline"`.
  - `strata-search-field`: `density="compact"` para barras superiores.

  **Behavior change:**

  - Los propiedades `label`-family de varios componentes ahora defaultean a `""` y resuelven el texto anterior vía diccionario en render; hosts que fijaban el atributo no se afectan.
  - `strata-section-header` renderiza `<hN>` real en vez de `div role="heading"`; `aria-level` ya no existe.
  - `strata-list-item` ya no es `<article>`; es `<div role="listitem">`.

  CSP estricta (STR-REQ-15): ningún componente fija el atributo `style` desde la plantilla — valores dinámicos vía `styleMap`/CSSOM (`element.style.setProperty`), que la CSP no bloquea. `style-src-attr 'unsafe-inline'` ya no es necesario (ver integrations/aspnet/README).

### Patch Changes

- Updated dependencies [8577093]
  - @strata-design-system/tokens@0.2.0-next.3
  - @strata-design-system/core@0.2.0-next.3

## 0.2.0-next.2

### Minor Changes

- 3dad2db: Add native HTML form association (`formAssociated = true` and `ElementInternals`) across all eleven form controls (`TextField`, `SearchField`, `NumberField`, `DateField`, `Select`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Slider`, `FileUpload`) and `strata-button` (`type="submit|reset"` via `form.requestSubmit(submitter)` / `form.reset()`). (`strata-textarea` arrived later, see `ssr-form-components`.)

  - Form controls now participate in `FormData` (including `FormData` file entries for `FileUpload`), expose `form`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()`, and `setCustomValidity()`, implement `formResetCallback`, `formDisabledCallback`, and `formStateRestoreCallback`, and render native constraint validation errors in their accessible `role="alert"` error zone.
  - `strata-button` adds `name`, `value`, `form`, `formaction`, `formmethod`, `formenctype`, `formtarget`, and `formnovalidate`, submits or resets its associated `<form>` without double-submitting, and blocks submission when `disabled`, `loading`, or form-disabled.
  - Fixed-group minor release: note that `strata-checkbox`, `strata-switch`, `strata-radio`, and `strata-radio-group` now enforce single-selection / reset defaults captured on connect.

- f3fde4c: feat(components): SSR-oriented components — textarea, empty-state, description-list, fieldset/form-row/form-actions, button confirm, DataTable light DOM

  New components (all slot/light-DOM friendly and readable before `strata.js`
  upgrades them, catalog maturity Beta):

  - `strata-textarea`: form-associated multiline field (rows, resize,
    counter with aria-live=polite, hint, error/error-message, spellcheck,
    autocomplete); newlines preserved in value and FormData.
  - `strata-empty-state`: optional carbon:* icon, title, description and
    actions slots; default/compact variants; no live region.
  - `strata-description-list`: native dl/dt/dd ficha from server-rendered
    rows; horizontal from 720px, stacked on mobile; empty values show an
    accessible em dash.
  - `strata-fieldset` (real fieldset/legend, disabled propagates to descendant
    form-associated controls), `strata-form-row` (1–3 responsive columns) and
    `strata-form-actions` (consistent action order on mobile).

  Changed:

  - `strata-button`: `confirm-title` / `confirm-message` / `confirm-label`
    open an accessible strata-modal before submitting (requestSubmit with the
    original submitter; formnovalidate, name/value preserved; no double
    submit; no window.confirm).
  - `strata-data-table`: a server-rendered light-DOM `<table>` is slotted and
    wins over columns/rows props; styled via light-DOM DataTable.css.
  - All form controls now bind the kebab-case `error-message` attribute
    (previously the attribute was `errormessage`, so Razor ModelState bindings
    did not work).

  **Behavior change:** the reflected attribute of the `errorMessage` property
  is now `error-message` instead of `errormessage`. Markup or JS that set
  `errormessage="…"` must switch to `error-message="…"`. (0.x prerelease, but
  worth flagging: this is what makes Razor `@ModelState` bindings work.)

- 588d8b8: feat(theme): write strata-theme cookie alongside localStorage for SSR/Razor zero-FOUC

  setStrataTheme and getStrataTheme in @strata-design-system/core now read and
  write a strata-theme cookie (SameSite=Lax; Path=/; Max-Age=1year) alongside
  localStorage. An ASP.NET Razor server can read the cookie on the next request
  and render data-theme on html before first paint with zero FOUC and no inline script.

  - setStrataTheme("dark"|"light") writes both cookie and localStorage.
  - setStrataTheme("auto") deletes both so the server omits data-theme and
    prefers-color-scheme applies.
  - getStrataTheme() now checks in priority: data-theme attr, cookie,
    localStorage, prefers-color-scheme.
  - StrataTheme type now includes "auto" as a valid value.
  - strata-theme-toggle delegates to setStrataTheme/getStrataTheme from core.

### Patch Changes

- 8c75737: Raise `engines.node` to `>=20` (Node 18 is end-of-life) and drop the unused `dist/` copy step from the `prose` build.
- Updated dependencies [3dad2db]
- Updated dependencies [8c75737]
- Updated dependencies [f3fde4c]
- Updated dependencies [588d8b8]
  - @strata-design-system/tokens@0.2.0-next.2
  - @strata-design-system/core@0.2.0-next.2

## 0.2.0-next.1

### Patch Changes

- 643439e: Primer publish vía trusted publishing (OIDC)
- Updated dependencies [643439e]
  - @strata-design-system/tokens@0.2.0-next.1
  - @strata-design-system/core@0.2.0-next.1

## 0.2.0-next.0

### Minor Changes

- fb8db22: First public release of the STRATA design system packages (`0.1.0`).

  - `@strata-design-system/tokens` — design tokens: colors, spacing, typography as CSS custom properties and JSON.
  - `@strata-design-system/core` — core utilities and theme helpers.
  - `@strata-design-system/components` — STRATA web components (button, carousel, slideshow, sticky, and 40+ more).
  - `@strata-design-system/prose` — platform-agnostic editorial prose styles on STRATA tokens.

  Published under the `@strata` scope on npm. See `docs/RELEASING.md` for the release policy.

### Patch Changes

- Updated dependencies [fb8db22]
  - @strata-design-system/tokens@0.2.0-next.0
  - @strata-design-system/core@0.2.0-next.0

## 0.1.0

### Added

- Add `strata-sticky`, a native sticky-positioning component with viewport offsets, scroll threshold, responsive activation, show-on-up behavior and a typed state-change event.
- Add `strata-carousel` for responsive multi-item horizontal browsing and `strata-slideshow` for single-slide editorial presentations. Both expose keyboard navigation, optional autoplay, reduced-motion handling and typed change events.

### Breaking changes

- Replace the former combined media-navigation API with `strata-carousel` for multi-item tracks or `strata-slideshow` for one active slide.

### Migration guide

The previous combined media-navigation API is removed. Migrate as follows:

- Multi-item horizontal browsing (carousels, galleries, item tracks) → `<strata-carousel>`. It exposes keyboard navigation, optional autoplay, reduced-motion handling and typed `strata-change` events.
- Single active slide (hero slideshows, editorial presentations) → `<strata-slideshow>`. Same navigation and motion safeguards, one slide active at a time.
- If you were using the former combined media-navigation component, replace it with `<strata-carousel>` (multiple items) or `<strata-slideshow>` (single slide) and update any event listeners to the typed `strata-change` event.

## 5.0.0

### Major Changes

- dbc98b9: Add default monochrome image treatment and theme-aware image presentation to Card and Overlay. The catalog now combines the editorial preview and property playground, with compact state presets and a persistent properties popover.

### Patch Changes

- 600f162: Harden public URL handling and browser test reliability. `strata-card`, `strata-overlay` and `strata-button` now route link props through the shared `safeHref` sanitizer used by the rest of the library, so `javascript:` and other unsafe schemes can no longer reach `href` attributes; `strata-overlay` also quotes its `background-image` URL so `feature-image` cannot break out of the inline style declaration. Playwright screenshot coverage now asserts rendered DOM instead of a PNG byte-size threshold that sparse previews could not satisfy, and component navigation uses `domcontentloaded` to avoid `load`-event timeouts.
  - @strata-design-system/tokens@5.0.0
  - @strata-design-system/core@5.0.0

## 4.1.0

### Minor Changes

- e5abcd9: Complete source-parity behavior for Card, Overlay and Grille, including responsive media widths, font-group and theme-aware overlay treatments, stable grille layout recalculation, and larger catalog variant examples.

### Patch Changes

- @strata-design-system/tokens@4.1.0
- @strata-design-system/core@4.1.0

## 4.0.0

### Major Changes

- fc45c07: Consolidate Snackbar into Alert with inline and snackbar modes, optional manual dismissal, timed dismissal, and placement. Remove the standalone `strata-snackbar` element and migrate consumers to `strata-alert mode="snackbar"`.

### Patch Changes

- @strata-design-system/tokens@4.0.0
- @strata-design-system/core@4.0.0

## Unreleased

### Breaking changes

- Consolidate Snackbar into Alert and remove the standalone `strata-snackbar` custom element. Migrate to `strata-alert mode="snackbar"`; Alert now supports optional close, duration, placement, and a shared `strata-dismiss` event.

## 3.1.0

### Minor Changes

- afa46e6: Accessibility and interaction fixes found by the component audit.

  - `strata-comment`: the role badge attribute is now `role-label` (the `role` attribute is the global ARIA role and produced invalid values such as `role="Autor"`). The `role` property is unchanged; set `el.role` or use `role-label` in markup.
  - `strata-filter-bar`: the chip group moved from `<ul role="group">` to a wrapping `role="group"` container so `<li>` children keep valid list semantics (axe `listitem`).
  - `strata-ticker`: the scrollable list is now keyboard-focusable (`tabindex="0"`, axe `scrollable-region-focusable`).
  - `strata-data-table`: replaced the unusable slotted `<thead>/<tbody>` API with `columns`/`rows` props (JSON or pipe-delimited).
  - `strata-file-upload`: emits `strata-change`, lists selected files and supports drag & drop.
  - Overlays (`dialog`, `modal`, `drawer`, `bottom-sheet`, `popover`): Escape handling, focus management and accessible-name fallbacks.
  - `strata-text-field`: label association and error semantics; `strata-breadcrumb`, `strata-menu`, `strata-pagination`, `strata-tooltip`, `strata-tab`, `strata-menu-item`, `strata-accordion-item` interaction fixes.

- 1e9f452: Component coverage, accessibility and CI hardening.

  - New parametrized unit test mounts all 48 catalog components and asserts registration, render and accessible names for interactive content.
  - New Playwright spec runs axe per component and theme (light/dark), failing on `critical` and `serious` violations; fragment exceptions (`tab`, `menu-item`, `list-item`) are documented in the spec.
  - New `toHaveScreenshot` checks per component and theme. Baselines are generated locally under `packages/testing/visual/components.spec.ts-snapshots/` and are gitignored — no images are tracked in the repository.
  - `strata-tab` no longer emits `aria-controls` (IDREFs cannot cross Shadow DOM boundaries); `strata-progress` exposes an accessible name via a new `label` property.
  - `ThemeToggle`, `Card`, `Progress`, `Skeleton` and `Divider` tolerate missing `localStorage`/`matchMedia`/`ResizeObserver` and zero-intrinsic-width hosts no longer collapse inside flex containers.
  - CI installs with `--frozen-lockfile`.
  - `docs/AUDIT.md` consolidates the three overlapping audit documents; placeholder `docs/components` and `docs/patterns` removed; `@strata-design-system/core` gains README and LICENSE.

- 49a4d73: Add 16 editorial components for news and wiki sites (meta, tag-list, section-header, author-box, share, comment, comment-thread, article-header, entry, quote, ticker, filter-bar, index-list, ranked-list, gallery, page-layout), taxonomy hue tokens (`tagHue`, `data-tag-hues="mono"` opt-out), a `hue`/`href` API on `strata-tag`, and editorial prose styles (cite, drop cap, mark, zebra tables).

  Also adds nine article-navigation components for wiki pages: toc (scroll-spy, list/rail), reading-time, reading-progress, back-to-top, cite, references, hatnote, article-nav, heading-anchors.

- 5bed575: Reading layer: typography tokens, serif content text and the `strata-prose` wrapper.

  - `tokens.json → typography` now emits `--strata-type-<name>` font shorthand fragments and `-tracking` vars; the 48/36/30 px display scale is removed (LaTeX-style modest titles) and a `reading-*` scale (14/21 body, ~1.5 leading) is added.
  - All literal `font:`/`font-family` declarations in components now compose the three role families (`serif` reading, `sans` chrome, `mono` data) — enforced by a new `fonts.test.ts` contract.
  - Content components (Card title/excerpt, Alert, Accordion panel, Modal body, DataTable text cells) render reading text in serif; chrome stays sans.
  - New `strata-prose` element adds the `.strata-prose` class so `@strata-design-system/prose/prose.css` styles slotted long-form content; the catalog gains a prose demo page (article, table, quote, code, footnotes).
  - `prose.css` now uses `reading-body` tokens, a 70 `ch` measure, and system colors (`CanvasText`/`GrayText`) for print instead of raw hex.

- 81b47a8: Status colors are never the sole signal, plus an opt-in strict-monochrome mode.

  - `strata-badge` status tones now render a distinct Carbon icon; `strata-text-field` gains `error`/`errorMessage` with `aria-invalid`, `aria-describedby`, a `role="alert"` message and an icon.
  - New `status.test.ts` proves Alert, Badge and error fields carry non-chromatic cues.
  - `tokens.json` adds `strictMonochrome` (default `false`) and `monochromeStatus`: when enabled, `build-css.mjs` emits grayscale status colors that still pass WCAG AA 4.5:1 (verified by `strict-monochrome.test.ts`).
  - Docs: `COLOR.md` and `DESIGN-LAWS.md` state the never-color-alone contract.

### Patch Changes

- 2460c33: Physical-form law enforcement and dead elevation cleanup.

  - Squared the pill/circle radii outside the allowlist: switch track, content navigation buttons and counter, overlay category chip, theme toggle, modal close button and scrollbar thumb now use `--strata-radius-*` (0–2 px). Kept circular only where geometry requires it — switch thumb, pagination dots, spinners/ripple, avatars — via an explicit allowlist in `design-rules.mjs`.
  - Removed all dead `--strata-elevation-*`/`--strata-component-elevation` references (Button, Card, Dialog, Surface, StrataBase); `box-shadow` is now lint-forbidden except `none`.

- 1ca6e99: Release metadata alignment (no runtime changes):

  - `.changeset/config.json` now groups the four publishable packages (`@strata-design-system/tokens`, `@strata-design-system/core`, `@strata-design-system/components`, `@strata-design-system/prose`) as `fixed` so they version together, and sets `privatePackages.version: false` so private workspace packages are never bumped by Changesets.
  - `publishConfig.access: "public"` added to all publishable packages; `files`, `exports`, `types` and `sideEffects` audited (`pnpm pack` tarballs verified clean).
  - Root `CHANGELOG.md` is now an index pointing to per-package changelogs; policy documented in `docs/RELEASING.md`.
  - `@strata/integration-mediawiki` build emits `dist/Strata/` with `skin.json` version injected from `package.json` (source `skin.json` aligned to 1.1.0, real repo URL and author).

- 6a942ce: Repository hygiene: root MIT LICENSE, `license` fields on all manifests, `pnpm.onlyBuiltDependencies` for esbuild, and refreshed README / IMPLEMENTATION-REPORT / ARCHITECTURE docs for the apps/packages/integrations/tooling layout.
- Updated dependencies [1e9f452]
- Updated dependencies [49a4d73]
- Updated dependencies [5bed575]
- Updated dependencies [1ca6e99]
- Updated dependencies [6a942ce]
- Updated dependencies [81b47a8]
  - @strata-design-system/core@3.1.0
  - @strata-design-system/tokens@3.1.0

## 3.0.0

### Major Changes

- f4c602e: Replace elevation with the LaTeX filete law.

  - Scale tokens now cap radius at 0–2 px, restrict borders to 0/0.5/1 px filetes, and set every `--strata-elevation-*` to `none` — separation comes from hairlines, whitespace and tonal surfaces.
  - `assertStrataScaleLaw` and both token validators enforce the new contract; the design-rule lint now rejects border widths above 1 px (focus/spinner `currentColor` borders exempt).
  - Hardcoded 2–4 px borders in Modal, ThemeToggle, Accordion and DataTable were migrated to border tokens.

- b3695eb: Replace the seven-color spectrum with a grayscale-first color contract.

  - Remove the `spectrum` token group and the `status-info|caution|context|special` semantic tokens. Only `status-error`, `status-warning` and `status-success` remain, deliberately desaturated.
  - Align the monochrome ramp with the editorial CV ink scale (ink `#111111`, mid `#333333`, soft `#666666`, pale `#999999`, divisor `#CCCCCC`) and mirror it for dark surfaces.
  - Add an optional single `accent` (link/focus) that ships disabled; enabling it emits `--strata-color-accent-*` variables.
  - Validators now enforce a WCAG AA contrast contract (text ≥ 4.5:1, focus ≥ 3:1) instead of the spectrum contract.
  - `strata-badge` tones change from the spectrum names to `neutral | error | warning | success | info`; `strata-alert` gains a per-tone Carbon icon and uses the status tokens. `strata-progress` and `strata-switch` use `action-primary` instead of spectrum colors.

- 73ae47f: Bundle only the Carbon icons STRATA actually uses.

  - `iconify.ts` now registers the explicit allowlist in `src/carbon-icons.json` (~15 icons, ~4 KB) instead of the full `@iconify-json/carbon` collection (~1.2 MB). Catalog JS drops from ~1.48 MB to ~294 kB (gzip ~392 kB → ~72 kB).
  - Dynamic icon props (`strata-button[icon]`, `strata-icon-button[icon]`, `strata-menu-item[icon]`) still accept any `carbon:*` name, but consumers must register extra icons at runtime via `addIcon`/`addCollection` from `iconify-icon`.
  - `icon-rules.mjs` now fails if a component references a `carbon:*` icon missing from the bundled allowlist.

### Minor Changes

- 86d9456: Load fonts from Google Fonts instead of bundling them.

  - Remove `@fontsource/*` dependencies; `styles.css` no longer embeds fonts, so `@strata-design-system/components` drops ~1.4 MB of base64 `woff` data.
  - Add `--strata-font-serif` (Source Serif 4) for reading text; sans stays the UI family and mono is reserved for tags and data.
  - Add `@strata-design-system/tokens/fonts.css` and a `fontsUrl` token as the single source for the Google Fonts URL. Consumers must import `fonts.css` or add the `<link>` themselves.
  - Token validator now enforces the Google Fonts contract.

- 4a25a52: Assign type families by role, aligned with the LaTeX CV reference.

  - `global.css` and the catalog now set Source Serif 4 as the reading/body base; sans remains the interface family for `StrataBase`, buttons, forms, menus and navigation chrome.
  - Monospace (Source Code Pro) now covers tags, badges, breadcrumbs, pagination, stepper/number values and `DataTable` `.numeric` cells.
  - `editorial.measure` tightened to 560 px (~65–75 characters) and body line-heights adjusted toward LaTeX metrics; see `docs/foundations/TYPOGRAPHY.md`.

### Patch Changes

- 14acb1b: Fix typecheck, token resolution and Playwright setup.

  - Emit declaration files for `@strata-design-system/components` via vite-plugin-dts.
  - Standardize gray token naming and add missing semantic tokens (`actionPrimary`, `surfaceDefault`, `surfaceSubtle`).
  - Correct component export map and legacy bridge imports.
  - Remove dead root `.storybook` directory.
  - Add component unit tests and establish visual regression baselines.

- 9aca5f6: Stabilize the workspace catalog and package publish metadata.

  - Include `catalog/` in the pnpm workspace so `@strata/catalog` builds, lints and previews like every other package.
  - Cover all 48 canonical components in the catalog registry, including typed property controls and composed slot previews.
  - Update controls on `input` so the preview reacts while typing.
  - Serve the built catalog with `vite preview` in Playwright to remove dev-server cold-start flakiness.
  - Add a `./styles.css` export to `@strata-design-system/components` and an export map + `files` allowlist to `@strata-design-system/core`.
  - Upgrade `vitest` to 4.x to resolve critical `tinypool` advisories.

- Updated dependencies [f4c602e]
- Updated dependencies [86d9456]
- Updated dependencies [b3695eb]
- Updated dependencies [14acb1b]
- Updated dependencies [9aca5f6]
- Updated dependencies [4a25a52]
  - @strata-design-system/tokens@3.0.0
  - @strata-design-system/core@3.0.0
