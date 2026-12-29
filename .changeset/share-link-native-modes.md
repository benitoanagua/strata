---
"@strata-design-system/tokens": patch
"@strata-design-system/core": minor
"@strata-design-system/components": minor
"@strata-design-system/prose": patch
---

refactor(share): `strata-share` pasa a ser una acción genérica de compartir en Core → Actions, sin redes sociales

**Breaking change:**

- Eliminadas las redes sociales (`x`, `facebook`, `linkedin`, `whatsapp`, `telegram`, `email`) y las props `networks` y `direction`, junto con la exportación `STRATA_SHARE_NETWORKS`. Share ya no renderiza iconos de proveedores ni construye URLs de difusión.

**Nueva API:**

- `mode="link"` (por defecto): copia `url` (o `location.href`) al portapapeles con fallback `execCommand`, confirmación visible y error real.
- `mode="native"`: usa Web Share API (`navigator.share` con `title`/`text`/`url`) cuando existe; si no, copia el enlace. `AbortError` se ignora en silencio.
- Props `url`, `title`, `text`, `label`, `tooltip`, `disabled`, `variant` y `size`; el control es un `strata-button` real (hereda hover, focus-visible, active, disabled y loading).
- Nuevo evento `strata-share` con `detail { mode, method, url, title, text }` (`method`: `clipboard` | `web-share` | `fallback-copy`).
- Nuevas claves i18n `common.copyLink` y `common.shareFailed` (en/es).

Share nunca genera enlaces públicos ni modifica permisos: la política de acceso pertenece al consumidor. MamayaWiki usa `mode="link"` de forma exclusiva.
