# @strata/integration-aspnet

Static web asset adapter for **ASP.NET Core MVC / Razor** hosts (such as MamayaWiki) that consume STRATA without Node.js in their repository and serve static files under a strict Content Security Policy (CSP).

## Build the artifact

```bash
pnpm --filter @strata/integration-aspnet build
```

Output directory: `integrations/aspnet/dist/strata-web/` (gitignored; generated on demand). It emits **only** these five files:

| File               | Contents                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `strata.css`       | `@strata-design-system/tokens` + `@strata-design-system/components` + `@strata-design-system/prose` + `:not(:defined)` anti-FOUC rules |
| `strata-fonts.css` | Google Fonts `@import` (`Source Serif 4`, `Source Sans 3`, `Source Code Pro`) + `--strata-font-*` root custom properties               |
| `strata.js`        | Self-contained ES module (`components` + `lit` + `iconify-icon` + bundled `carbon:*` icons); zero bare specifiers, zero importmap      |
| `strata-wiki.js`   | Slim bundle for wiki hosts: same self-contained contract, but only the `wiki` profile components (see below)                           |
| `manifest.json`    | Schema metadata (`strataVersion`, `gitSha`, `generatedAt`, SHA-256 hashes & byte sizes of the assets, `elements`, `profiles`, `fonts`) |

`manifest.json` also carries a `profiles` map (`wiki`, `media`, `extra`) with the element list each profile registers. `strata-wiki.js` registers exactly the `wiki` profile elements; `strata.js` registers everything (backward compatible). The `wiki` profile includes `strata-theme-toggle` because theme selection is a core host capability. Choose `strata-wiki.js` for content/wiki hosts that do not need gallery/carousel/media components. The wiki profile is broad by design (ADR-0002: knowledge, navigation, forms, review, provenance, prose, history and audit), so the saving today is the media/extra surface only — measured at `0.2.0-next.5`+fixes: ~157 kB vs ~135 kB gzip (`strata.js` vs `strata-wiki.js`, self-contained with Lit). The build enforces gzip budgets (`strata.js` ≤ 170 kB, `strata-wiki.js` ≤ 145 kB) and fails when a bundle grows past its cap.

Asset hashes (`strata.css`, `strata-fonts.css`, `strata.js`) are deterministic across builds for identical inputs; only `manifest.json`'s `generatedAt` timestamp varies.

## Installation in an ASP.NET Core host

### Option A — NuGet package (recommended)

Install the `StrataDesignSystem.Web` package. Static Web Assets serve the files at `/_content/StrataDesignSystem.Web/` automatically — no file copying needed.

```bash
dotnet add package StrataDesignSystem.Web
```

Then use `~/_content/StrataDesignSystem.Web/strata-fonts.css` etc. in `_Layout.cshtml` (see snippet below).

> **Environments:** in Development the assets are served automatically. After
> `dotnet publish` they are served automatically too (on .NET 9+ templates via
> `MapStaticAssets()`; the assets are copied to `wwwroot/_content/` and listed
> in `*.staticwebassets.endpoints.json`). On **.NET 8-style pipelines**
> (`app.UseStaticFiles()` without `MapStaticAssets()`) you must add
> `builder.WebHost.UseStaticWebAssets();` outside Development, otherwise
> `/_content/…` returns errors in Production. Verified with Kestrel 10.0.15: Development
> (build output) → 200 for all four assets; published output in Production →
> 200 with `text/css` / `text/javascript` / `application/json`.

### Option B — Manual file copy

Copy the contents of `integrations/aspnet/dist/strata-web/` into `wwwroot/lib/strata/` in the ASP.NET Core project:

```text
wwwroot/lib/strata/
  strata.css
  strata-fonts.css
  strata.js
  strata-wiki.js   (optional — wiki-profile hosts)
  manifest.json
```

Then use `~/lib/strata/strata-fonts.css` etc. in `_Layout.cshtml`.

### Load order (`_Layout.cshtml`)

Load `strata-fonts.css` and `strata.css` in `<head>`, and load `strata-wiki.js` as a module for Wiki hosts. Use `strata.js` only when the host needs media or extra components.

**NuGet path** (`/_content/StrataDesignSystem.Web/`):

```html
<!doctype html>
<html lang="es" data-theme="@theme">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link
      rel="stylesheet"
      href="~/_content/StrataDesignSystem.Web/strata-fonts.css"
      asp-append-version="true"
    />
    <link
      rel="stylesheet"
      href="~/_content/StrataDesignSystem.Web/strata.css"
      asp-append-version="true"
    />
    <script
      type="module"
      src="~/_content/StrataDesignSystem.Web/strata-wiki.js"
      asp-append-version="true"
    ></script>
  </head>
  <body>
    <main class="strata-prose">@RenderBody()</main>
  </body>
</html>
```

**Manual copy path** (`~/lib/strata/`): replace `~/_content/StrataDesignSystem.Web/` with `~/lib/strata/` in all three asset references above.

## Content Security Policy (CSP)

Both `strata.js` and `strata-wiki.js` contain no `eval`, no `new Function`, and no bare module specifiers; Lit and `iconify-icon` use `adoptedStyleSheets` in Shadow DOM. Recommended CSP headers:

```text
default-src 'self';
script-src 'self';
style-src 'self' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data:;
```

- **No `'unsafe-inline'` in `script-src` and no `'unsafe-eval'`** are ever required.
- `https://fonts.googleapis.com` (`style-src`) and `https://fonts.gstatic.com` (`font-src`) match `manifest.json` `fonts.hosts` (`@import` in `strata-fonts.css` loads Google Fonts).
- **`style-src-attr 'unsafe-inline'` is NOT required.** No STRATA component sets the `style` attribute from its template: dynamic values go through CSSOM property writes (`element.style.setProperty`) or custom properties consumed by `adoptedStyleSheets`, neither of which CSP blocks. A strict policy without `style-src-attr` works for every component (verified by `packages/testing/visual/csp.spec.ts`).
- **No `connect-src` is needed for fonts.** `strata-fonts.css` loads Google Fonts via `@import`, which is governed by `style-src` (stylesheet) and `font-src` (font files) — never `connect-src`. `manifest.json` `fonts.hosts` lists exactly these two hosts.

### Self-hosted fonts (decision)

STRATA's design law keeps font files out of the repo, and `strata-fonts.css` intentionally loads them from Google Fonts. Self-hosting was evaluated for `0.2.0-next.3` and **rejected for now**: it would require shipping `.woff2` binaries inside the NuGet package (a law change plus a new pack step downloading `@fontsource/*` with checksum verification). If adopted later it will arrive as an opt-in `fonts="self"` adapter mode; until then the CSP above is the supported configuration.

## Light and dark theme contract

STRATA controls light/dark theme via the `data-theme` attribute on `<html>` (`document.documentElement`):

- `data-theme="light"` forces the light palette (`color-scheme: light`).
- `data-theme="dark"` forces the dark palette (`color-scheme: dark`).
- When `data-theme` is **omitted**, `strata.css` automatically follows `@media (prefers-color-scheme: dark)`.

### Applying theme before first paint (no inline `<script>`)

Because strict CSP forbids inline `<script>` tags in `<head>`, do **not** embed a theme-init inline script:

1. **Server-side (recommended for Razor / SSR, zero FOUC):** Persist the user's choice in a cookie (`strata-theme=dark|light`, `SameSite=Lax; Path=/; Max-Age=31536000`) or user profile, and render `data-theme` directly on `<html>` in `_Layout.cshtml`. Omit the attribute when `"auto"` so `prefers-color-scheme` applies immediately.

   `setStrataTheme` and `<strata-theme-toggle>` automatically write the `strata-theme` cookie alongside `localStorage` on every theme change, so the value is always present on the next server request with no extra code required.

2. **Client-side toggle & persistence:** Both bundles export `setStrataTheme(theme, root?)` and `getStrataTheme(root?)`. `<strata-theme-toggle>` reads from (in priority order) `data-theme` attribute, the `strata-theme` cookie, `localStorage`, and `prefers-color-scheme` — and writes all three on change.

```js
import { setStrataTheme, getStrataTheme } from "/lib/strata/strata-wiki.js";

setStrataTheme("dark"); // sets data-theme, cookie, localStorage, dispatches theme-change
```

## Icons (`carbon:*` only)

All Carbon icons referenced internally by STRATA components (`packages/components/src/carbon-icons.json`) are pre-registered inside `strata.js` via `addCollection` and resolve offline with zero network calls.

STRATA policy permits **only** `carbon:*` icons (`@iconify-json/carbon`). To register additional `carbon:*` icons used dynamically by your Razor views (e.g., `<strata-button icon="carbon:save">`) without hitting the public Iconify API under CSP, import `addIcon` or `addCollection` from `strata.js` in your static app module:

```js
import { addIcon, addCollection } from "/lib/strata/strata-wiki.js";

addIcon("carbon:save", {
  body: '<path fill="currentColor" d="..."/>',
  width: 32,
  height: 32,
});
```

## Native HTML `<form>` & Razor integration

All eleven STRATA form controls (`strata-text-field`, `strata-textarea`, `strata-search-field`, `strata-number-field`, `strata-date-field`, `strata-select`, `strata-checkbox`, `strata-radio`, `strata-radio-group`, `strata-switch`, `strata-slider`, `strata-file-upload`) and `strata-button` are form-associated (`static formAssociated = true` with `ElementInternals`):

- Standard `<form method="post">` + `@Html.AntiForgeryToken()` works directly: controls submit their `name`/`value` in `FormData` (and `File` entries for `strata-file-upload`), participate in `form.reset()`, `fieldset[disabled]`, `checkValidity()`, and `reportValidity()`, and render validation errors in their accessible `role="alert"` zone.
- `<strata-button type="submit">` invokes `form.requestSubmit(submitter)` (preserving `name`/`value`, `formaction`, `formmethod`, and `formnovalidate`); `<strata-button type="reset">` calls `form.reset()`.
- Server-side `ModelState` validation errors from Razor can be bound directly to `error` and `error-message="..."` attributes on any form control (kebab-case attribute, e.g. `error-message="@ModelState["Title"]..."`).

### TagHelpers (`asp-for` binding, STR-REQ-13)

The package also ships a Razor TagHelper (`StrataDesignSystem.Web.TagHelpers.StrataFormTagHelper`) that binds STRATA controls to view models. Register it once in `Views/_ViewImports.cshtml`:

```cshtml
@addTagHelper *, StrataDesignSystem.Web
```

Any targeted `strata-*` element carrying `asp-for` then gets `name`, `label` (from `DisplayName` or a humanized property name), `required` (from `[Required]`), `value`/`checked` (current model value) and — only when the field is invalid — `error` + `error-message` derived from `ModelState`. Attributes are omitted entirely for valid fields (Lit boolean-attribute semantics). Elements without `asp-for` are left untouched, so plain markup keeps working.

```razor
<strata-text-field asp-for="Name" label="Name" required></strata-text-field>
<strata-textarea asp-for="Body" rows="8"></strata-textarea>
<strata-checkbox asp-for="Subscribe"></strata-checkbox>
```

Supported tags: `strata-text-field`, `strata-textarea`, `strata-select`, `strata-number-field`, `strata-date-field`, `strata-search-field`, `strata-slider`, `strata-radio-group`, `strata-checkbox`, `strata-switch`, `strata-file-upload`. `integrations/aspnet/sample` demonstrates the binding end-to-end, including `ModelState` errors after a failed POST.

### Wiki profile bundle

Hosts that only render wiki/content pages (no galleries, carousels or media players) can load `strata-wiki.js` instead of `strata.js`. It registers the `wiki` component profile only — the element list is published in `manifest.json` under `profiles.wiki.elements`. The two bundles are interchangeable at the markup level for wiki-profile elements; do not mix them on the same page.

```html
<script
  type="module"
  src="~/_content/StrataDesignSystem.Web/strata-wiki.js"
  asp-append-version="true"
></script>
```

### Razor snippets for the SSR-oriented components

```razor
{{!-- Multiline field: value attribute carries the server-rendered text (newlines preserved) --}}
<strata-textarea name="Body" label="Contenido" rows="8" maxlength="5000" counter
                 value="@Model.Body" required
                 error="@(!ViewData.ModelState.IsValidField("Body"))"
                 error-message="@ViewData.ModelState["Body"]?.Errors.FirstOrDefault()?.ErrorMessage">
</strata-textarea>

{{!-- Grouping: real fieldset/legend; disabled propagates to the controls inside --}}
<strata-fieldset legend="Procedencia" hint="Origen geográfico del artículo.">
  <strata-select name="Region" label="Región" options="Andina|Litoral|Chaco" value="@Model.Region"></strata-select>
  <strata-form-row columns="2">
    <strata-text-field name="Source" label="Fuente" value="@Model.Source"></strata-text-field>
    <strata-date-field name="Date" label="Fecha" value="@Model.Date"></strata-date-field>
  </strata-form-row>
</strata-fieldset>

{{!-- Empty state: slot-based, readable before strata.js loads --}}
<strata-empty-state title="No hay artículos todavía" icon="carbon:document" variant="default">
  <p>Aún no hay contenido en esta sección.</p>
  <strata-button slot="actions" variant="filled" label="Crear artículo" href="/articulos/nuevo"></strata-button>
</strata-empty-state>

{{!-- Entity ficha: native dl/dt/dd rows rendered by the server --}}
<strata-description-list label="Ficha del artículo">
  <div><dt>Autor</dt><dd>@Model.Author</dd></div>
  <div><dt>Estado</dt><dd><strata-badge tone="success" label="Publicado"></strata-badge></dd></div>
  <div><dt>Licencia</dt><dd>@Model.License</dd></div>
</strata-description-list>

{{!-- Server-rendered table: the slotted <table> wins over columns/rows props --}}
<strata-data-table>
  <table>
    <thead><tr><th>Autor</th><th class="numeric">Artículos</th></tr></thead>
    <tbody>
      @foreach (var u in Model.Users)
      {
        <tr><td>@u.Name</td><td class="numeric">@u.Count</td></tr>
      }
    </tbody>
  </table>
</strata-data-table>

{{!-- Destructive confirmation: submit click opens an accessible modal first --}}
<strata-form-actions>
  <strata-button type="submit" label="Guardar" variant="filled" name="intent" value="save"></strata-button>
  <strata-button type="submit" label="Eliminar" color="error" variant="outlined"
                 name="intent" value="delete"
                 confirm-title="Eliminar artículo"
                 confirm-message="Esta acción no se puede deshacer."
                 confirm-label="Sí, eliminar"></strata-button>
</strata-form-actions>
```

## Progressive enhancement & anti-FOUC

`strata.css` includes `:not(:defined)` rules at the end of the stylesheet:

- Content inside undefined custom elements stays **visible** (`display: block` / `inline-block` / `inline-flex` with matching `min-height` and token typography) so SSR HTML is immediately readable before `strata.js` upgrades elements.
- Closed overlays (`strata-modal:not(:defined):not([open])`, `strata-drawer:not(:defined):not([open])`, `strata-message-bar:not(:defined):not([open])`, and `strata-popover` body content when `:not([open])`) remain hidden until opened or upgraded.

## Updating the bundle

1. Pull or build the updated STRATA packages: `pnpm build` (which builds `tokens`, `core`, `components`, `prose`, and `@strata/integration-aspnet`).
2. Copy the new `integrations/aspnet/dist/strata-web/*` files into the host's `wwwroot/lib/strata/`.
3. Verify integrity against `manifest.json` (`strataVersion`, `files[].sha256`, `files[].bytes`, `elements`).
