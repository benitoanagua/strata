# Registro de adopción — MamayaWiki

- **Documento:** STRATA-CONSUMERS-MAMAYAWIKI
- **Fecha:** 2026-12-06
- **Consumidor:** MamayaWiki (`StrataDesignSystem.Web` 0.2.0-next.2, primer consumidor real)
- **Entradas:** `docs/design/strata-requests.md` (19 solicitudes STR-REQ-01…19) y
  `docs/design/strata-adoption.md` (desviaciones D-01…D-14) del repositorio MamayaWiki,
  más los defectos visuales VIS-01…07 observados en sus capturas.
- **Rama de trabajo:** `feat/mamayawiki-feedback`

Este registro verifica cada solicitud contra el código actual de STRATA
(`main` + esta rama) y asigna la decisión de API y el paquete de trabajo (WP).

## Línea base

- `pnpm check` en `main` (`729d756`): **PASA** (audit, prettier, lint, typecheck,
  tests, build, build:catalog, verify:packages).
- Tamaños base del adaptador ASP.NET (`integrations/aspnet` build):
  `strata.js` 521 036 B, `strata.css` 73 323 B, `strata-fonts.css` 530 B.
- Limitación de revisión: las capturas PNG de MamayaWiki (`/tmp/opencode/shots`,
  227 archivos) no pudieron inspeccionarse visualmente en este entorno (el modelo
  no soporta imágenes). Los defectos VIS se toman de la descripción detallada del
  encargo y se confirman contra el código/CSS de STRATA donde es posible.

## Tabla de solicitudes

| ID         | Solicitud                                   | Verificación contra código actual                                                                                                                                                                                                                                                                                                                | Estado inicial             | WP              | Decisión de API                                                                                                                                                                                                                            |
| ---------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| STR-REQ-01 | App shell                                   | No existe `strata-app-shell`/`strata-shell`; `strata-page-layout` es layout editorial de lectura, no shell de app                                                                                                                                                                                                                                | Pendiente                  | WP3             | Nuevo `strata-app-shell` con slots `header`/`sidebar`/`content`, `collapsible="auto\|never"`, token `--strata-layout-sidebar-width`, drawer bajo 900 px                                                                                    |
| STR-REQ-02 | Page header                                 | No existe; `strata-section-header` usa `role="heading"`, sin `h1` real                                                                                                                                                                                                                                                                           | Pendiente                  | WP3             | Nuevo `strata-page-header` con `heading`, `level` (h1 por defecto), `subheading`, slots `breadcrumb`/`meta`/`actions`                                                                                                                      |
| STR-REQ-03 | Barra de filtros GET                        | `strata-filter-bar`/`strata-filters` es barra de facetas JS con estado en cliente; no serializa a URL                                                                                                                                                                                                                                            | Pendiente                  | WP3             | Extender `strata-filter-bar` con modo declarativo `<form method="get">` en light DOM (sin estado cliente), fieldset/legend, acciones agrupadas                                                                                             |
| STR-REQ-04 | Lista con metadatos/badge/acciones          | `strata-entry` existe (usado por MamayaWiki); `strata-list-item` tiene rol inválido (ver 18) y `strata-list` fija estilos inline (ver 15)                                                                                                                                                                                                        | Parcial → cubierto por WP2 | WP2             | `strata-list-item` corregido + `highlight` con `<mark>` seguro en `strata-entry`/`strata-list-item`                                                                                                                                        |
| STR-REQ-05 | Timeline y diff                             | `strata-timeline` y `strata-diff` existen; `strata-diff` implementa comparador real                                                                                                                                                                                                                                                              | Resuelta                   | WP7 (Release B) | `strata-timeline` (light DOM `<ol>`) y `strata-diff` (`old`/`new`, `mode="unified\|side-by-side"`, marcas textuales no solo color)                                                                                                         |
| STR-REQ-06 | Valor copiable                              | No existe                                                                                                                                                                                                                                                                                                                                        | Pendiente                  | WP7 (Release B) | Nuevo `strata-copy-field` (`label`, `value`, `navigator.clipboard` con fallback, `aria-live`)                                                                                                                                              |
| STR-REQ-07 | Tarjeta de autenticación                    | No existe; `strata-card` es editorial                                                                                                                                                                                                                                                                                                            | Pendiente                  | WP3             | Nuevo `strata-auth-card` (h1 real, descripción, acción primaria, medida de lectura por token)                                                                                                                                              |
| STR-REQ-08 | Lista de organizaciones con acción por ítem | `strata-entry` no admite `<form>` por ítem; `strata-list-item` tampoco                                                                                                                                                                                                                                                                           | Pendiente                  | WP2/WP3         | Slot por defecto de `strata-entry`/`strata-list-item` admite light DOM arbitrario (un `<form>` por ítem); documentar patrón en catálogo                                                                                                    |
| STR-REQ-09 | Textos internos en español                  | Confirmado: literales en inglés en `ThemeToggle.ts:45-46`, `Alert.ts:213`, `Select.ts:208`, `Menu.ts:27`, `Popover.ts:67-70`, `Pagination`, `EmptyState` (props por defecto), `Breadcrumb.ts:25`, `Nav.ts:66`, `FilterBar` (varios `aria-label`), `utils/formAssociated.ts` (mensajes de validación), y ~40 `label`/`aria-label` por defecto más | Pendiente                  | WP1             | Diccionario i18n integrado `es`/`en` en el paquete, `lang` del documento/elemento con fallback `en`, `StrataI18n.register(lang, partial)` extensible, atributos del host siempre ganan, sin fetch                                          |
| STR-REQ-10 | Resultados con fragmento y término marcado  | `strata-entry` tiene `excerpt` pero sin resaltado del término                                                                                                                                                                                                                                                                                    | Pendiente                  | WP2             | Atributo `highlight` en `strata-entry`/`strata-list-item`: `<mark>` generado de forma segura (texto, nunca HTML)                                                                                                                           |
| STR-REQ-11 | Paginación por cursor                       | `strata-pagination` es numérica con estado JS (`pagination-change`), sin modo URL ni `range` textual                                                                                                                                                                                                                                             | Pendiente                  | WP7 (Release B) | `mode="cursor"` con `previous`/`next` por URL + `range` textual; SSR-first                                                                                                                                                                 |
| STR-REQ-12 | Guarda de cambios sin guardar               | No existe; lo implementa `app.js` del host                                                                                                                                                                                                                                                                                                       | Pendiente                  | WP4             | `strata-dirty-guard` (atributo en `<form>` o módulo): escucha `strata-input`/`strata-change` + `input`/`change` nativos, `data-dirty`, `beforeunload` solo si hay cambios, limpia en submit/reset, i18n                                    |
| STR-REQ-13 | TagHelpers Razor                            | El paquete entrega assets + `StrataFormTagHelper`; MamayaWiki puede migrar desde su helper propio `ModelStateErrors`                                                                                                                                                                                                                             | Resuelta                   | WP8 (Release B) | `StrataFormTagHelper` en el paquete NuGet `StrataDesignSystem.Web` (o RCL existente, justificado): TagHelpers para text-field/textarea/select/checkbox/button con `asp-for`, `ModelState`, `required`, `aria-describedby`                  |
| STR-REQ-14 | Fuentes autoalojadas                        | Ley de diseño: fuentes solo desde Google Fonts/CDN, nunca archivos en el repo                                                                                                                                                                                                                                                                    | Pendiente                  | WP5             | Modo `fonts="self"` del adaptador ASP.NET: .woff2 (OFL) descargadas en pack desde paquete npm de fuentes vía mirror, sha256 verificado, solo en artefacto NuGet, nunca commiteadas. Si la ley lo impide, propuesta de enmienda sin aplicar |
| STR-REQ-15 | CSP sin `style-src-attr`                    | Confirmado: `List.ts:72` usa `style=${`--_cols:N}`; mismo patrón en progress, skeleton, gallery, carousel, slideshow, toc, sortable, reading-progress                                                                                                                                                                                            | Resuelta                   | WP2/WP5         | Sustituir `style` por CSSOM (`el.style.setProperty`, no bloqueado por CSP) o `styleMap`; lint que prohíba `style=${`/`setAttribute("style")`; test Playwright con CSP estricta                                                             |
| STR-REQ-16 | Breadcrumb SSR                              | Confirmado: `Breadcrumb.ts` solo acepta `items` (JSON/pipe); sin light DOM queda vacío antes de `strata.js`                                                                                                                                                                                                                                      | Pendiente                  | WP2             | `<ol><li><a>` en light DOM como fuente de verdad; `items` como alternativa; `aria-label` i18n; último `aria-current="page"`                                                                                                                |
| STR-REQ-17 | Encabezado de sección semántico             | Confirmado: `SectionHeader.ts:61` usa `<div role="heading" aria-level>`                                                                                                                                                                                                                                                                          | Pendiente                  | WP2             | Renderizar `<h2>`–`<h6>` nativos según `level`; propiedad `heading-tag`/`count` con insignia sin chevrón; variante sin regla                                                                                                               |
| STR-REQ-18 | Rol `listitem` inválido                     | Confirmado: `ListItem.ts:84` renderiza `<article role="listitem">` (rol no permitido en `article`)                                                                                                                                                                                                                                               | Pendiente                  | WP2             | Elemento raíz con rol válido (`div role="listitem"` o `li`), ranuras `leading`/`default`/`trailing`/`meta`, soporte de acciones/`form` por ítem                                                                                            |
| STR-REQ-19 | `connect-src` por `@import` de fuentes      | `strata-fonts.css` usa `@import` de `fonts.googleapis.com` → Chromium lo trata como conexión                                                                                                                                                                                                                                                     | Pendiente                  | WP5             | Verificar causa; preferir `<link>`/`@font-face` directos sin `connect-src` si es posible; documentar CSP mínima en `integrations/aspnet/README.md` y README del NuGet                                                                      |

## Defectos visuales (VIS)

| ID     | Defecto                                                                  | Verificación                                                                                                                                    | Estado inicial | WP                                                                       |
| ------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------ |
| VIS-01 | Sidenav apilado ~450 px antes del contenido en móvil, sin colapso/drawer | Confirmado por código: no existe shell; `strata-gaps.css` del host apila sidebar encima a <900 px                                               | Pendiente      | WP3 (`strata-app-shell` con drawer <900 px)                              |
| VIS-02 | Encabezado de sección con contador como "Título › 0"                     | Confirmado: `SectionHeader.ts:65-70` dibuja `chevron-right` + `subheading`; MamayaWiki pasa el contador como `subheading`                       | Pendiente      | WP2 (`count` como insignia sin chevrón, variante sin regla)              |
| VIS-03 | Placeholder del `strata-search-field` de topbar cortado                  | Confirmado: el campo no tiene variante compact ni ellipsis garantizada; placeholder largo se corta                                              | Pendiente      | WP3 (`size="compact"`/flexible, ellipsis limpia)                         |
| VIS-04 | Etiqueta de campo pegada al campo anterior (ritmo vertical)              | Confirmado: `strata-field-wrapper` usa `gap: 6px` interno pero no hay token de separación entre campos en `strata-form-row`/`fieldset`          | Pendiente      | WP3 (token `--strata-space-*` entre campos + `strata-form-stack`)        |
| VIS-05 | Barra de filtros en rejilla 2×2, buscador sin etiqueta, botón suelto     | Confirmado: no existe modo declarativo; los forms GET del host componen a mano                                                                  | Pendiente      | WP3 (`strata-filter-bar` modo form)                                      |
| VIS-06 | Estado vacío como párrafo centrado sin icono ni título                   | `strata-empty-state` existe con `title`/`icon`/`variant`; MamayaWiki podría no usarlo o usarlo mal — añadir `align="start"` y variante `inline` | Pendiente      | WP3/WP2                                                                  |
| VIS-07 | Chevron de `strata-select` parece control nativo (flecha del navegador)  | Confirmado: `Select.ts` usa `<select>` nativo sin `appearance:none` ni icono carbon                                                             | Pendiente      | WP2 (`appearance:none` + `carbon:chevron-down` con tokens, claro/oscuro) |

## Plan de releases

- **Release A (`0.2.0-next.3`)**: WP0–WP6 — i18n (WP1), semántica/SSR de componentes
  existentes (WP2), layout/formularios (WP3), dirty-guard (WP4), CSP y fuentes (WP5),
  integración/catálogo/docs (WP6).
- **Release B (`0.2.0-next.4`, si el alcance lo permite)**: WP7–WP9 — timeline, diff,
  copy-field, paginación cursor, TagHelpers Razor.

## Registro de actualización

| Fecha      | Cambio                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| 2026-12-06 | Emisión inicial del registro con verificación contra `main` (`729d756`).                                        |
| 2026-12-06 | Actualización: WP0–WP1 completos; WP2 parcial (REQ-16/17/18, VIS-02/07, List sin `style=`). WP3–WP9 pendientes. |

## Estado final — rama `feat/mamayawiki-feedback` (Release A)

| ID         | Estado      | Resolución                                                                                                          |
| ---------- | ----------- | ------------------------------------------------------------------------------------------------------------------- |
| STR-REQ-01 | Resuelta    | `strata-app-shell` (landmarks, skip link, drawer <900 px, `collapsible`) — `ef66ee5`                                |
| STR-REQ-02 | Resuelta    | `strata-page-header` (`level`→hN real, slots breadcrumb/meta/actions) — `ef66ee5`                                   |
| STR-REQ-03 | Resuelta    | `strata-filter-bar mode="form"`: `<form method="get">` light DOM, sin JS — `ef66ee5`                                |
| STR-REQ-04 | Parcial     | `strata-list-item` con slots leading/default/trailing/meta + `highlight`; `<form>` por ítem vía slot (sin test E2E) |
| STR-REQ-05 | Resuelta    | `strata-diff` con comparador real (líneas/palabras, hunks, resumen) — `utils/diff.ts`                               |     |
| STR-REQ-06 | Aplazada    | Release B (WP7): `strata-copy-field`                                                                                |
| STR-REQ-07 | Resuelta    | `strata-auth-card` — `ef66ee5`                                                                                      |
| STR-REQ-08 | Parcial     | Ídem REQ-04                                                                                                         |
| STR-REQ-09 | Resuelta    | i18n `en`/`es` + `registerStrataI18n` + guarda anti-literales — `19dbd94`                                           |
| STR-REQ-10 | Resuelta    | `highlight` en `strata-list-item`/`strata-entry` con `<mark>` seguro — `f82eeae`                                    |
| STR-REQ-11 | Aplazada    | Release B (WP7): paginación cursor                                                                                  |
| STR-REQ-12 | Resuelta    | `strata-dirty-guard` + `data-strata-dirty-guard` — `5dabc60`                                                        |
| STR-REQ-13 | Resuelta    | `StrataFormTagHelper` (`asp-for`→name/label/required/value, ModelState→error) en `StrataDesignSystem.Web`           |     |
| STR-REQ-14 | Documentada | Fuentes autoalojadas evaluadas y **rechazadas** (ley de diseño); decisión en `integrations/aspnet/README.md`        |
| STR-REQ-15 | Resuelta    | Todos los `style=` eliminados (styleMap/CSSOM); README CSP actualizado — `d95228a`                                  |
| STR-REQ-16 | Resuelta    | Breadcrumb light DOM `<ol>` + `aria-current` — `f82eeae`                                                            |
| STR-REQ-17 | Resuelta    | `strata-section-header` h2–h6 + `count` sin chevrón + `bare` — `f82eeae`                                            |
| STR-REQ-18 | Resuelta    | `div role="listitem"` válido — `f82eeae`                                                                            |
| STR-REQ-19 | Resuelta    | `connect-src` **no** es necesario: `@import` se rige por `style-src`/`font-src`; documentado                        |
| VIS-01     | Resuelta    | `strata-app-shell` drawer móvil                                                                                     |
| VIS-02     | Resuelta    | `count` insignia sin chevrón                                                                                        |
| VIS-03     | Resuelta    | `strata-search-field density="compact"` + ellipsis                                                                  |
| VIS-04     | Resuelta    | `--strata-space-*` entre campos en form-row/fieldset (+3 unit tests spacing)                                        |
| VIS-05     | Resuelta    | `mode="form"` de filter-bar                                                                                         |
| VIS-06     | Resuelta    | `align="start"` + `variant="inline"` — `b2c96a9`                                                                    |
| VIS-07     | Resuelta    | `appearance:none` + `carbon:chevron-down` — `0dbd770`                                                               |

### Release B (WP7–WP9) — plan detallado

- **WP7**: `strata-timeline` (`<ol>` light DOM, fecha/autor/versión, i18n),
  `strata-diff` (unified/side-by-side, marcas texto + roles, escape seguro,
  límite de tamaño), `strata-copy-field` (valor mono, `navigator.clipboard`
  con fallback, `aria-live`), `strata-pagination mode="cursor"` (prev/next por
  URL + `range` textual). Catálogo, anti-fouc, tests, visual, docs.
- **WP8**: TagHelpers Razor — paquete NuGet nuevo
  `StrataDesignSystem.Web.TagHelpers` (multi-target net8.0;net10.0) con
  TagHelpers para text-field/textarea/select(`asp-items`)/checkbox/button:
  `name`, `value`, `label` (DisplayName), `required` → atributos de validación,
  `error`/`error-message` desde ModelState (omitir atributo si no hay error —
  Lit trata la presencia como verdadero), `aria-describedby`. Tests con
  harness de TagHelpers + vista de ejemplo en `integrations/aspnet/sample`.
  Versión sincronizada con el paquete web; ambos .nupkg por Trusted Publishing
  (OIDC) con `--skip-duplicate`. **Acción previa en nuget.org**: ampliar la
  política de Trusted Publishing de `StrataDesignSystem.Web` a
  `StrataDesignSystem.*` antes de publicar el segundo paquete.
- **WP9**: verificación completa (check/a11y/visual/verify:packages/
  pack:nuget), changeset, simulación Version PR en /tmp, informe de tamaños.

### Qué borrar en MamayaWiki al subir a `0.2.0-next.3`

1. `wwwroot/css/strata-gaps.css`: los bloques de layout/formularios absorbidos
   (app-shell grid, page-header, filter-bar form, search-field compact,
   empty-state align, form spacing, select chevron, list-item role) → revisar
   línea a línea contra el CSS nuevo; estimación ~60-70 % eliminable.
2. `app.js` dirty-check → sustituir por `data-strata-dirty-guard` en los
   `<form>` (`Ui/ModelStateErrors.cs` **se conserva**: mapea `ModelState` a los
   atributos `error`/`error-message`; puede sustituirse por el
   `StrataFormTagHelper` de STR-REQ-13 (`asp-for` deriva name/label/required/
   value y errores de ModelState automáticamente).
3. Breadcrumb por JSON → `<ol><li><a>` light DOM.
4. `section-header` con contador en `subheading` → atributo `count`.
5. `strata-search-field` placeholder → `density="compact"`.
6. Textos en inglés hardcodeados → `lang="es"` en `<html>` (o `es` por elemento).

### Refinamiento editorial (`0.2.0-next.5`): qué cambia para MamayaWiki

Ver `docs/adr/0001-editorial-refinement.md`. MamayaWiki solo consume tokens
(`strata-gaps.css` no define colores, radios ni sombras propios), así que **no
requiere cambios de código**: el nuevo aspecto llega al subir la versión del
paquete. Lo que cambia visualmente:

- Superficies y texto pasan a papel/tinta cálidos; el acento (azul tinta) queda
  **activado**: enlaces, anillo de foco y selección de texto.
- Radios `0 / 2 / 4 / 8 / 12 px` en lugar de 0–2 px: botones y campos a 4 px,
  modales y tarjetas a 8 px. `.code-list code` sigue en `small` (2 px).
- Popover, modal, drawer y snackbar proyectan una sombra de papel; el resto
  sigue plano. `strata-gaps.css` **no** debe añadir sombras: la política
  `StrataGapsCss_SoloUsaTokensStrataYNoRedefineTokens` sigue vigente.
- Los títulos de `strata-article-header` usan el nivel `display` (34 px). Las
  vistas de gestión (`.auth-panel h1`, page-header) conservan `headline-*`.

### Refinamiento editorial — iteración 1 (`feat/editorial-polish`): cambios que afectan a MamayaWiki

Esta iteración (rama `feat/editorial-polish`, sin publicar) aplica 12 ajustes de
pulido. Los que afectan al consumidor MamayaWiki:

| Ajuste | Componente                            | Cambio relevante para MamayaWiki                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------ | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | `strata-search-field`                 | Botón de limpiar con `carbon:close` (`iconify-icon`), `aria-label` traducida, foco y target táctil de 32 px; tinta secundaria → primaria al hover (nunca acento).                                                                                                                                                                                                                                                                                                                                                                                    |
| 2      | Todos los controles                   | Radio unificado a `--strata-radius-medium` (4 px) en todos los tamaños; grosor/color de borde idénticos entre variantes y entre Button e IconButton. Los `.strata-gaps.css` de MamayaWiki que redefinieran radios de campos deben retirarse.                                                                                                                                                                                                                                                                                                         |
| 3      | `strata-date-field`                   | Componente propio con calendario flotante (no recortado), mes/año con `carbon:chevron-left                                                                                                                                                                                                                                                                                                                                                                                                                                                           | right`, semana desde lunes, nombres de mes/día según `lang`, hoy/seleccionado distinguibles sin solo color, `min`/`max`, Borrar/Hoy traducidos, entrada manual formato local, validación `valueMissing`/`rangeUnderflow`/`rangeOverflow`/`badInput`traducida, teclado WAI-ARIA completo, valor ISO`YYYY-MM-DD`vía`ElementInternals`. Sustituye al `<input type="date">` nativo. |
| 4      | `strata-select`                       | Componente propio con listbox (`role=listbox`) flotante no recortado, `carbon:chevron-down`, opción activa/seleccionada distinguibles sin solo color, `options` + `<option>/<optgroup>` en slot, opción deshabilitada, placeholder, typeahead, teclado completo, cierre por clic fuera, `valueMissing` traducido, valor vía `ElementInternals`. SSR legible y valor correcto en POST del adaptador ASP.NET. Sustituye al `<select>` nativo. Los TagHelpers de `asp-for` sobre select siguen emitiendo el valor correcto (ver `integrations/aspnet`). |
| 5      | `strata-file-upload` + i18n           | Todos los mensajes visibles/de error en español resueltos por `lang`; prueba de paridad `en`/`es` que falla si falta una clave en `es` (corregida en todos los componentes).                                                                                                                                                                                                                                                                                                                                                                         |
| 6      | `strata-app-shell`                    | Cabecera/sidebar/main con padding/gaps de tokens, colapso consistente, respuesta al ancho del **contenedor** (container queries) para quick views estrechas, altura sin huecos, skip link dentro del `banner`.                                                                                                                                                                                                                                                                                                                                       |
| 7      | `strata-page-header`                  | Breadcrumb arriba (`strata-breadcrumb` + `<ol>` light DOM), `h1` real headline/serif (sin display), subtítulo debajo, metadatos en fila, acciones al final centradas al título. Slots `breadcrumb`/`meta`/`actions` preservados; MamayaWiki no se degrada.                                                                                                                                                                                                                                                                                           |
| 8      | `strata-alert`                        | Tonos error/warning/success más presentes (fondo tintado, filete grueso saturado, icono en color de estado, texto en tinta AA). `closable`: mensaje ocupa el espacio flexible, cierre ancho fijo. Story `mode snackbar` visible en el catálogo.                                                                                                                                                                                                                                                                                                      |
| 9      | `strata-progress` / `strata-skeleton` | Ancho intrínseco mínimo para que los previews no se encojan a 0; siguen aceptando `width: 100%` en layouts.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 10     | `strata-popover`                      | Un disparador, panel portaled a `document.body` (`position: fixed`, sin recorte), cierre clic fuera/Escape, foco al disparador, sin errores ni duplicación.                                                                                                                                                                                                                                                                                                                                                                                          |
| 11     | Controles                             | Tokens de altura `--strata-control-height-small                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | medium                                                                                                                                                                                                                                                                                                                                                                          | large` (32/40/48 px) en Button, IconButton, CloseButton, TextField, NumberField, Select, DateField, SearchField, FileUpload, ThemeToggle, Tab. Todos los controles de un mismo tamaño miden igual. |
| 12     | `strata-auth-card`                    | Superficie con contraste claro vs fondo, padding y ancho de lectura, filete visible, sin sombra en reposo; ejemplo realista en el catálogo (marca, h1, descripción, correo/contraseña, enlace de ayuda, acciones primaria/secundaria, error opcional).                                                                                                                                                                                                                                                                                               |

**Tamaño del paquete ASP.NET** (`integrations/aspnet` build, frente a `0.2.0-next.5`):

- `strata.css`: 76 067 B → 76 605 B (+538 B).
- `strata.js`: 568 402 B → 603 468 B (+35 066 B).

El aumento de `strata.js` es el código propio de DateField y Select (calendario,
listbox, posicionamiento flotante, teclado WAI-ARIA, diccionario i18n); el de
`strata.css` es menor (radios, alturas, colores de Alert). Ambos son razonables
para dos componentes de formulario nuevos con accesibilidad completa. No hay
`@import`, ningún color crudo fuera de tokens y `box-shadow` solo `none` o
`--strata-shadow-popover|modal` (lint `design-rules` y validador de tokens en
verde).

**No hay cambios rotundos de API:** `name`, `value`, `min`, `max`, `label`,
`error`, `disabled`, `options`, `strata-input`/`strata-change` y
`ElementInternals` se mantienen. Los TagHelpers de ASP.NET siguen enviando el
valor correcto en POST (ver prueba de integración en `integrations/aspnet`).

- Superficies y texto pasan a papel/tinta cálidos; el acento (azul tinta) queda
  **activado**: enlaces, anillo de foco y selección de texto.
- Radios `0 / 2 / 4 / 8 / 12 px` en lugar de 0–2 px: botones y campos a 4 px,
  modales y tarjetas a 8 px. `.code-list code` sigue en `small` (2 px).
- Popover, modal, drawer y snackbar proyectan una sombra de papel; el resto
  sigue plano. `strata-gaps.css` **no** debe añadir sombras: la política
  `StrataGapsCss_SoloUsaTokensStrataYNoRedefineTokens` sigue vigente.
- Los títulos de `strata-article-header` usan el nivel `display` (34 px). Las
  vistas de gestión (`.auth-panel h1`, page-header) conservan `headline-*`.

Al subir en MamayaWiki:

1. `Directory.Packages.props` → nueva versión de `StrataDesignSystem.Web` y el
   mismo número en `StrataDesignPolicyTests.PaqueteStrata_VaVersionadoSoloEnDirectoryPackagesProps`.
2. Regenerar las capturas de `docs/migration/strata-0.2.0-next.3/` y revisar a
   mano contraste de `app-header` (superficie raised) y estados de
   `data-strata-dirty-guard`.
3. Actualizar `docs/design/design-guide.md` (§ acento, radios y elevación) y
   `docs/design/strata-adoption.md` (leyes 1–3): «acento desactivado», «radios
   0–2 px» y «elevación abolida» dejan de ser ciertos.
