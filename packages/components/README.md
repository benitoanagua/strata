# @strata-design-system/components

STRATA Web Components built with [Lit](https://lit.dev). Framework-agnostic custom elements (`<strata-button>`, `<strata-card>`, `<strata-tabs>`, …) for editorial interfaces.

## Install

```bash
npm install @strata-design-system/components lit
```

`lit` (^3.3) is a peer dependency so your application keeps a single copy of it.

## Usage

```ts
import "@strata-design-system/components"; // registers every element
import "@strata-design-system/components/styles.css"; // component + token styles
```

```html
<strata-button>Subscribe</strata-button>
```

Optional: load the typefaces with `@strata-design-system/tokens/fonts.css` and switch themes with `setStrataTheme("dark")` from `@strata-design-system/core`.

The package is ESM-only and registers custom elements as an import side effect, so import it on the client. For SSR frameworks, import it from client-only code.

## Icons

Use `iconify-icon` directly:

```html
<iconify-icon icon="carbon:add"></iconify-icon>
```

`@iconify-json/carbon` is the only permitted icon collection. The collection is registered locally so application rendering does not depend on the public Iconify API.

## Compatibility

Evergreen browsers with custom elements, Shadow DOM and `adoptedStyleSheets`. Node >= 18 for tooling.

## License

MIT
