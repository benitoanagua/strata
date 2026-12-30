# @strata-design-system/tokens

## 0.3.0-beta.1

### Patch Changes

- 53b104a: Semantic status badges become solid chips while taxonomy badges stay tinted. `tokens.json` adds two roles per status — `status<Status>Solid` (the filled chip background) and `status<Status>OnSolid` (the contrast-paired ink, validator-enforced ≥ 4.5:1 in both themes) — and `feedback-styles.ts` exposes them as `--strata-feedback-solid` / `--strata-feedback-on-solid`. `strata-badge` tones `error`, `warning`, `success` and `info` now render the solid fill with the on-solid ink and a whisper of on-solid edge, clearly distinct from `hue` category chips, which keep the discrete `--strata-tag-*` tint/ink treatment. Pressed interactive badges keep their channel surface and draw the selection edge with the channel accent (on-solid ink for tones, status strong / tag ink otherwise). Alert, MessageBar and NotificationItem keep the tinted notice-surface roles — a panel is a surface, a badge is a chip.
- fcdb9ed: Chromatic identity refinement: widen the Sand surface steps for perceptible tonal hierarchy (default sand.3, raised sand.4, hover sand.5) and make `surfaceSelected` an accent-tinted Teal surface (teal.4 / tealDark.4) so selected navigation, tabs, options and rows carry the interaction identity in both themes.
- f0e5fa1: Tokens de altura de control por tamaño (`--strata-control-height-small|medium|large` = 32/40/48 px) usados en Button, IconButton, CloseButton, TextField, NumberField, Select, DateField, SearchField, FileUpload (zona de botón), ThemeToggle y Tab. Todos los controles de un mismo tamaño miden la misma altura.
- 1a22172: Shift the light neutral ramp from warm sepia toward clean ivory paper. `surfacePage`/`surfaceDefault` move `#FAF8F3` → `#FBFAF6`, `surfaceRaised` `#F3F0E8` → `#F4F2EC`, `surfaceSubtle` `#EEEAE0` → `#F0EEE8`, `surfaceHover` `#E8E3D7` → `#EAE7DE`, `surfaceSelected` `#DDD7C8` → `#E2DED4` and `borderSubtle` `#CFC9BB` → `#D2CDC1`; the light end of the `monochrome` ramp (`white`, `gray50`–`gray300`) and the `monochromeStatus` light backgrounds follow the same desaturation. Ink, mid and dark grays are unchanged, the dark theme is untouched, and the contrast/monotone validators still pass — the family keeps its single warm hue at lower chroma.
- 6e9f0e5: Expand the functional color system into a centralized semantic palette. `tokens.json` now defines a five-role family per status — foreground, `Background`, `Border`, `Accent` and `Strong` — for `error`, `warning`, `success` and the new `statusInfo`, with independently designed light and dark values; `monochromeStatus` covers every role so `strictMonochrome` keeps working. Token validators now enforce the full contrast contract (text roles ≥4.5:1 on all surfaces and their own tint, accent ≥3:1, border ≥2:1).

  In components, `feedback-styles.ts` now resolves each tone (`neutral`, `info`, `success`, `warning`, `error`) to `--strata-feedback-fg/bg/border/accent/strong`, and Alert, MessageBar, Badge and NotificationItem consume those shared variables instead of per-component `color-mix` palettes. Alert gains a `neutral` tone, keeps its semantic tint in snackbar mode (previously reset to a neutral surface), and `info` is now chromatic rather than monochrome. Badge keeps taxonomy hues strictly separate from status tones. Diff rows, ReviewChecklist marks, Correction and EditorFrame filetes now use the `-background`/`-accent` roles, and Button semantic colors use `-strong` fills and `-accent` outlines. Also fixes five components referencing the never-emitted `--strata-color-border` variable.

- b8cf964: Semantic color hardening: new `overlay`/`overlay-foreground` roles replace the last monochrome alias consumers (scrims, inverse ink, skeleton/progress tracks); the `gray*` monochrome ramp is retired while `black`/`white` remain as deprecated compatibility aliases. New `zIndex` token scale publishes `--strata-z-*` layer variables; floating components (sticky, progress, modal, drawer, message bar, popovers, alerts, drag overlays) now consume them instead of literal z-index values. Token validation now enforces required semantic roles, overlay contrast and z-layer ordering.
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

- 1948202: Visual refinement: `borderStrong` moves to sand.10/sandDark.10 so control boundaries meet ~3:1 contrast (validator-enforced); new `textDisabled` semantic role fixes previously unresolved `--strata-color-text-disabled` consumers; form fields, selects, copy fields, steppers, filter selects and pagination share `radius-medium` geometry with buttons; text-level links in Provenance, Annotation and RelationshipGraph unify on `accentLink`.

  Follow-up: `surfaceHover` now resolves to a light Teal tint (teal.3/tealDark.3) so hover states share the interaction chromatic language; control heights migrate to `controlHeight` tokens (fields 44px→40px medium, compact 36px→32px small); Button outlined/elevated borders move to `borderStrong`; `strata-provenance` items accept an optional taxonomy `hue` (auto-derived from the relation label) rendered as a marker dot plus inked relation label, with serif titles and row hover.

## 0.2.0-next.5

### Minor Changes

- e5ca09c: Editorial refinement (see `docs/adr/0001-editorial-refinement.md`):

  - Warm ink-on-paper neutrals and an enabled accent ink (links, focus, selection).
  - Radius scale `0 / 2 / 4 / 8 / 12 px`, growing with physical size.
  - Paper shadows (`--strata-shadow-popover|modal`) for floating layers only; resting elevation stays 0.
  - Display type tier (`--strata-type-display-large|medium`) for article titles.
  - Motion tokens (`--strata-ease-*`) and `prefers-reduced-motion` collapse of `--strata-motion-*`.
  - `STRATA_SCALE_LAW` radii updated; new `STRATA_FLOATING_LAYERS` export.

## 0.2.0-next.4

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

## 0.2.0-next.1

### Patch Changes

- 643439e: Primer publish vía trusted publishing (OIDC)

## 0.2.0-next.0

### Minor Changes

- fb8db22: First public release of the STRATA design system packages (`0.1.0`).

  - `@strata-design-system/tokens` — design tokens: colors, spacing, typography as CSS custom properties and JSON.
  - `@strata-design-system/core` — core utilities and theme helpers.
  - `@strata-design-system/components` — STRATA web components (button, carousel, slideshow, sticky, and 40+ more).
  - `@strata-design-system/prose` — platform-agnostic editorial prose styles on STRATA tokens.

  Published under the `@strata` scope on npm. See `docs/RELEASING.md` for the release policy.

## 5.0.0

## 4.1.0

## 4.0.0

## 3.1.0

### Minor Changes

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

- 1ca6e99: Release metadata alignment (no runtime changes):

  - `.changeset/config.json` now groups the four publishable packages (`@strata-design-system/tokens`, `@strata-design-system/core`, `@strata-design-system/components`, `@strata-design-system/prose`) as `fixed` so they version together, and sets `privatePackages.version: false` so private workspace packages are never bumped by Changesets.
  - `publishConfig.access: "public"` added to all publishable packages; `files`, `exports`, `types` and `sideEffects` audited (`pnpm pack` tarballs verified clean).
  - Root `CHANGELOG.md` is now an index pointing to per-package changelogs; policy documented in `docs/RELEASING.md`.
  - `@strata/integration-mediawiki` build emits `dist/Strata/` with `skin.json` version injected from `package.json` (source `skin.json` aligned to 1.1.0, real repo URL and author).

- 6a942ce: Repository hygiene: root MIT LICENSE, `license` fields on all manifests, `pnpm.onlyBuiltDependencies` for esbuild, and refreshed README / IMPLEMENTATION-REPORT / ARCHITECTURE docs for the apps/packages/integrations/tooling layout.

## 3.0.0

### Major Changes

- f4c602e: Replace elevation with the LaTeX filete law.

  - Scale tokens now cap radius at 0–2 px, restrict borders to 0/0.5/1 px filetes, and set every `--strata-elevation-*` to `none` — separation comes from hairlines, whitespace and tonal surfaces.
  - `assertStrataScaleLaw` and both token validators enforce the new contract; the design-rule lint now rejects border widths above 1 px (focus/spinner `currentColor` borders exempt).
  - Hardcoded 2–4 px borders in Modal, ThemeToggle, Carousel, Accordion and DataTable were migrated to border tokens.

- b3695eb: Replace the seven-color spectrum with a grayscale-first color contract.

  - Remove the `spectrum` token group and the `status-info|caution|context|special` semantic tokens. Only `status-error`, `status-warning` and `status-success` remain, deliberately desaturated.
  - Align the monochrome ramp with the editorial CV ink scale (ink `#111111`, mid `#333333`, soft `#666666`, pale `#999999`, divisor `#CCCCCC`) and mirror it for dark surfaces.
  - Add an optional single `accent` (link/focus) that ships disabled; enabling it emits `--strata-color-accent-*` variables.
  - Validators now enforce a WCAG AA contrast contract (text ≥ 4.5:1, focus ≥ 3:1) instead of the spectrum contract.
  - `strata-badge` tones change from the spectrum names to `neutral | error | warning | success | info`; `strata-alert` gains a per-tone Carbon icon and uses the status tokens. `strata-progress` and `strata-switch` use `action-primary` instead of spectrum colors.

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
