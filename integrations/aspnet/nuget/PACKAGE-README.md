# StrataDesignSystem.Web

STRATA Design System for ASP.NET Core. Install this package to serve STRATA's CSS, fonts and JavaScript via [Static Web Assets](https://learn.microsoft.com/aspnet/core/razor-pages/ui-class) at `/_content/StrataDesignSystem.Web/` — no file copying required.

## Installation

```bash
dotnet add package StrataDesignSystem.Web
```

## Environment notes

- **Development**: `/_content/StrataDesignSystem.Web/*` is served automatically (verified: 200, `text/css` / `text/javascript` / `application/json`).
- **Published app (Production)**: works out of the box on .NET 9+ templates (`MapStaticAssets()`). On .NET 8-style minimal hosting (`app.UseStaticFiles()`), add `builder.WebHost.UseStaticWebAssets();` when not in Development — otherwise the `/_content/…` assets are not served in Production.

## `_Layout.cshtml` snippet

```html
<!doctype html>
<html lang="en" data-theme="@(ViewData["Theme"]?.ToString() ?? "")">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet"
          href="~/_content/StrataDesignSystem.Web/strata-fonts.css"
          asp-append-version="true" />
    <link rel="stylesheet"
          href="~/_content/StrataDesignSystem.Web/strata.css"
          asp-append-version="true" />
    <script type="module"
            src="~/_content/StrataDesignSystem.Web/strata-wiki.js"
            asp-append-version="true"></script>
  </head>
  <body>
    <main class="strata-prose">@RenderBody()</main>
  </body>
</html>
```

## CSP requirements

```
default-src 'self';
script-src 'self';
style-src 'self' https://fonts.googleapis.com;
style-src-attr 'unsafe-inline';
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data:;
```

No `'unsafe-inline'` in `script-src` and no `'unsafe-eval'` are ever required.

## Google Fonts notice

`strata-fonts.css` loads Source Serif 4, Source Sans 3 and Source Code Pro from `fonts.googleapis.com`. This requires `style-src https://fonts.googleapis.com` and `font-src https://fonts.gstatic.com` in your CSP.

## Updating

Upgrade to the latest version:

```bash
dotnet add package StrataDesignSystem.Web
```

The assets are served directly from the package; no manual file copying is needed.


## Wiki profile

Wiki and content hosts should load `strata-wiki.js` instead of `strata.js`.
It includes the `wiki` component profile, including `strata-theme-toggle`,
while excluding media and optional extra components. Hosts that need the full
component catalogue can continue to load `strata.js`. Never load both bundles
on the same page.
