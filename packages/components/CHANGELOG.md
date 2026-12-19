# @strata-design-system/components

## 0.2.0-next.6

### Minor Changes

- 731d5db: Add server-driven cursor pagination and safe text highlighting to Entry.
- 8dcdb73: Add annotation, upload queue presentation and accessible relationship list components.
- b23709e: Complete Release B with FacetPanel, SearchResult, ContextSwitcher, NotificationItem and AuditEvent.
- 02e8b40: Enhance `strata-data-table` with configurable presentation and responsive modes.

  - New variant attributes (reflected, styling both the prop renderer and
    slotted SSR tables): `size` (`small`/`default`/`large` density via CSS
    variables), `striped`, `hover` (pointer devices only), `divider`
    (row separators, on by default), `vertical-align`
    (`top`/`middle`/`bottom`) and `responsive` (`scroll`/`stack`/`auto`).
  - `responsive="stack"` collapses rows into labelled cards below 40rem;
    `auto` uses container queries on the table's own width and falls back
    to horizontal scrolling. Prop-rendered cells carry `data-label`
    automatically; slotted tables add it per `<td>`.
  - New props: `caption` (real `<caption>`), `footer` (`<tfoot>` rows) and
    extended column JSON (`align`, `width` — sanitized `<col>` widths,
    `truncate` — ellipsis with `title` fallback, `nowrap`). Headers now
    render `scope="col"`.
  - Row hover moved behind the `hover` variant and respects
    `prefers-reduced-motion`-safe transitions; striped rows and dividers
    use semantic surface/border tokens for light and dark themes.
  - Prop-rendered cells remain plain text (XSS-safe); rich content
    (links, badges, actions) continues through slotted markup.

- d67bfeb: Enhance `strata-description-list` with layout orientations and record
  dividers.

  - New reflected `orientation` property: `horizontal` (default) switches to
    a two-column grid once the component's own container reaches 30rem
    (container queries, not the viewport) and stacks term above value
    below it; `vertical` stacks term above description at every width for
    long editorial values, with record spacing owned by each row wrapper.
  - The host now fills its parent (`width: 100%`) and acts as a CSS
    container, so narrow embeds such as catalog quick-view cards get the
    stacked layout instead of a crushed two-column grid; `overflow-wrap`
    uses `break-word` so badges, links and nested components keep their
    natural width instead of shattering character by character.
  - New reflected `divider` boolean adds hairline separators between
    records using the border-subtle token — under both cells in the
    horizontal grid (column gap collapses so the rule stays contiguous)
    and under the description elsewhere — never after the last record.
  - Terms and values now wrap long unbroken strings (`overflow-wrap`)
    without horizontal overflow; stacked rows gain a small term-to-value
    offset. Empty `<dd>` keeps rendering the accessible em dash, and bare
    `<dt>`/`<dd>` children without a row `<div>` still get vertical
    rhythm.
  - Catalog gains orientation/divider controls, wide quick-view stories
    that make the horizontal and vertical axes visually distinct, and a
    curated long-form example.

- 593d519: Reorganize opt-in Extras and replace `strata-overlay` with `strata-tile`.

  - `strata-tile` is the faithful successor of the removed `strata-overlay`:
    identical structure, styles, API and behavior under the Tile identity
    (recovered from `main`). `strata-overlay`, its types and styles are gone.
  - Extras now contains exactly eight opt-in components: `Tile`,
    `ThemeToggle`, `ViewerSettings`, `Logo`, `Grille`, `Carousel`,
    `Slideshow` and `Card`. Each is importable individually via
    `@strata-design-system/components/extras/<name>`; importing Core
    registers none of them.
  - `AuthCard` returns to Core and is registered by the main entrypoint.
  - Light-DOM Extras (`tile`, `card`, `logo`) adopt their styles through
    constructable stylesheets, so their CSS no longer ships in the core
    stylesheet; shadow-DOM Extras keep their styles in their shadow roots.
  - Type exports for the moved elements remain available from the main
    entrypoint.

- 22d796d: Rework `strata-list` / `strata-list-item` into a compositional collection
  family inspired by UIkit/Material list patterns, distinct from
  `strata-description-list` (properties) — lists represent collections of
  related items.

  - `strata-list-item` gains named slots for four independent regions:
    `leading` (icon, avatar, thumbnail, status), `title`, `description`,
    `meta`, `trailing` (badge, date, counter, chevron) and `actions`
    (buttons, menus). Slots take precedence over the existing `title`,
    `description`, `meta` and `highlight` properties, which remain as
    fallbacks.
  - Rows are now flex compositions: empty regions collapse completely (no
    phantom gaps), content takes the remaining width with natural wrapping,
    and trailing/actions keep intrinsic size inside narrow containers.
  - `href` turns the content region into a real link; the `actions` region
    is laid out outside the anchor so action controls can never trigger row
    navigation. New reflected `disabled` (suppresses the link) and
    `selected` (`aria-current`, selected surface) states.
  - `strata-list` gains an `ordered` property: rows show visual ordinals
    and expose `aria-posinset`/`aria-setsize` to assistive technology.
    Position is recomputed on slot changes, so dynamic inserts and reorders
    stay correct.
  - Catalog gains an `ordered` control, region slot documentation and ten
    curated editorial stories (icons, avatars, badges, metadata, links,
    actions, compact+divided, ordered, long content, disabled/selected).

- d0da5e9: feat: ampliar STRATA para los flujos editoriales y de procedencia de MamayaWiki.

  - Añade `strata-copy-field` para copiar valores completos, con fallback y anuncios accesibles.
  - Añade `strata-timeline` para historial ordenado de versiones y eventos.
  - Añade `strata-diff` para comparación de texto en modos lado a lado y unificado.
  - Añade `strata-provenance` para mostrar fuentes y derivados autorizados.
  - Añade `strata-review-checklist` de solo lectura con criterios y bloqueos calculados por el servidor.
  - Amplía el diccionario integrado `en` / `es` con los textos de estos componentes.

- e5d9b83: Extract shared overlay accessibility primitives for reference-counted body scroll locking, focus restoration, and keyboard focus trapping. Reuse them in Modal and Drawer without changing their public attributes or events. Add regression coverage and document Atomic Design dependency boundaries.
- 3002409: `strata-diff` now runs a real Myers/LCS comparator (`utils/diff.ts`) instead of rendering two static panes: `old`/`new` produce unified hunks with configurable `context`, per-line or per-word `granularity`, insertions/deletions/modifications, a change summary (`diff.summary` i18n keys, en+es), large-input guard (`DIFF_MAX_LINES`) and empty/identical/unicode handling. `mode="side-by-side"` pairs rows; `granularity="none"` keeps the historical two-pane rendering.
- 8826150: Rework `strata-surface` into a semantic background primitive inspired by UIkit's background roles, adapted to STRATA tokens. `variant` is now `default` (shared `surface-raised`), `muted` (shared `surface-subtle`) or `ink`; `paper` is renamed to `default`.

  `ink` is now an always-dark surface: it paints `--strata-color-black` (a theme-independent primitive, so it stays dark in both themes) and manages a `data-theme="dark"` context on the host while active, so every slotted descendant — text, links, badges, alerts, inputs — automatically resolves dark-theme tokens. An explicit `data-theme` set by the consumer on the element is never overridden or removed, and a descendant can still re-scope its own theme. `outlined` remains the optional `border-subtle` hairline.

- 3519822: Simplify `strata-surface` into a structural container primitive. The print-treatment variants (`halftone-am`, `stochastic-fm`, `line-screen-0`, `line-screen-45`, `crosshatch`, `frosted`) are removed from the public API — they were decorative textures with no consumers, and decorative treatments do not belong on default surfaces. `variant` now accepts only `paper` (default, shared `surface-raised`) and `ink` (semantic inverse: `text-primary` surface with paper text). `ink` also sets the inverse color on the host so slotted light-DOM content inherits it — previously the section color did not cross the slot boundary and ink content could render dark-on-dark. `outlined` remains the optional `border-subtle` hairline.
- 7b69141: Wiki/media component profiles and new editorial components. `STRATA_COMPONENT_PROFILES` marks every catalog tag as `wiki` or `media`; new subpath exports `@strata-design-system/components/wiki` and `/media` ship profile-scoped entry points. New components: `strata-code-block` (syntax-highlighted, text-safe), `strata-correction`, `strata-stat`, `strata-stat-group` and `strata-editor-frame`.

### Patch Changes

- 907c021: Improve AppShell responsive navigation, focus handling, localization, and strict-CSP icon delivery.
- b668e72: Move avatar presentation styles into the avatar component and render supplied author/comment avatar photos.
- 9089aa7: Refine `strata-badge` into a more compact chip. Padding drops to `2px 6px`, corners soften from `radius-micro` to `radius-small`, and the neutral/hue fallback surface moves from `surface-subtle` to `surface-raised` — a lighter paper tone in both themes instead of the heavier beige. Neutral badges now get a `border-subtle` hairline instead of a transparent edge, and semantic tone borders are softened to 60% of the shared `--strata-feedback-border` mixed into the badge tint. Interactive badges gain a hover border (feedback accent / hue ink / border-strong) and the pressed state now inverts onto `--strata-feedback-strong` for semantic tones instead of always falling back to near-black.

  No color semantics changed: tone badges keep resolving the centralized `--strata-feedback-*` variables shared with Alert, MessageBar and NotificationItem, and `hue` remains the taxonomy path (`--strata-tag-*` ink/tint). Public API is unchanged.

- 620c602: Fix `strata-breadcrumb` presentation and data handling: the `items`-property fallback `<ol>` now receives the same flat flex layout as the SSR slotted path (previously it rendered with default decimal markers), whitespace-only labels are filtered during item normalization, and unsafe href schemes continue to be stripped. `strata-page-header` now hides its breadcrumb/meta/actions wrappers while the corresponding slots are empty, removing phantom spacing, and composes `strata-breadcrumb` through its slot without duplicating separators.
- c3e2e6a: STR-REQ-20: links inside a slotted `strata-breadcrumb` list now inherit the semantic link color and both themes. `::slotted()` cannot select descendants of the assigned element, so the rules live in `main.css` scoped to `strata-breadcrumb` light DOM — no global CSS, no JS.
- 0722c44: Add regression coverage and document the shared focus treatment across Button, IconButton, and CloseButton without merging their distinct contracts.
- ba0b3b0: `strata-button` now uses a single border radius (`--strata-radius-medium`) for
  every size, variant, semantic color and state. Size classes no longer override
  `border-radius`; they still control dimensions, padding, border width and
  typography. Ripple clipping (`border-radius: inherit`) and the circular loading
  spinner are unchanged.
- 45a8562: `strata-avatar` gains a `size` variant (`small` 24px, `medium` 40px default, `large` 64px) with proportional initials type, and an `initials` property that overrides the label-derived fallback. `strata-card` now renders the author through `strata-avatar` (`size="small"`, `variant="photo"`, decorative `aria-hidden`) instead of a bespoke image/bullet pair — photo when `author-profile-image` is set, initials otherwise, with automatic initials fallback if the photo fails. The invisible `strata-card__author-bullet` placeholder is removed; the byline keeps Badge + Avatar + name on one compact wrapping line, and long author names truncate with an ellipsis. Public API is unchanged for Card; Avatar only gains optional properties.
- b2b9608: Refine `strata-card` composition and density. Category and author now share a single wrapping byline (`.strata-card__byline`) instead of stacking as two separate lines, and the category renders through `strata-badge` (`hue="auto"`, optional `href` from `tag-url`) rather than card-local pill styles — Badge remains the single implementation for compact labels. Secondary metadata (`published-at`, `reading-time`) stays a compact flex unit but separators are now a discreet middot via `::before` instead of a heavier left border, and the whole content column uses a tokenized flex gap so optional blocks never leave artificial whitespace. Heading elements inside the title link get an explicit margin/font reset, removing the user-agent heading margins that created the excessive vertical space above titles. `size="small"`, `density="compact"` and `density="minimal"` tighten the content gap. The excerpt gains `max-inline-size: var(--strata-editorial-measure)` for a readable measure on large cards. Public API is unchanged.
- 9e05ea9: Refactor `strata-context-switcher` to compose `strata-select` instead of rendering a native `<select>`: the context picker now uses the shared popup, keyboard navigation, form value handling and combobox/listbox accessibility of Select. The public contract (`label`, `value`, `name`, `options` with `label`/`value`/`disabled`, and the `strata-change` event with `{ value }`) is unchanged; Select's `strata-input` event now also bubbles through the switcher.
- 9f1f54b: CSP hardening: the last `styleMap` usages (Progress bar width, ReadingProgress scale, Skeleton dimensions) now write through CSSOM/custom properties, so no STRATA component sets the `style` attribute from its template. Strict `style-src` without `style-src-attr 'unsafe-inline'` works for every component; covered by `packages/testing/visual/csp.spec.ts`.
- 5c4539c: Replace the native visual interfaces of `strata-date-field` and `strata-select` with custom STRATA controls. `strata-date-field` now opens a localized calendar popover (month/year navigation, min/max-disabled days, full keyboard support) instead of the browser date picker, and `strata-select` renders a combobox trigger with a listbox popup (arrow/Home/End/Enter/Space/Escape navigation, disabled-option skipping, Carbon checkmark for the selected option). Public APIs, `StrataFormController` form association, `YYYY-MM-DD` values and `strata-input`/`strata-change` events are unchanged. Core gains the new `field.chooseDate`, `date.*` and `control.select` i18n strings (en/es).
- e8378ec: Deduplicate DataTable presentation styles across its shadow-rendered and server-rendered table paths.
- 6345262: Make empty `strata-description-list` values accessible.

  - An empty `<dd>` now renders the em dash together with a visually
    hidden "Sin valor" label (localizable through the new
    `--strata-description-list-empty-text` custom property), so screen
    readers announce an explicit empty value instead of a bare dash.
  - `dd:empty` is `position: relative` so the generated content anchors
    reliably across engines.

- 1607851: Drawer: coordinated backdrop/panel transitions driven by the motion tokens and settled via `transitionend` (no fixed visibility delay, no permanent `will-change`, reduced-motion settles instantly), a single `requestClose(reason)` flow shared by Escape, backdrop, close button, `data-drawer-close` controls and programmatic close, topmost-overlay-only Escape handling, focus restored only after the exit transition, and typed lifecycle events (`drawer-before-show/show/shown`, `drawer-before-hide/hide/hidden`; `drawer-open`/`drawer-close` kept as aliases with `detail.reason`). AppShell navigation drawer joins the same overlay stack.
- c1e2cea: Refine application and reading layouts for editorial and knowledge-workspace use while preserving existing slots and public contracts.
- d070db9: Reuse the shared visible focus-ring primitive across linked editorial list components without changing their public APIs or list semantics.
- 39e59a6: Use assertive announcements only for error feedback, restart snackbar dismissal timers after reconnection, and make MessageBar close events idempotent.
- 06468cc: Fix nested `strata-radio-group` value isolation, `strata-context-switcher` event payload shape, empty ARIA attributes rendered as empty strings, and shared focus/list/navigation style composition across elements.
- 91259d9: Polish List and ListItem interaction: symmetric row padding shared by content and hover surfaces, hover/active feedback restricted to real links, persistent selected surface, whole-row keyboard focus ring, ordered markers aligned in a reserved gutter, and removal of the redundant native tooltip produced by the `title` attribute.
- 79eadcb: Fix `strata-list-item` collapsing to zero width in shrink-to-fit contexts.

  - The host is a CSS container (`container-type: inline-size`) so its
    internal container queries answer to the row's own width; size
    containment also zeroes the intrinsic inline size, which collapsed
    the element inside flex/centered mounts (e.g. catalog previews).
  - `:host` now declares `width: 100%`, matching the row contract — a
    list item always spans its container — so leading, content, trailing
    and actions keep their natural distribution at any host width.

- 9418dcd: Fix `strata-list-item` ordered layout and narrow-container behavior.

  - Ordered markers now reserve their gutter via content padding with an
    absolutely positioned ordinal, so slotted title/description lines
    (display:contents grid items) can no longer fall into the marker
    column and shatter character by character; wrapped lines keep the
    text alignment and `ol`/`li` semantics are unchanged.
  - Each `strata-list-item` is now its own inline-size query container, so
    the row's gap and wrap rules answer to the width the item actually
    receives — including inside multi-column lists — instead of the list
    width. Narrow rows wrap trailing/actions to a second line with a
    readable content basis rather than crushing the text column.

- 2d63f74: Respect reduced-motion preferences in Spinner, bound circle Skeleton dimensions, and support accessible indeterminate Progress with finite value normalization.
- d5ac6de: Add `variant="plain"` to `strata-menu` for integration into parent surfaces: it removes the card chrome (background, border, radius, padding) while keeping the navigation landmark, item styles and states. `strata-app-shell` now detects a `strata-menu` in its sidebar slot and renders a plain container instead of a nested `<nav>`, so AppShell → Drawer → Menu → MenuItem composes without duplicate landmarks or a card inside the drawer; arbitrary sidebar content keeps the shell's labelled `<nav>`.
- 4ec5885: `strata-message-bar` now pairs every semantic tone with the shared `feedbackToneIcons` glyph — the same iconography Alert, Badge and NotificationItem resolve — so severity is never carried by color alone. Colors were already unified through `feedbackToneStyles`/`--strata-feedback-*`; this closes the remaining gap where the ribbon showed tint and rail but no iconic marker. Layout, tones, live-region behavior and the public API are unchanged.
- c6aefb2: Consolidate overlay management: `strata-app-shell` now delegates its mobile navigation drawer to a real `strata-drawer` (single backdrop, scroll lock, focus trap and dismissal), `strata-modal` uses the shared overlay stack with topmost-only Escape and settles its exit on `animationend` instead of a fixed 300 ms timeout, and `strata-popover` joins the same stack so nested overlays dismiss in LIFO order. Select, DateField, Tooltip and ViewerSettings keep their specialized popup behaviors; Tooltip now stops Escape propagation when it consumes the key.
- 8da5b78: Fix Modal and Drawer focus trapping when the active control is inside a shadow root or supplied through a slot.
- 921b006: Rework `strata-pagination` for collections with a known page count: it now extends `StrataElement` (shared i18n and base styles), adds labelled previous/next controls, renders a windowed page list with ellipsis that always keeps both extremes for collections over seven pages, clamps out-of-range `page`/`pages` values, and marks only the current page with `aria-current="page"`. `strata-cursor-pagination` now shares the common `focusRingStyles` primitive instead of duplicating the focus rule; its contract is unchanged.
- b451374: Anchor `strata-popover` to its trigger with collision-aware positioning

  The popover panel now uses `position: fixed` driven by the trigger's viewport
  rect through the new shared `positionAnchoredPanel` utility (also adopted by
  Select and DateField), so it flips above the trigger, shifts horizontally and
  stays inside the viewport instead of being clipped by `overflow` containers.
  It repositions on scroll/resize while open. The default trigger gains
  `aria-controls`, Escape and `popover-close` now restore focus to slotted
  triggers as well, and hover mode no longer closes while focus is inside the
  panel.

- 25c6201: Make the popover close button opt-in and drop the redundant header

  `strata-popover` no longer renders a header or `strata-close-button` by
  default — the panel starts directly with its content and dismissal stays
  conventional (Escape, outside click, trigger toggle). Set `closable` to show
  the header with an explicit close button, or `label` for a titled header
  without one. The catalog quick-view cards now mount the real closed trigger
  instead of an "Abrir" launcher, so every story has a single open mechanism.

- e0311f1: Reuse the shared focus-ring primitive in Popover and preserve its non-modal Escape and focus-restoration behavior.
- 75d75c4: Prevent parent RadioGroup instances from including radios owned by nested RadioGroup instances.
- 9c05295: Move Spinner, Stepper, NumberField input, and Tooltip styles from the shared base stylesheet into their owning components while preserving shared base styles.
- 5c4539c: `strata-search-field` replaces the browser-native search cancel control with
  a STRATA clear button (`carbon:close`, `type="button"`, localized
  `field.clearSearch` aria-label). The button appears only when the field has a
  value; activating it clears the value, syncs form-associated state and
  validation, emits `strata-input` and `strata-change`, returns focus to the
  input and never submits the parent form. WebKit search decorations
  (`::-webkit-search-cancel-button` and friends) are suppressed via
  `appearance: none`. New i18n key `field.clearSearch` (en/es) in core.
- cd1438a: Give the Select popup listbox an explicit accessible name linked to its field label or displayed value.
- 7531611: Document and test the shared anatomy boundaries for Checkbox, Radio, RadioGroup, Switch, and ThemeToggle without changing their public contracts.
- 6e9f0e5: Expand the functional color system into a centralized semantic palette. `tokens.json` now defines a five-role family per status — foreground, `Background`, `Border`, `Accent` and `Strong` — for `error`, `warning`, `success` and the new `statusInfo`, with independently designed light and dark values; `monochromeStatus` covers every role so `strictMonochrome` keeps working. Token validators now enforce the full contrast contract (text roles ≥4.5:1 on all surfaces and their own tint, accent ≥3:1, border ≥2:1).

  In components, `feedback-styles.ts` now resolves each tone (`neutral`, `info`, `success`, `warning`, `error`) to `--strata-feedback-fg/bg/border/accent/strong`, and Alert, MessageBar, Badge and NotificationItem consume those shared variables instead of per-component `color-mix` palettes. Alert gains a `neutral` tone, keeps its semantic tint in snackbar mode (previously reset to a neutral surface), and `info` is now chromatic rather than monochrome. Badge keeps taxonomy hues strictly separate from status tones. Diff rows, ReviewChecklist marks, Correction and EditorFrame filetes now use the `-background`/`-accent` roles, and Button semantic colors use `-strong` fills and `-accent` outlines. Also fixes five components referencing the never-emitted `--strata-color-border` variable.

- 06468cc: Array props (`events`, `items`, `nodes`, `relationships`, `facets`, `options`)
  now accept JSON-serialized strings in addition to arrays, matching the
  Select/DataTable contract. Serialized catalog `list` controls no longer
  crash `render`.
- 4754082: Share semantic feedback tone tokens and status icon mapping across Alert, MessageBar, and NotificationItem while preserving their distinct behavior and accessibility contracts.
- 34d82c5: Reuse the shared focus-ring primitive across search results, context switching, notifications, and audit events without changing their public APIs or semantics.
- 0f932ac: Centralize shared form layout, validation, and choice-control styles without changing form component contracts or behavior.
- 86815b4: Reuse internal focus-ring and list-reset styles across specialized components without changing their public APIs.
- eae342f: Share navigation and sidebar-menu item styles while preserving component-specific semantics, layout, and keyboard behavior.
- 1dda80b: Compose the shared SearchField in FilterBar's interactive search mode while preserving the existing filter-state event contract and FacetPanel's multi-select API.
- 3b50882: Allow Spinner to render decorative and sized variants, and reuse it in loading Button states to avoid duplicated spinner visuals and announcements.
- 738a8cd: Share the common text-entry surface styles between TextField and Textarea while preserving their component-specific sizing and multiline behavior.
- 0882b1c: Improve Tabs accessibility relationships, slot updates, and disabled-tab keyboard navigation.
- Updated dependencies [907c021]
- Updated dependencies [b23709e]
- Updated dependencies [5c4539c]
- Updated dependencies [1a22172]
- Updated dependencies [d0da5e9]
- Updated dependencies [5c4539c]
- Updated dependencies [6e9f0e5]
- Updated dependencies [3002409]
- Updated dependencies [7b69141]
  - @strata-design-system/core@0.2.0-next.6
  - @strata-design-system/tokens@0.2.0-next.6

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
