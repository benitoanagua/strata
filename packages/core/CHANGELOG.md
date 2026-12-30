# @strata-design-system/core

## 0.3.0-beta.1

### Minor Changes

- d0da5e9: feat: ampliar STRATA para los flujos editoriales y de procedencia de MamayaWiki.

  - Añade `strata-copy-field` para copiar valores completos, con fallback y anuncios accesibles.
  - Añade `strata-timeline` para historial ordenado de versiones y eventos.
  - Añade `strata-diff` para comparación de texto en modos lado a lado y unificado.
  - Añade `strata-provenance` para mostrar fuentes y derivados autorizados.
  - Añade `strata-review-checklist` de solo lectura con criterios y bloqueos calculados por el servidor.
  - Amplía el diccionario integrado `en` / `es` con los textos de estos componentes.

- b340839: refactor(share): `strata-share` pasa a ser una acción genérica de compartir en Core → Actions, sin redes sociales

  **Breaking change:**

  - Eliminadas las redes sociales (`x`, `facebook`, `linkedin`, `whatsapp`, `telegram`, `email`) y las props `networks` y `direction`, junto con la exportación `STRATA_SHARE_NETWORKS`. Share ya no renderiza iconos de proveedores ni construye URLs de difusión.

  **Nueva API:**

  - `mode="link"` (por defecto): copia `url` (o `location.href`) al portapapeles con fallback `execCommand`, confirmación visible y error real.
  - `mode="native"`: usa Web Share API (`navigator.share` con `title`/`text`/`url`) cuando existe; si no, copia el enlace. `AbortError` se ignora en silencio.
  - Props `url`, `title`, `text`, `label`, `tooltip`, `disabled`, `variant` y `size`; el control es un `strata-button` real (hereda hover, focus-visible, active, disabled y loading).
  - Nuevo evento `strata-share` con `detail { mode, method, url, title, text }` (`method`: `clipboard` | `web-share` | `fallback-copy`).
  - Nuevas claves i18n `common.copyLink` y `common.shareFailed` (en/es).

  Share nunca genera enlaces públicos ni modifica permisos: la política de acceso pertenece al consumidor. MamayaWiki usa `mode="link"` de forma exclusiva.

### Patch Changes

- 7c5ab66: `strata-annotation` gains a typed `status` lifecycle (`pending`, `in-review`, `resolved`, `rejected`, `dismissed`; default `pending`, empty string hides the badge) rendered as a `strata-badge` with the matching semantic tone — warning / info / success / error / neutral — and a localized label (new `annotation.status.*` i18n keys in en/es). The state is reported by the host; the component still never creates, resolves or mutates annotations. Added `.strata-stack` to the shared `StrataFoundation.css`: a grid `gap: var(--strata-space-4)` utility for host-composed light-DOM stacks so a section title sits clearly above its content group (e.g. the PageLayout provenance rail).
- 907c021: Improve AppShell responsive navigation, focus handling, localization, and strict-CSP icon delivery.
- 81c50f8: `strata-card`: la región `media` ahora es estrictamente opcional y reactiva — sin contenido asignado no se renderiza ningún contenedor, altura ni placeholder; con media presente se distinguen los estados `loading`, `ready` y `error`, y una imagen que falla muestra un fallback controlado (icono + texto traducido) que nunca aparece en tarjetas sin media. Nueva propiedad `media-ratio` para fijar la proporción del marco (`cover`); `auto` conserva la proporción intrínseca. Las orientaciones (`vertical`, `horizontal`, `horizontal-reverse`, `media-bottom`) se reescribieron con orden explícito y `::slotted`, los medios horizontales recortan a la altura del contenido mediante posicionamiento absoluto e `object-fit: cover`, y el colapso a vertical usa container queries a 40 rem. La variante `elevated` usa el tono `surface-raised` en lugar de sombra (las superficies en reposo no proyectan sombra) y el media hereda radios escalados por `size`. Se añade la clave i18n `card.mediaUnavailable` (en/es) y el icono `carbon:image` al catálogo permitido.
- ddc89ba: `strata-cite` gains editorial citation formats and an optional source preview: `format` (`numeric` default, `superscript`, `author-date` resolved from the References entry), `refs` for grouped markers (`[1, 2, 3]` with one link per source), `locator` for page/section pinpoints, and `preview` for a rich source card on hover/focus via the shared floating layer. `strata-references` entries now accept `author`, `year`/`date`, `title`, `kind` and `description` metadata and expose `entryFor(id)`; back-links cover grouped citations.
- b23709e: Complete Release B with FacetPanel, SearchResult, ContextSwitcher, NotificationItem and AuditEvent.
- 5364bed: `strata-correction` evolves from a discreet notice into an editorial transparency record. The panel gains a recognizable identity — warning `StatusIndicator` mark, stronger title hierarchy, roomier radius and a full subtle border around the warning filete — while staying visually distinct from `strata-alert` (feedback tones + Carbon icons) and `strata-annotation` (border-start lifecycle note). New composition slots `previous`/`corrected` render a labelled before/after record (each side independently optional, neutral typography — never red/green), and `reference` supplies affected-content markup that overrides the `href` convenience prop, which now renders as a labelled footer link instead of wrapping the metadata. A new `date-time` attribute feeds `<time datetime>`. The wrapper is an inline-size container query container: the comparison stacks in narrow hosts and sits side by side at ≥42rem; optional regions collapse entirely when empty. Hosts render one record per correction — history, versioning and permissions stay outside the component.
- 5c4539c: Replace the native visual interfaces of `strata-date-field` and `strata-select` with custom STRATA controls. `strata-date-field` now opens a localized calendar popover (month/year navigation, min/max-disabled days, full keyboard support) instead of the browser date picker, and `strata-select` renders a combobox trigger with a listbox popup (arrow/Home/End/Enter/Space/Escape navigation, disabled-option skipping, Carbon checkmark for the selected option). Public APIs, `StrataFormController` form association, `YYYY-MM-DD` values and `strata-input`/`strata-change` events are unchanged. Core gains the new `field.chooseDate`, `date.*` and `control.select` i18n strings (en/es).
- 66c9f2d: Se añaden claves traducidas (`field.clear`, `control.openCalendar`, `control.previousMonth`, `control.nextMonth`, `control.today`, `field.datePlaceholder`, `control.select`) al diccionario `es` y se añade una prueba de paridad `en`/`es` que falla si falta una clave en `es`. FileUpload y todos los componentes usan ahora el idioma resuelto (`lang`).
- 5c4539c: `strata-search-field` replaces the browser-native search cancel control with
  a STRATA clear button (`carbon:close`, `type="button"`, localized
  `field.clearSearch` aria-label). The button appears only when the field has a
  value; activating it clears the value, syncs form-associated state and
  validation, emits `strata-input` and `strata-change`, returns focus to the
  input and never submits the parent form. WebKit search decorations
  (`::-webkit-search-cancel-button` and friends) are suppressed via
  `appearance: none`. New i18n key `field.clearSearch` (en/es) in core.
- 3002409: `strata-diff` now runs a real Myers/LCS comparator (`utils/diff.ts`) instead of rendering two static panes: `old`/`new` produce unified hunks with configurable `context`, per-line or per-word `granularity`, insertions/deletions/modifications, a change summary (`diff.summary` i18n keys, en+es), large-input guard (`DIFF_MAX_LINES`) and empty/identical/unicode handling. `mode="side-by-side"` pairs rows; `granularity="none"` keeps the historical two-pane rendering.
- 7b69141: Add the canonical three-profile distribution model (wiki, media and extra), classify the 12 catalog Extras under individual entrypoints, and keep the root entrypoint backwards compatible. The Wiki profile no longer registers the redundant ContextSwitcher wrapper; consumers should use Select or host-owned context patterns. Also add localized upload-progress and audit metadata labels.
- Updated dependencies [53b104a]
- Updated dependencies [fcdb9ed]
- Updated dependencies [f0e5fa1]
- Updated dependencies [1a22172]
- Updated dependencies [6e9f0e5]
- Updated dependencies [b8cf964]
- Updated dependencies [b340839]
- Updated dependencies [1948202]
  - @strata-design-system/tokens@0.3.0-beta.1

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

## 0.2.0-next.4

### Patch Changes

- @strata-design-system/tokens@0.2.0-next.4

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

## 0.2.0-next.1

### Patch Changes

- 643439e: Primer publish vía trusted publishing (OIDC)
- Updated dependencies [643439e]
  - @strata-design-system/tokens@0.2.0-next.1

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

## 5.0.0

### Patch Changes

- @strata-design-system/tokens@5.0.0

## 4.1.0

### Patch Changes

- @strata-design-system/tokens@4.1.0

## 4.0.0

### Patch Changes

- @strata-design-system/tokens@4.0.0

## 3.1.0

### Minor Changes

- 1e9f452: Component coverage, accessibility and CI hardening.

  - New parametrized unit test mounts all 48 catalog components and asserts registration, render and accessible names for interactive content.
  - New Playwright spec runs axe per component and theme (light/dark), failing on `critical` and `serious` violations; fragment exceptions (`tab`, `menu-item`, `list-item`) are documented in the spec.
  - New `toHaveScreenshot` checks per component and theme. Baselines are generated locally under `packages/testing/visual/components.spec.ts-snapshots/` and are gitignored — no images are tracked in the repository.
  - `strata-tab` no longer emits `aria-controls` (IDREFs cannot cross Shadow DOM boundaries); `strata-progress` exposes an accessible name via a new `label` property.
  - `ThemeToggle`, `Carousel`, `Card`, `Progress`, `Skeleton` and `Divider` tolerate missing `localStorage`/`matchMedia`/`ResizeObserver` and zero-intrinsic-width hosts no longer collapse inside flex containers.
  - CI installs with `--frozen-lockfile`.
  - `docs/AUDIT.md` consolidates the three overlapping audit documents; placeholder `docs/components` and `docs/patterns` removed; `@strata-design-system/core` gains README and LICENSE.

### Patch Changes

- 1ca6e99: Release metadata alignment (no runtime changes):

  - `.changeset/config.json` now groups the four publishable packages (`@strata-design-system/tokens`, `@strata-design-system/core`, `@strata-design-system/components`, `@strata-design-system/prose`) as `fixed` so they version together, and sets `privatePackages.version: false` so private workspace packages are never bumped by Changesets.
  - `publishConfig.access: "public"` added to all publishable packages; `files`, `exports`, `types` and `sideEffects` audited (`pnpm pack` tarballs verified clean).
  - Root `CHANGELOG.md` is now an index pointing to per-package changelogs; policy documented in `docs/RELEASING.md`.
  - `@strata/integration-mediawiki` build emits `dist/Strata/` with `skin.json` version injected from `package.json` (source `skin.json` aligned to 1.1.0, real repo URL and author).

- 6a942ce: Repository hygiene: root MIT LICENSE, `license` fields on all manifests, `pnpm.onlyBuiltDependencies` for esbuild, and refreshed README / IMPLEMENTATION-REPORT / ARCHITECTURE docs for the apps/packages/integrations/tooling layout.
- Updated dependencies [49a4d73]
- Updated dependencies [5bed575]
- Updated dependencies [1ca6e99]
- Updated dependencies [6a942ce]
- Updated dependencies [81b47a8]
  - @strata-design-system/tokens@3.1.0

## 3.0.0

### Major Changes

- f4c602e: Replace elevation with the LaTeX filete law.

  - Scale tokens now cap radius at 0–2 px, restrict borders to 0/0.5/1 px filetes, and set every `--strata-elevation-*` to `none` — separation comes from hairlines, whitespace and tonal surfaces.
  - `assertStrataScaleLaw` and both token validators enforce the new contract; the design-rule lint now rejects border widths above 1 px (focus/spinner `currentColor` borders exempt).
  - Hardcoded 2–4 px borders in Modal, ThemeToggle, Carousel, Accordion and DataTable were migrated to border tokens.

### Patch Changes

- b3695eb: Replace the seven-color spectrum with a grayscale-first color contract.

  - Remove the `spectrum` token group and the `status-info|caution|context|special` semantic tokens. Only `status-error`, `status-warning` and `status-success` remain, deliberately desaturated.
  - Align the monochrome ramp with the editorial CV ink scale (ink `#111111`, mid `#333333`, soft `#666666`, pale `#999999`, divisor `#CCCCCC`) and mirror it for dark surfaces.
  - Add an optional single `accent` (link/focus) that ships disabled; enabling it emits `--strata-color-accent-*` variables.
  - Validators now enforce a WCAG AA contrast contract (text ≥ 4.5:1, focus ≥ 3:1) instead of the spectrum contract.
  - `strata-badge` tones change from the spectrum names to `neutral | error | warning | success | info`; `strata-alert` gains a per-tone Carbon icon and uses the status tokens. `strata-progress` and `strata-switch` use `action-primary` instead of spectrum colors.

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
- Updated dependencies [4a25a52]
  - @strata-design-system/tokens@3.0.0
