# Migration guide — 0.2.0-next.5 → 0.3.0-beta.1

STRATA moves from the `next` prerelease channel to the `beta` channel. The four
public packages (`@strata-design-system/tokens`, `core`, `components`, `prose`)
are versioned as a fixed group and all ship `0.3.0-beta.1`.

## Install

```bash
# npm
npm install @strata-design-system/components@beta

# ASP.NET Core / NuGet
dotnet add package StrataDesignSystem.Web --version 0.3.0-beta.1
```

Do not mix `next` and `beta` dist-tags in the same application.

## Breaking changes

### `strata-share`

The social-network sharing API is removed. `networks`, `direction` and the
`STRATA_SHARE_NETWORKS` export no longer exist.

- `mode="link"` (default) copies `url` (or `location.href`) to the clipboard.
- `mode="native"` uses the Web Share API when available, clipboard otherwise.
- New `strata-share` event with `detail { mode, method, url, title, text }`.

Share never generates public links; access policy stays with the consumer.

### `strata-surface`

`variant` now accepts only `default`, `muted` and `ink`:

- `paper` is renamed to `default`.
- The print-treatment variants (`halftone-am`, `stochastic-fm`, `line-screen-0`,
  `line-screen-45`, `crosshatch`, `frosted`) are removed.
- `ink` is now an always-dark surface that manages a `data-theme="dark"`
  context for slotted descendants; an explicit consumer `data-theme` is never
  overridden.

### `strata-carousel`

The public API was redesigned around container queries:

- Removed: `desktop`, `mobile`, `showArrows`, `counter`.
- Added: `minItemWidth`, `maxItemWidth`, `navigation`
  (`none`/`arrows`/`dots`/`arrows-dots`), `disabled`, `initialIndex`.
- `strata-carousel-change` event `source` values changed; `visible` is now
  layout-derived.

### `strata-badge`

- `variant="filter"` is removed; FilterBar chips use the standard interactive
  Badge. Interactive pressed is now a selected state (tint + accent
  border/label).
- Semantic tones lead with an 8px bullet marker instead of a Carbon glyph.
- `tone` takes precedence over `hue`.

### `strata-overlay` → `strata-tile`

`strata-overlay`, its types and styles are removed. `strata-tile` is the
faithful successor — migrate element names and imports.

### Distribution profiles

The canonical three-profile model (`wiki`, `media`, `extra`) is defined in
`packages/components/src/ComponentCatalog.ts` and `manifest.json`. The Wiki
profile no longer registers the redundant `strata-context-switcher` wrapper —
use `strata-select` or host-owned context patterns instead. The root entrypoint
(`strata.js`) remains backwards compatible and registers everything.

## Behavioral changes (no API break)

- **Event names.** Component events now use the canonical `strata-` prefix
  (e.g. `strata-modal-open`, `strata-drawer-close`, `strata-tab-change`). The
  unprefixed names are still emitted as deprecated aliases during the beta;
  migrate listeners to the prefixed names. All emitted events are typed in
  `HTMLElementEventMap`.
- **`strata-avatar`.** `variant="auto"` is the new default: photo when `src`
  is set, initials derived from `label` otherwise, with fallback on image
  error. `size` (`small`/`medium`/`large`) and `initials` were added.
- **`strata-card`.** The `media` region is strictly optional and reactive;
  new `media-ratio` property. The author renders through `strata-avatar`.
- **`strata-pagination`** was reworked (labelled previous/next, windowed page
  list, `aria-current`); `strata-cursor-pagination` contract is unchanged.
- **`strata-date-field` / `strata-select`** now render custom STRATA popups
  (calendar, combobox listbox). Public attributes, form association and
  `strata-input`/`strata-change` events are unchanged.
- **i18n.** Built-in `en`/`es` dictionaries; override or extend with
  `registerStrataI18n(lang, partial)` from `@strata-design-system/components`.
  Host-provided attributes always win.
- **Accessibility.** `forced-colors` support and RTL logical properties were
  added across components; several ARIA/semantics fixes landed (see the
  per-package changelog).

## ASP.NET Core consumers

`StrataDesignSystem.Web` `0.3.0-beta.1` ships the same static assets plus the
Wiki profile bundle:

```html
<link
  rel="stylesheet"
  href="~/_content/StrataDesignSystem.Web/strata-fonts.css"
/>
<link rel="stylesheet" href="~/_content/StrataDesignSystem.Web/strata.css" />
<script src="~/_content/StrataDesignSystem.Web/strata-wiki.js"></script>
```

- Use `strata-wiki.js` **or** `strata.js`, never both — they register the same
  custom elements and would conflict.
- `manifest.json` now describes the `wiki`, `media` and `extra` profiles.
- Razor TagHelpers are available via
  `@addTagHelper *, StrataDesignSystem.Web` (see `integrations/aspnet/README.md`).
- The package still targets `net8.0` and `net10.0`.

## Steps

1. Bump the package references to `0.3.0-beta.1` (or the `beta` dist-tag).
2. Fix the breaking changes above (`share`, `surface`, `carousel`, `badge`,
   `overlay`→`tile`, ContextSwitcher usage).
3. Rename event listeners to the `strata-` prefixed names.
4. For ASP.NET consumers, decide between `strata.js` and `strata-wiki.js` and
   update the script tag; register TagHelpers if adopting them.
5. Run the consumer's build and smoke-test theme toggle, forms and overlays.

Full change detail lives in each package's `CHANGELOG.md` under
`## 0.3.0-beta.1`.
