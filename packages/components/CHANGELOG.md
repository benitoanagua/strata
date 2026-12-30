# @strata-design-system/components

## 0.3.0-beta.1

### Minor Changes

- f10a9a2: `strata-avatar` resolves its representation automatically: the new `auto` variant (now the default) renders the photograph when `src` is set and initials derived from `label` otherwise, falling back to initials immediately when an image fails to load. `variant="initials"` forces initials and `variant="photo"` keeps the explicit photo intent with the same error fallback. Initials derivation is grapheme-aware (Unicode accents, combining marks, compound names, mononyms, repeated whitespace), uppercased, capped at two characters, overridable through the existing `initials` property, and shows `?` when nothing identifies the person. `StrataAvatarVariant` and `StrataAvatarSize` are now exported types. `strata-author-box` and `strata-comment` no longer request `variant="photo"` explicitly — the auto default covers both the photo and the initials cases — while `strata-card` keeps its explicit `variant="photo"` unchanged.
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
  - Extras now contains exactly twelve opt-in components: `Tile`,
    `ThemeToggle`, `ViewerSettings`, `Logo`, `Grille`, `Carousel`,
    `Slideshow`, `Card`, `Sticky`, `Ticker`, `RankedList` and `Gallery`.
    Each is importable individually via
    `@strata-design-system/components/extras/<name>`; importing Core
    registers none of them.
  - `AuthCard` returns to Core and is registered by the main entrypoint.
  - `Sticky`, `Ticker`, `RankedList` and `Gallery` move from Core to Extras.
    They remain in the component catalog and their APIs are unchanged;
    consumers must import them explicitly from their individual entrypoints.
  - Light-DOM Extras (`tile`, `card`, `logo`) adopt their styles through
    constructable stylesheets, so their CSS no longer ships in the core
    stylesheet; shadow-DOM Extras keep their styles in their shadow roots.
  - Type exports for the moved elements remain available from the main
    entrypoint.

- 82ea8f3: `strata-gallery`: editorial redesign and Design System integration.

  Gallery has been rebuilt as a solid, reusable editorial component. Images
  keep their intrinsic proportions (object-fit: cover, never stretched) across
  all layouts: masonry, mosaic, uniform and grid. Each layout now has a
  distinct visual identity — uniform cells use overlaid captions, masonry uses
  computed row spans from measured aspect ratios, mosaic supports `data-size`
  variants, and grid is a simple uniform grid.

  Styles were extracted from inline Lit CSS into `Gallery.css` and now use
  STRATA semantic tokens exclusively (spacing, radius, typography, surface,
  border, focus ring, motion). No raw colors, no direct Radix scales, no
  arbitrary hex values. The component adapts automatically to light and dark
  themes.

  Images get `loading="lazy"` and `decoding="async"`; captions use `--strata-type-reading-small` with consistent spacing; the lightbox `<dialog>` uses `--strata-color-surface-page` / `--strata-color-overlay` tokens and supports keyboard navigation (arrows, Escape), touch swiping, dot/thumbnail navigation and autoplay.

  New curated catalog stories: Default · Masonry, Editorial Grid, Masonry,
  Mosaic, Compact, Interactive, Light Theme and Dark Theme. New unit tests
  (12) and Playwright visual tests (16, light + dark) validate rendering,
  captions, aspect ratios, layouts, lightbox, lazy loading and theme contrast.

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

- e5d9b83: Extract shared overlay accessibility primitives for reference-counted body scroll locking, focus restoration, and keyboard focus trapping. Reuse them in Modal and Drawer without changing their public attributes or events. Add regression coverage and document Atomic Design dependency boundaries.
- 3002409: `strata-diff` now runs a real Myers/LCS comparator (`utils/diff.ts`) instead of rendering two static panes: `old`/`new` produce unified hunks with configurable `context`, per-line or per-word `granularity`, insertions/deletions/modifications, a change summary (`diff.summary` i18n keys, en+es), large-input guard (`DIFF_MAX_LINES`) and empty/identical/unicode handling. `mode="side-by-side"` pairs rows; `granularity="none"` keeps the historical two-pane rendering.
- 8826150: Rework `strata-surface` into a semantic background primitive inspired by UIkit's background roles, adapted to STRATA tokens. `variant` is now `default` (shared `surface-raised`), `muted` (shared `surface-subtle`) or `ink`; `paper` is renamed to `default`.

  `ink` is now an always-dark surface: it paints `--strata-color-black` (a theme-independent primitive, so it stays dark in both themes) and manages a `data-theme="dark"` context on the host while active, so every slotted descendant — text, links, badges, alerts, inputs — automatically resolves dark-theme tokens. An explicit `data-theme` set by the consumer on the element is never overridden or removed, and a descendant can still re-scope its own theme. `outlined` remains the optional `border-subtle` hairline.

- 3519822: Simplify `strata-surface` into a structural container primitive. The print-treatment variants (`halftone-am`, `stochastic-fm`, `line-screen-0`, `line-screen-45`, `crosshatch`, `frosted`) are removed from the public API — they were decorative textures with no consumers, and decorative treatments do not belong on default surfaces. `variant` now accepts only `paper` (default, shared `surface-raised`) and `ink` (semantic inverse: `text-primary` surface with paper text). `ink` also sets the inverse color on the host so slotted light-DOM content inherits it — previously the section color did not cross the slot boundary and ink content could render dark-on-dark. `outlined` remains the optional `border-subtle` hairline.
- 7b69141: Add the canonical three-profile distribution model (wiki, media and extra), classify the 12 catalog Extras under individual entrypoints, and keep the root entrypoint backwards compatible. The Wiki profile no longer registers the redundant ContextSwitcher wrapper; consumers should use Select or host-owned context patterns. Also add localized upload-progress and audit metadata labels.

### Patch Changes

- a27f616: Refine `strata-accordion` with clearer open-state hierarchy, subtle surface/indicator styling, softer radii, and improved header-panel accessibility (`aria-controls`/`role="region"`/`aria-labelledby`).
- f0e5fa1: `strata-alert`: tonos error/warning/success más presentes (fondo tintado más definido, filete lateral grueso y saturado del color de estado, icono en color de estado, texto en tinta para contraste AA). Layout con `closable` corregido (el mensaje ocupa el espacio flexible y el cierre tiene ancho fijo). Story `mode snackbar` visible en el catálogo.
- 7c5ab66: `strata-annotation` gains a typed `status` lifecycle (`pending`, `in-review`, `resolved`, `rejected`, `dismissed`; default `pending`, empty string hides the badge) rendered as a `strata-badge` with the matching semantic tone — warning / info / success / error / neutral — and a localized label (new `annotation.status.*` i18n keys in en/es). The state is reported by the host; the component still never creates, resolves or mutates annotations. Added `.strata-stack` to the shared `StrataFoundation.css`: a grid `gap: var(--strata-space-4)` utility for host-composed light-DOM stacks so a section title sits clearly above its content group (e.g. the PageLayout provenance rail).
- 907c021: Improve AppShell responsive navigation, focus handling, localization, and strict-CSP icon delivery.
- f0e5fa1: `strata-app-shell`: rejilla de cabecera, sidebar y main con padding y gaps de tokens, comportamiento colapsable consistente, respuesta al ancho del contenedor mediante container queries (modo móvil/drawer en quick views estrechas) y altura que se ajusta al contenido sin huecos. El skip link permanece dentro del landmark `banner`.
- f0e5fa1: `strata-auth-card`: superficie con mayor contraste frente al fondo, padding y ancho de lectura adecuados, filete visible y sin sombra en reposo. Los ejemplos del catálogo ahora componen `strata-text-field` (correo, contraseña) y `strata-button` en lugar de imitar los controles con HTML nativo, por lo que el lenguaje visual, la accesibilidad y el comportamiento coinciden exactamente con los componentes independientes. Se conserva el `h1` real y los slots `header`, `content`, `actions` y `aux`.
- b668e72: Move avatar presentation styles into the avatar component and render supplied author/comment avatar photos.
- d76ea6d: Badge is now a true horizontal capsule (`border-radius: 9999px` — straight sides, semicircular ends) in every variant; the `variant="filter"` visual system is removed and FilterBar chips use the standard interactive Badge. Interactive pressed becomes a selected state (tint + accent border/label) rather than a filled primary button, and `tone` takes precedence over `hue` so status and taxonomy never mix on one badge. The Select popup sizes to its longest option instead of locking to the trigger width, so long labels are never clipped.
- ca5c68e: Fix badge-group vertical rhythm. `strata-badge` hosts are now `inline-flex`, so the host box shrink-wraps the chip exactly — an `inline-block` host wrapped the `inline-flex` chip in a line box whose strut inherited the surrounding line-height, adding phantom space inside every badge. Added `.strata-badge-group` to the shared `StrataFoundation.css` (shipped in `styles.css`/`strata.css`): flex-wrap with a single `gap: var(--strata-space-2)` token for both axes, `align-items`/`align-content` controlled, list reset — the contract light-DOM badge groups (catalog fixtures, SSR/Razor hosts) must use so wrapped rows keep a constant row-gap equal to the column-gap. `strata-filter-bar` chips and `strata-entry` tags mirror the same contract inside their shadow styles.
- 9089aa7: Refine `strata-badge` into a more compact chip. Padding drops to `2px 6px`, corners soften from `radius-micro` to `radius-small`, and the neutral/hue fallback surface moves from `surface-subtle` to `surface-raised` — a lighter paper tone in both themes instead of the heavier beige. Neutral badges now get a `border-subtle` hairline instead of a transparent edge, and semantic tone borders are softened to 60% of the shared `--strata-feedback-border` mixed into the badge tint. Interactive badges gain a hover border (feedback accent / hue ink / border-strong) and the pressed state now inverts onto `--strata-feedback-strong` for semantic tones instead of always falling back to near-black.

  No color semantics changed: tone badges keep resolving the centralized `--strata-feedback-*` variables shared with Alert, MessageBar and NotificationItem, and `hue` remains the taxonomy path (`--strata-tag-*` ink/tint). Public API is unchanged.

- 40c6fe2: `strata-badge` semantic tones (`error`, `warning`, `success`, `info`) now lead with a circular bullet drawn in the `--strata-feedback-on-solid` ink instead of a Carbon glyph — icons lost legibility and optical alignment at chip size. The bullet is an 8px `border-radius: 50%` marker (the same geometry Provenance uses for its indicators), `aria-hidden` and separated from the label by the chip gap; the text label and `role="status"` still carry the state, so nothing depends on color alone. Neutral and taxonomy (`hue`) badges are unchanged: tinted surface, subtle border, no bullet.
- 53b104a: Semantic status badges become solid chips while taxonomy badges stay tinted. `tokens.json` adds two roles per status — `status<Status>Solid` (the filled chip background) and `status<Status>OnSolid` (the contrast-paired ink, validator-enforced ≥ 4.5:1 in both themes) — and `feedback-styles.ts` exposes them as `--strata-feedback-solid` / `--strata-feedback-on-solid`. `strata-badge` tones `error`, `warning`, `success` and `info` now render the solid fill with the on-solid ink and a whisper of on-solid edge, clearly distinct from `hue` category chips, which keep the discrete `--strata-tag-*` tint/ink treatment. Pressed interactive badges keep their channel surface and draw the selection edge with the channel accent (on-solid ink for tones, status strong / tag ink otherwise). Alert, MessageBar and NotificationItem keep the tinted notice-surface roles — a panel is a surface, a badge is a chip.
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
- 81c50f8: `strata-card`: la región `media` ahora es estrictamente opcional y reactiva — sin contenido asignado no se renderiza ningún contenedor, altura ni placeholder; con media presente se distinguen los estados `loading`, `ready` y `error`, y una imagen que falla muestra un fallback controlado (icono + texto traducido) que nunca aparece en tarjetas sin media. Nueva propiedad `media-ratio` para fijar la proporción del marco (`cover`); `auto` conserva la proporción intrínseca. Las orientaciones (`vertical`, `horizontal`, `horizontal-reverse`, `media-bottom`) se reescribieron con orden explícito y `::slotted`, los medios horizontales recortan a la altura del contenido mediante posicionamiento absoluto e `object-fit: cover`, y el colapso a vertical usa container queries a 40 rem. La variante `elevated` usa el tono `surface-raised` en lugar de sombra (las superficies en reposo no proyectan sombra) y el media hereda radios escalados por `size`. Se añade la clave i18n `card.mediaUnavailable` (en/es) y el icono `carbon:image` al catálogo permitido.
- 9742931: `strata-carousel` architectural refactor: layout and navigation responsibilities are now independent. Layout is driven exclusively by CSS container queries (`@container strata-carousel`) responding to actual container width, never the viewport. Navigation (previous/next, dots, scroll position, keyboard) measures the rendered layout rather than deciding card composition. Public API redesigned: `desktop`/`mobile`/`showArrows`/`counter` navigation replaced by `minItemWidth`, `maxItemWidth`, `navigation` (`none`/`arrows`/`dots`/`arrows-dots`), `disabled`, `initialIndex`. Cards use `grid-auto-columns: minmax(...)` with scroll snapping. New curated catalog stories demonstrate compact, standard and expanded compositions, narrow/wide containers, and navigation variants. Breaking changes: `strata-carousel-change` event source values updated; `visible` is now layout-derived.
- 7f251dd: `strata-carousel` iteration 2: fixed right-side whitespace by sizing the track
  to `max-content` so it extends naturally with content instead of leaving an
  empty region; added a seamless native Infinite Loop (`loop`) driven by
  first/last item clones that wrap without visible jumps; arrow navigation now
  respects `navigation="none"`. Reorganized the catalog stories into distinct
  layout, content, navigation, behavior and loop variants, and added loop unit
  tests (wrap both directions, single item shows no navigation, dots per real
  item).

  `strata-slideshow`: changed `loop` default to `false` so a single active slide
  does not auto-wrap; arrows now respect `navigation="none"`; added container
  query typography rules (compact/standard/expanded) that respond to the
  slideshow's own container width; added unit tests.

- 06ac68e: `strata-carousel` visual recovery and layout correction: layout is now driven by a three-layer structure (viewport → track → items) using CSS Grid/Flexbox with intrinsic sizing instead of JS-computed `flex-basis` strings. Cards maintain readable minimum widths and are never compressed below legible dimensions. Responsive composition is controlled exclusively by `@container strata-carousel` container queries (compact/standard/expanded) responding to actual container width, never the viewport. Scroll snapping lands each card flush at the viewport start. Navigation and layout responsibilities remain independent. New catalog stories demonstrate compact, standard, expanded, wide editorial, mixed content, image cards, text cards, dots navigation, disabled, single item, no navigation, and nested container configurations.
- fcdb9ed: Chromatic identity refinement: widen the Sand surface steps for perceptible tonal hierarchy (default sand.3, raised sand.4, hover sand.5) and make `surfaceSelected` an accent-tinted Teal surface (teal.4 / tealDark.4) so selected navigation, tabs, options and rows carry the interaction identity in both themes.
- ddc89ba: `strata-cite` gains editorial citation formats and an optional source preview: `format` (`numeric` default, `superscript`, `author-date` resolved from the References entry), `refs` for grouped markers (`[1, 2, 3]` with one link per source), `locator` for page/section pinpoints, and `preview` for a rich source card on hover/focus via the shared floating layer. `strata-references` entries now accept `author`, `year`/`date`, `title`, `kind` and `description` metadata and expose `entryFor(id)`; back-links cover grouped citations.
- 49217d6: `strata-references` renders structured bibliographic lines — `Author (Year). Title. Venue.` with the title in italic — when entries carry `author`/`year`/`title`/`venue` metadata (`venue` also accepts `publication`/`publisher`); the plain `label` stays the fallback. `strata-cite` grouped and author-date separators are aria-hidden, numeric markers use tabular figures, and the preview card surfaces the locator.
- 9e05ea9: Refactor `strata-context-switcher` to compose `strata-select` instead of rendering a native `<select>`: the context picker now uses the shared popup, keyboard navigation, form value handling and combobox/listbox accessibility of Select. The public contract (`label`, `value`, `name`, `options` with `label`/`value`/`disabled`, and the `strata-change` event with `{ value }`) is unchanged; Select's `strata-input` event now also bubbles through the switcher.
- f0e5fa1: Tokens de altura de control por tamaño (`--strata-control-height-small|medium|large` = 32/40/48 px) usados en Button, IconButton, CloseButton, TextField, NumberField, Select, DateField, SearchField, FileUpload (zona de botón), ThemeToggle y Tab. Todos los controles de un mismo tamaño miden la misma altura.
- 1d7aa89: fix(copy-field): align value field height with copy button. The value field was ~4px shorter than the copy button due to mismatched padding/line-height/border calculations, causing visual misalignment.

  Introduces shared control height tokens (`--strata-control-height-small: 32px`, `--strata-control-height-medium: 40px`, `--strata-control-height-large: 48px`) mapped from the existing `size` property in `StrataBase`, following the same pattern as `--strata-component-radius` and `--strata-component-border`. Both `.value` and `button` now use `height: var(--strata-control-height-medium)` (40px) with `box-sizing: border-box`, guaranteeing identical effective height.

  Fixes `StrataCopyField` styles composition: local CSS was being dropped when included alongside `strataComponentStyles` in `static styles`; styles are now composed into a single `css` block.

  Adds regression tests verifying matching height between value field and copy button at default, small, and large sizes, plus when disabled.

- 32570f6: fix(copy-field): match value field and copy button heights. The value field was using the hardcoded `--strata-control-height-medium` token while the strata-button was always configured at `size="medium"`, and the grid used `align-items: center` which didn't stretch items to equal heights. Now both the value field and strata-button use the dynamic `--strata-control-height` token mapped from CopyField's `size` property, the grid uses `align-items: stretch` to fill cell heights, and strata-button receives the mapped size (small/medium/large) so both controls render at identical heights in all size variants and in disabled state. Additionally, `strata-button { height: 100%; width: 100%; display: block; }` forces the button host element (which renders into light DOM with no explicit height) to fill the grid cell exactly, guaranteeing the rendered heights match down to the pixel.
- ebdc78f: refactor(copy-field): reuse the official strata-button component. The Copy action now uses `<strata-button>` instead of an inline `<button>` with duplicated styles, so all Button behavior (disabled, loading, hover, active, focus-visible, variants, sizes, keyboard navigation) is inherited from the Design System's single source of truth.

  The CopyField's `disabled` property and the absence of a value are mapped to strata-button's `disabled` property. The button uses `size="medium"` (40px) so it matches the value field's control height exactly, and `variant="elevated"` `color="primary"` for its visual treatment.

  No public API changes; the `label`, `value`, `copy-label`, `copied-label`, and `disabled` properties and the `strata-copy`/`strata-copy-error` events remain unchanged.

- 5364bed: `strata-correction` evolves from a discreet notice into an editorial transparency record. The panel gains a recognizable identity — warning `StatusIndicator` mark, stronger title hierarchy, roomier radius and a full subtle border around the warning filete — while staying visually distinct from `strata-alert` (feedback tones + Carbon icons) and `strata-annotation` (border-start lifecycle note). New composition slots `previous`/`corrected` render a labelled before/after record (each side independently optional, neutral typography — never red/green), and `reference` supplies affected-content markup that overrides the `href` convenience prop, which now renders as a labelled footer link instead of wrapping the metadata. A new `date-time` attribute feeds `<time datetime>`. The wrapper is an inline-size container query container: the comparison stacks in narrow hosts and sits side by side at ≥42rem; optional regions collapse entirely when empty. Hosts render one record per correction — history, versioning and permissions stay outside the component.
- 09a2177: Fix `strata-correction` collapsing to ~34px inside shrink-to-fit flex contexts (catalog Quick View stages, floats, auto grid tracks): the inner wrapper's `container-type: inline-size` gives it zero intrinsic width, so the host now declares `width: 100%` + `box-sizing: border-box` and always claims the inline size its container offers. The before/after comparison breakpoint drops from 42rem to 36rem so it still splits into two columns inside a real article measure; grid children get `min-width: 0` so long slotted values wrap instead of overflowing.
- 9f1f54b: CSP hardening: the last `styleMap` usages (Progress bar width, ReadingProgress scale, Skeleton dimensions) now write through CSSOM/custom properties, so no STRATA component sets the `style` attribute from its template. Strict `style-src` without `style-src-attr 'unsafe-inline'` works for every component; covered by `packages/testing/visual/csp.spec.ts`.
- 5c4539c: Replace the native visual interfaces of `strata-date-field` and `strata-select` with custom STRATA controls. `strata-date-field` now opens a localized calendar popover (month/year navigation, min/max-disabled days, full keyboard support) instead of the browser date picker, and `strata-select` renders a combobox trigger with a listbox popup (arrow/Home/End/Enter/Space/Escape navigation, disabled-option skipping, Carbon checkmark for the selected option). Public APIs, `StrataFormController` form association, `YYYY-MM-DD` values and `strata-input`/`strata-change` events are unchanged. Core gains the new `field.chooseDate`, `date.*` and `control.select` i18n strings (en/es).
- b6f9b2b: Generate `custom-elements.json` (Custom Elements Manifest) during `pnpm build` via `@custom-elements-manifest/analyzer` with Lit support, emit it to `dist/`, and point `package.json` `customElements` at it so the manifest ships inside the published package.
- e8378ec: Deduplicate DataTable presentation styles across its shadow-rendered and server-rendered table paths.
- 04fcc05: Fix `strata-data-table responsive="auto"` for server-rendered (slotted)
  tables: the `@container` stacking rules only carried `:host()` selectors,
  so light-DOM tables never collapsed. The container-query block now mirrors
  every rule with `strata-data-table[responsive="auto"]` selectors, matching
  the pattern already used by `responsive="stack"`.
- f0e5fa1: `strata-date-field` es ahora un componente propio con calendario flotante (capa no recortada, inversión arriba/abajo y ajuste al viewport), navegación de mes/año con iconos Carbon, semana desde lunes, nombres de mes y día según `lang`, hoy y seleccionado distinguibles sin solo color, `min`/`max`, botones Borrar/Hoy traducidos, entrada manual con formato local y validación (`valueMissing`, `rangeUnderflow`, `rangeOverflow`, `badInput`), teclado completo WAI-ARIA y valor ISO `YYYY-MM-DD` vía `ElementInternals`.
- c7c61fe: Global density and typography pass. `strata-badge` now sets its label in `label-small` Source Sans 3 (was `label-medium` Source Code Pro) with tighter `2px 7px` padding — badges read as secondary indicators instead of dominant mono chips. `strata-breadcrumb` labels move from mono to sans. Navigation rows (`strata-nav-item`, `strata-menu-item` via the shared navigation item styles) and `strata-tab` buttons drop from a fixed 40px row to `--strata-control-height-small` (32px) with token spacing. `strata-entry`, `strata-timeline`, `strata-audit-event`, `strata-search-result`, `strata-notification-item`, `strata-ranked-list`, `strata-comment`, `strata-stat`, `strata-index-list`, `strata-menu` and `strata-nav` replace literal px spacing with `--strata-space-*`/`--strata-border-*` tokens; timeline metadata aligns with audit events in sans. `strata-list-item` titles step up to `title-small` for clearer hierarchy. The public `size` API audit found no dead or single-value properties — every `size` variant has a functional effect, so no breaking changes.
- 6345262: Make empty `strata-description-list` values accessible.

  - An empty `<dd>` now renders the em dash together with a visually
    hidden "Sin valor" label (localizable through the new
    `--strata-description-list-empty-text` custom property), so screen
    readers announce an explicit empty value instead of a bare dash.
  - `dd:empty` is `position: relative` so the generated content anchors
    reliably across engines.

- b34eef8: Re-export `installStrataDirtyGuard` and `strataDirtyGuardMessage` from the root runtime entrypoint (`strata-components.es.js`) so the values declared in `dist/index.d.ts` exist at runtime, and add an exports-parity test that compares the type and runtime surfaces of every `exports` entry.
- 1607851: Drawer: coordinated backdrop/panel transitions driven by the motion tokens and settled via `transitionend` (no fixed visibility delay, no permanent `will-change`, reduced-motion settles instantly), a single `requestClose(reason)` flow shared by Escape, backdrop, close button, `data-drawer-close` controls and programmatic close, topmost-overlay-only Escape handling, focus restored only after the exit transition, and typed lifecycle events (`drawer-before-show/show/shown`, `drawer-before-hide/hide/hidden`; `drawer-open`/`drawer-close` kept as aliases with `detail.reason`). AppShell navigation drawer joins the same overlay stack.
- c1e2cea: Refine application and reading layouts for editorial and knowledge-workspace use while preserving existing slots and public contracts.
- 565cd4c: Fix `strata-article-nav` layout when only a previous or next link is provided: the lone link now spans the full row instead of leaving an empty column.
- d070db9: Reuse the shared visible focus-ring primitive across linked editorial list components without changing their public APIs or list semantics.
- b34c3a2: Type every component-emitted event in `HTMLElementEventMap` (and `strata-cite-change` in `WindowEventMap`) with its `detail` payload: popover, message-bar, drawer lifecycle, badge `strata-remove`, alert `strata-dismiss`, close-button `strata-close`, tree select/toggle/selection, slideshow action, sortable `strata-sort*`, comment reply, share, copy/copy-error, context change, facet submit, plus the canonical `strata-` spellings of the previously typed tab/pagination/accordion/modal events. Deprecated unprefixed aliases remain typed.
- 39e59a6: Use assertive announcements only for error feedback, restart snackbar dismissal timers after reconnection, and make MessageBar close events idempotent.
- e681be6: FilterBar category chips are interactive Badge instances with real buttons, `aria-pressed` selection state and per-category `disabled` support via JSON items; Badge gains a `disabled` property.
- b777543: Select chevron centering, Playground popup clipping and Tooltip redesign

  - `strata-select`: the trigger now centers a lone chevron on both axes when no
    text is visible (`data-empty` + collapsed value span), and the listbox
    renders through a new shared body-level floating layer
    (`utils/floating-layer.ts`) so ancestor `overflow`, `transform` or `contain`
    boxes — including the catalog Playground panel — can no longer clip or trap
    it. ARIA IDREFs that would cross the portal boundary are mirrored as
    visually-hidden clones, keeping `aria-activedescendant` and the listbox
    accessible name intact; positioning, keyboard support, min-width and
    max-content sizing are unchanged.
  - `strata-tooltip`: redesigned as a compact capsule (`border-radius: 9999px`,
    dark overlay surface, light foreground, `max-width: 16rem`,
    `pointer-events: none`) rendered in the same floating layer, with `top`,
    `bottom`, `left` and `right` placements, start/center/end alignment,
    automatic side flipping, viewport clamping, configurable show `delay`,
    hover/focus show, Escape hide and `prefers-reduced-motion` support.
  - Outside-dismissal (`pointerdown` on `document`) in `strata-viewer-settings`,
    `strata-popover` and `strata-date-field` now treats events inside a floating
    layer owned by their content as "inside", so clicking a portaled select
    option no longer dismisses the containing panel mid-click.

- 261db86: Add Windows High Contrast / forced-colors support: a shared `@media (forced-colors: active)` block re-declares focus outlines, text selection and ARIA state indicators (`aria-selected`, `aria-checked`, `aria-pressed`, `aria-current`, `selected`) with system color keywords (`Highlight`, `HighlightText`, `GrayText`) for both shadow-DOM components (`forcedColorsStyles` in `strataComponentStyles`) and the consumer stylesheet (`styles/global.css` via `component-base.css`). Replace physical CSS properties with logical equivalents for RTL (`margin/padding/border-inline-*`, `inset-inline-*`, `text-align: start|end`) across alerts, quotes, comments, lists, tables, slideshow, modal, back-to-top, timeline, TOC and tiles — `strata-drawer` keeps physical offsets because `position="left|right"` is an explicit physical variant — and mirror the `strata-switch` thumb travel under `:dir(rtl)`.
- e4ff6f5: `strata-gallery`: image fitting normalization and caption legibility.

  All gallery images now use `object-fit: cover`, `object-position: center
center`, `width: 100%` and `height: 100%` consistently across every layout
  (masonry, mosaic, uniform, grid), so photographs fill their cell without
  deformation and stay centered. An optional `data-object-position` attribute
  allows per-image focal overrides while `center center` remains the default.

  Captions are now adaptively truncated to two lines with a smooth max-height
  transition. On hover or focus of a figure, the full caption expands without
  changing the font size, so long titles remain readable on compact cells. The
  full caption is also exposed as a `title` attribute on the figure (or bare
  image) for screen readers and native tooltips, ensuring touch devices and
  keyboard navigation can access the complete text without relying solely on
  hover.

  All styles use STRATA semantic tokens exclusively; no raw colors or Radix
  scales. Added 8 new unit tests and verified with 16 Playwright visual tests
  (light + dark).

- 56f9913: `strata-gallery`: balanced Mosaic layout and unified monospaced captions.

  **Mosaic layout**: secondary images were compressed into excessively narrow
  columns and heavily cropped because the grid used fixed equal columns
  (`repeat(var(--_cols), minmax(0, 1fr))`) plus short `grid-auto-rows: 60px`
  tracks with `height: 100%` images. Columns now adapt to the container width
  via `repeat(auto-fit, minmax(240px, 1fr))` so they never shrink below 240px,
  the featured image (`data-size="large"`) spans two columns for visual weight,
  and every row span is measured from each photo's aspect ratio (+ caption) so
  photographs are never compressed or deformed. A container query steps the
  featured image back to one column on narrow containers for a coherent
  reorganization.

  **Captions**: captions were truncated (`max-height: 4.2em`) and only
  revealed on hover, using a large serif that competed with the photographs.
  Captions are now permanently visible below every image, set in a small
  monospaced editorial type (11px / regular / 1.6 line-height) in
  `--strata-color-text-secondary`, with a small uniform separation from the
  image and automatic height for multi-line text (no clipping, no invasion of
  neighboring cells). The same treatment is centralized and inherited across
  Default, Mosaic, Uniform, Masonry and Responsive, so no layout maintains an
  independent caption style. The native `title` attribute/tooltip is kept as a
  complement, never a replacement.

  All images retain `object-fit: cover`, `object-position: center center`,
  `width: 100%` and `height: 100%`; focal overrides via `data-object-position`
  are preserved. Styles use STRATA semantic tokens only (spacing, typography,
  color, radius) and adapt automatically to light and dark themes.

  Verified with Playwright visual tests across image counts (1, 3, 6, 9), both
  themes, and narrow-container reorganization (mosaic column widths, caption
  font/size/visibility, no clipping).

- a5cbc69: `strata-gallery`: fix Mosaic compression and Uniform caption clipping.

  Fixes two visual defects in Gallery layouts:

  **Mosaic**: `grid-auto-rows: 1px` caused secondary elements to collapse into
  near-zero height tracks, rendering as thin horizontal lines. Tracks now start
  at `60px` and every figure has `min-height: 120px` so no element compresses
  into an illegible strip. Row spans were simplified (`small`=2, `medium`=3,
  `large`=4) to track the new row height without over-reserving space.

  **Uniform**: The figure used `aspect-ratio` with absolutely positioned image
  and caption inside `overflow: hidden`, which clipped captions at the cell
  boundary and truncated long titles. The figure no longer constrains its
  height; the image uses `height: auto` with `aspect-ratio` on the image
  element itself, and the caption flows below with `max-height: none` and
  `overflow: visible` so multi-line titles never clip or invade adjacent rows.

  All images retain `object-fit: cover`, `object-position: center center`,
  `width: 100%` across every layout. Added unit tests and Playwright visual
  tests (light + dark) verifying mosaic element heights and uniform caption
  visibility.

- ce389b1: `strata-grille`: fixed divider overflow in the `gap="medium"` variant. Dividers
  were computed with the union of two adjacent cells' extents, so a vertical rule
  could span a taller cell and cross into a shorter cell's row gutter (and the
  mirror for horizontal rules). Each separator now spans only the overlap of its
  two adjacent cells, so gutters stay completely clean, line ends coincide with
  cell boundaries, intersections never accumulate thickness, and every divider
  stays crisp at exactly 1px. Gap continues to control only cell spacing and
  divider color only the tone; no public API changed.
- 4df1c45: `strata-grille`: fixed inconsistent divider weight caused by subpixel
  rendering. Separator positions and sizes were computed as fractional pixel
  values (`(right + left) / 2`, `(bottom + top) / 2`), so a 1px rule anti-aliased
  across two pixel columns and some lines rendered visibly thicker than others.
  Every separator is now snapped to whole pixels in the single centralized
  rendering point, keeping all dividers crisp at exactly 1px with no thickness
  accumulation at row/column intersections. Gap continues to control only cell
  spacing and divider color only the tone.
- 1ed8bea: `strata-heading-anchors` deja de ser un componente público independiente. Su capacidad (generación de IDs de encabezado y anclajes permanentes `#`) se integra de forma transversal en `strata-prose`, que ahora aplica anclajes a los encabezados de su contenido automáticamente. La generación de IDs sigue siendo una única utilidad interna (`collectHeadings` / `applyHeadingAnchors`) compartida por `strata-toc`, `strata-prose` y el sistema editorial. Se eliminan las exportaciones públicas, el registro de catálogo y el componente `strata-heading-anchors`.
- 66c9f2d: Se añaden claves traducidas (`field.clear`, `control.openCalendar`, `control.previousMonth`, `control.nextMonth`, `control.today`, `field.datePlaceholder`, `control.select`) al diccionario `es` y se añade una prueba de paridad `en`/`es` que falla si falta una clave en `es`. FileUpload y todos los componentes usan ahora el idioma resuelto (`lang`).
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
- f0e5fa1: `strata-page-header` recompuesto: fila de breadcrumb arriba (`strata-breadcrumb` con `<ol>` en light DOM), título como `h1` real con tipografía headline/serif (sin display), subtítulo debajo, metadatos en su fila y acciones alineadas al final y centradas respecto al título, con apilado ordenado en móvil. Slots `breadcrumb`, `meta` y `actions` preservados.
- 3532d72: `strata-page-layout` rebuilt on container queries with editorial rails

  - Distribution now responds to the component's own width via inline-size
    container queries (`container-name: strata-page-layout`): compact stacks
    article-first, reading (>= 48rem) pairs the article with one rail and
    presents a second aside as a section after it, editorial (>= 70rem) shows
    start · article · end. Thresholds derive from the 560px reading measure and
    functional rail floors instead of the old 900/1200px viewport breakpoints,
    so the layout behaves correctly inside cards, panels and app shells.
  - Rails gain differentiated surfaces (subtle tint for the start/context
    navigation, default surface for the end/context panel) with filete border
    and large radius; the article keeps the editorial measure and stays
    visually dominant. Empty asides still collapse without phantom grid gaps.
  - `sticky` now engages only in the wide editorial distribution, caps rail
    height with `100vh`/`100dvh` fallback and scrolls long rail content
    internally.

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

- f0e5fa1: `strata-popover`: un único disparador (`carbon:chevron--down`), panel portaled a `document.body` con `position: fixed` (sin recorte por `overflow: hidden`, inversión arriba/abajo y ajuste al viewport), cierre con clic fuera/Escape, devolución del foco al disparador y sin errores de consola ni duplicación.
- 25c6201: Make the popover close button opt-in and drop the redundant header

  `strata-popover` no longer renders a header or `strata-close-button` by
  default — the panel starts directly with its content and dismissal stays
  conventional (Escape, outside click, trigger toggle). Set `closable` to show
  the header with an explicit close button, or `label` for a titled header
  without one. The catalog quick-view cards now mount the real closed trigger
  instead of an "Abrir" launcher, so every story has a single open mechanism.

- e0311f1: Reuse the shared focus-ring primitive in Popover and preserve its non-modal Escape and focus-restoration behavior.
- f0e5fa1: `strata-progress` y `strata-skeleton` tienen ahora un ancho intrínseco mínimo (`min-width` con token) para que sus previews y quick views no se encojan a 0 en contenedores flex centrados, sin romper su uso al 100% en layouts.
- d7c2fdb: Refine `strata-provenance` chromatic differentiation: relation markers now carry a distinct shape per relation type (origen, contrastado, derivado, adjunto) in addition to the tag hue, and each relation renders as a compact tinted chip paired with its text label so the chain remains readable in grayscale. Preview rows tighten alignment, keep discrete separators, and avoid presenting every record as an independent block.

  Fix global surface usage: `surface-hover` is no longer applied as a static background in gallery/image placeholders, element tags and the kanban priority chip (now `surface-subtle`); the kanban status note border returns to 1px. Replace the undefined `text-tertiary` token with `text-secondary` in catalog styles and the wiki scenario.

- 75d75c4: Prevent parent RadioGroup instances from including radios owned by nested RadioGroup instances.
- f0e5fa1: Controles interactivos (Button, IconButton, CloseButton, TextField, NumberField, Textarea, Select, DateField, SearchField, FileUpload, ThemeToggle, Tab y el track de Switch) usan ahora el mismo radio (`--strata-radius-medium`) en todos los tamaños; el tamaño solo cambia altura, padding y tipografía. Grosor y color de borde idénticos entre variantes y entre Button e IconButton.
- d3d428e: `strata-references` numbering moves from `::marker` into a dedicated CSS grid column: ordinals render fully inside the entry, right-aligned in a fixed track that fits multi-digit numbers, with a uniform gap to the bibliographic content. Outside markers previously overflowed the list's left padding and were clipped by card stages and narrow containers.
- 9c05295: Move Spinner, Stepper, NumberField input, and Tooltip styles from the shared base stylesheet into their owning components while preserving shared base styles.
- 5c4539c: `strata-search-field` replaces the browser-native search cancel control with
  a STRATA clear button (`carbon:close`, `type="button"`, localized
  `field.clearSearch` aria-label). The button appears only when the field has a
  value; activating it clears the value, syncs form-associated state and
  validation, emits `strata-input` and `strata-change`, returns focus to the
  input and never submits the parent form. WebKit search decorations
  (`::-webkit-search-cancel-button` and friends) are suppressed via
  `appearance: none`. New i18n key `field.clearSearch` (en/es) in core.
- f0e5fa1: `strata-select` es ahora un componente propio con disparador y `carbon:chevron--down`, listbox (`role=listbox`) en capa flotante sin recorte, opción activa/seleccionada distinguibles sin solo color, `options` y `<option>/<optgroup>` en slot, opción deshabilitada, placeholder, búsqueda por tecleo, teclado completo, cierre por clic fuera, scroll interno con altura máxima, estados error/disabled/required y validación `valueMissing` traducida. Valor de formulario vía `ElementInternals`; SSR legible y valor correcto en POST del adaptador ASP.NET.
- cd1438a: Give the Select popup listbox an explicit accessible name linked to its field label or displayed value.
- 7531611: Document and test the shared anatomy boundaries for Checkbox, Radio, RadioGroup, Switch, and ThemeToggle without changing their public contracts.
- 44560a9: Apply a system-wide semantic color language to STRATA. Every component that communicates a review, validation, notification or upload state now colors both its indicator and its text label with matching semantic tokens (status-success/warning/error/info), never Teal for success states. ReviewChecklist marks are now geometrically perfect circles (aspect-ratio: 1 / 1, flex-shrink: 0, box-sizing: border-box, place-items: center). NotificationItem, UploadQueue, EditorFrame, CopyField and CodeBlock status labels now match their indicator color. EditorFrame no longer uses Teal for the "saving" operation (uses info instead). No literal HEX added; all colors from existing semantic tokens.
- 6e9f0e5: Expand the functional color system into a centralized semantic palette. `tokens.json` now defines a five-role family per status — foreground, `Background`, `Border`, `Accent` and `Strong` — for `error`, `warning`, `success` and the new `statusInfo`, with independently designed light and dark values; `monochromeStatus` covers every role so `strictMonochrome` keeps working. Token validators now enforce the full contrast contract (text roles ≥4.5:1 on all surfaces and their own tint, accent ≥3:1, border ≥2:1).

  In components, `feedback-styles.ts` now resolves each tone (`neutral`, `info`, `success`, `warning`, `error`) to `--strata-feedback-fg/bg/border/accent/strong`, and Alert, MessageBar, Badge and NotificationItem consume those shared variables instead of per-component `color-mix` palettes. Alert gains a `neutral` tone, keeps its semantic tint in snackbar mode (previously reset to a neutral surface), and `info` is now chromatic rather than monochrome. Badge keeps taxonomy hues strictly separate from status tones. Diff rows, ReviewChecklist marks, Correction and EditorFrame filetes now use the `-background`/`-accent` roles, and Button semantic colors use `-strong` fills and `-accent` outlines. Also fixes five components referencing the never-emitted `--strata-color-border` variable.

- b8cf964: Semantic color hardening: new `overlay`/`overlay-foreground` roles replace the last monochrome alias consumers (scrims, inverse ink, skeleton/progress tracks); the `gray*` monochrome ramp is retired while `black`/`white` remain as deprecated compatibility aliases. New `zIndex` token scale publishes `--strata-z-*` layer variables; floating components (sticky, progress, modal, drawer, message bar, popovers, alerts, drag overlays) now consume them instead of literal z-index values. Token validation now enforces required semantic roles, overlay contrast and z-layer ordering.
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
- 9c1f39c: Refine `strata-slideshow` into a premium editorial slideshow where the background image fills the viewport and all navigation controls live inside it. Navigation modes are `none`, `dots`, and `arrows-dots`. Dots are small horizontal rectangles at the top; arrows reuse `strata-icon-button` vertically centered inside the image; playback is an icon-only button on the right side of the content area. Container queries drive compact/standard/expanded composition; autoplay supports pauseOnHover/pauseOnFocus, loop, and fade/slide/none transitions. All colors now use STRATA semantic tokens (no raw colors or box-shadow), dots are clearly visible in active/inactive/hover/focus states, editorial text (eyebrow, heading, description, text) and actions (primary/secondary) are supported inside every slide, and the component renders correctly in both light and dark themes.
- a1a32a2: `strata-slideshow` iteration 3: fixed the Shadow DOM styling defect that made it
  impossible to style descendants of projected slot content. The slideshow now
  owns the editorial rendering through a typed content API (`eyebrow`,
  `heading`, `description`, `text`, `image` attributes plus a JSON `actions`
  attribute) instead of styling slotted descendants, so every editorial element
  is styleable from shadow CSS.

  Editorial redesign: each slide shows category, title, description, optional
  complementary text and primary/secondary actions as STRATA buttons; the image
  fills the viewport and the content sits bottom-left with safe margins and a
  controlled reading measure. A progressive bottom overlay guarantees contrast
  for white text on both light and dark photographs without filtering the text,
  in both STRATA themes.

  Indicators: permanently visible capsule dots with real contrast, an active dot
  that is wider and clearly color-differentiated, plus hover and focus-visible
  feedback. All colors use STRATA semantic tokens (no raw colors, no box-shadow,
  no direct Radix scales).

  Catalog: eight representative demos (editorial hero, editorial with actions,
  image variants with light and dark photographs, without image, light theme,
  dark theme, compact/responsive, navigation variants) plus unit, lint,
  typecheck, build and Playwright visual/accessibility coverage.

- 51f4bcd: fix(sortable): correct last-item drag and drop positioning. The hidden drag item was included in drop-target candidate lists, causing it to be selected as the nearest target when dragging upward (its zero-size rect reports center at viewport 0,0), which triggered an early return and left the placeholder stuck. The drag item is now excluded from candidate targets during pointer move.
- ffe1f99: Make every package entrypoint importable in plain Node (SSR, tooling): `src/ssr-dom.ts` installs inert DOM globals (`HTMLElement`, `customElements` no-op registry, `document`/`window` stubs) only when they are absent, so element classes evaluate without registering or rendering anything on the server. Real browsers and DOM shims are untouched.
- 7be058b: Unified semantic status language via a single internal `StatusIndicator` primitive (`statusIndicatorStyles` in `utils/`): four `data-status` geometries — warning triangle, error square (discreet `radius-small` corners), success circle, info diamond — all inscribed in one `--strata-status-indicator-size` box (8px default) and inked with `currentColor` so each context supplies its own semantic color. `strata-badge` tones now render this indicator instead of the uniform bullet; `strata-audit-event`'s status dot and `strata-notification-item`'s level marker reuse the same primitive. Provenance keeps its hue taxonomy markers (source type ≠ status), Timeline keeps its structural axis markers, and Alert/MessageBar keep panel-scale Carbon icons — the primitive targets compact indicators only.
- 06d3d6d: Unify custom event names under the `strata-` prefix. `strata-tabs`, `strata-pagination`, `strata-accordion-item`, `strata-message-bar`, `strata-modal`, `strata-drawer`, `strata-popover` and `strata-badge` now emit canonical `strata-*` events (e.g. `strata-tab-change`, `strata-pagination-change`, `strata-modal-before-close`, `strata-remove`) in addition to the previous unprefixed names, which keep firing as deprecated aliases during the `next` line. `strata-modal-before-close` stays cancelable and `preventDefault()` on either name blocks the close; internal design-system listeners were migrated to the canonical names, and `HTMLElementEventMap` types both spellings.
- 2a255b0: `strata-switch` adopta la silueta convencional de un toggle: pista píldora de 44×24 px con thumb circular de 18 px (antes un cuadrado de 20 px con radio medio que apenas se desplazaba). Estado OFF: pista `border-subtle` con knob claro (`overlay-foreground`, constante en ambos temas); ON: pista `action-primary`/`action-hover` con knob `action-foreground`. Hover, `:active` (respuesta breve con `scale`), `focus-visible`, disabled y `prefers-reduced-motion` redefinidos. El `label` ahora se muestra visiblemente junto a la pista (patrón de `strata-checkbox`) y acepta contenido slotted; sigue siendo el nombre accesible del `role="switch"`.

  `strata-sticky` ya no falla en DOMs sin `window.matchMedia` (entornos de test y webviews antiguos): la consulta `min-width` se omite de forma defensiva.

  `strata-page-layout` detecta un `strata-sticky` asignado a `aside-start` y estira ese rail a toda la altura de la fila (`data-sticky-start`): el posicionamiento sticky está limitado por el bloque contenedor y un rail de altura automática no dejaba recorrido al elemento fijado. Los rails sin `strata-sticky` conservan su tamaño compacto.

  `strata-article-nav` suaviza el hover con una transición de `background` según los tokens de motion.

- 0882b1c: Improve Tabs accessibility relationships, slot updates, and disabled-tab keyboard navigation.
- f36b052: TableOfContents editorial navigation refinement. Fixes a shared-stylesheet collision where the base `nav ol` flex/mono rule collapsed the rail variant and laid the list out as a wrapped row; the list is now a true vertical index and the rail a tick minimap whose marks indent with heading depth. Adds hierarchical numbering that skips consumer-provided figures, `aria-controls` on collapsible toggles, an optional `progress` hairline (real `progressbar`, same scroll pass), nested-scroll-container spy via capture-phase scroll listening, container-query compaction, and a shadow-enforced 280px/56px measure that survives outer `max-width:100%` host overrides.
- 396a1e0: Localize `strata-viewer-settings` labels and option text through the built-in i18n dictionaries (`control.setting*` / `control.option*`) instead of hardcoded Spanish defaults and raw option values, so the control renders "Theme"/"dark" under `lang="en"` and "Tema"/"oscuro" under `lang="es"`. Custom `*Label` properties still win.
- 1948202: Visual refinement: `borderStrong` moves to sand.10/sandDark.10 so control boundaries meet ~3:1 contrast (validator-enforced); new `textDisabled` semantic role fixes previously unresolved `--strata-color-text-disabled` consumers; form fields, selects, copy fields, steppers, filter selects and pagination share `radius-medium` geometry with buttons; text-level links in Provenance, Annotation and RelationshipGraph unify on `accentLink`.

  Follow-up: `surfaceHover` now resolves to a light Teal tint (teal.3/tealDark.3) so hover states share the interaction chromatic language; control heights migrate to `controlHeight` tokens (fields 44px→40px medium, compact 36px→32px small); Button outlined/elevated borders move to `borderStrong`; `strata-provenance` items accept an optional taxonomy `hue` (auto-derived from the relation label) rendered as a marker dot plus inked relation label, with serif titles and row hover.

- 9806093: Promote `strata-theme-toggle` into the Wiki profile so ASP.NET content hosts can use the reduced `strata-wiki.js` bundle without losing theme selection. The ASP.NET adapter now publishes all three profile partitions, verifies Wiki registration independently, and validates the final NuGet package payload.
- 6713219: Move the app-shell drawer toggle into the header row and collapse it to an icon-only control on narrow shells; adapt the knowledge workspace scenario with container-query breakpoints, a two-row mobile header and compact spacing; report the effective preview width in canvas viewport labels.
- Updated dependencies [7c5ab66]
- Updated dependencies [907c021]
- Updated dependencies [53b104a]
- Updated dependencies [81c50f8]
- Updated dependencies [fcdb9ed]
- Updated dependencies [ddc89ba]
- Updated dependencies [b23709e]
- Updated dependencies [f0e5fa1]
- Updated dependencies [5364bed]
- Updated dependencies [5c4539c]
- Updated dependencies [66c9f2d]
- Updated dependencies [1a22172]
- Updated dependencies [d0da5e9]
- Updated dependencies [5c4539c]
- Updated dependencies [6e9f0e5]
- Updated dependencies [b8cf964]
- Updated dependencies [b340839]
- Updated dependencies [3002409]
- Updated dependencies [1948202]
- Updated dependencies [7b69141]
  - @strata-design-system/core@0.3.0-beta.1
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
