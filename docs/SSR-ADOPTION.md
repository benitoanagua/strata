# Adopción en hosts SSR (ASP.NET Core MVC / Razor)

Evidencias ejecutables de la maqueta Razor-like
(`integrations/aspnet/test/fixtures/ssr-host.html`), servida por
`packages/testing/visual/fixtures/static-server.mjs` con la raíz del repo como
document root (los assets en `/integrations/aspnet/dist/strata-web/` hacen el
papel de `/_content/<PackageId>/`):

- `integrations/aspnet/test/ssr-host.test.ts` (vitest/jsdom): estructura de
  la maqueta y contrato de `strata-data-table` con HTML hijo.
- `packages/testing/visual/ssr-host.spec.ts` (Playwright/Chromium): axe en
  claro y oscuro, menú de usuario, POST con antiforgery, error de ModelState
  y degradación antes de cargar `strata.js`.

## Hallazgos a)–e)

### a) ¿PageLayout + Nav/NavItem + Menu/Popover cubren un shell de aplicación?

**Casi, por composición; con huecos documentados.**

- `strata-page-layout` es un layout de **lectura** (artículo + `aside-start` /
  `aside-end`), no un app shell: no hay slots de topbar/sidebar. El shell de
  aplicación se compone con `header`/`aside`/`main` nativos + los componentes.
- Topbar: `strata-nav` (slot con hijos light DOM, toggle móvil ≤640px,
  navegación con flechas) + `strata-search-field` + `strata-popover` con
  `slot="trigger"` para el botón de usuario y `strata-menu` en el cuerpo.
  Verificado en Playwright: el menú abre por clic, se cierra con Escape y los
  ítems son enlaces alcanzables.
- Sidenav: `strata-menu` + `strata-menu-item[selected]` (expone
  `aria-current="page"` en el enlace interno; verificado).
- **Huecos**: no existe skip link como componente (vale un `<a href="#main">`
  nativo; verificado en la maqueta) y **no hay encabezados de grupo** en
  Menu/Nav: se escriben como elementos light DOM (`<h2>`) dentro del slot —
  no hay primitivo `strata-menu-heading`.
- `strata-breadcrumb` **acepta hijos light DOM SSR** (`<ol><li>…</li></ol>`):
  el servidor entrega la lista legible antes del upgrade, el componente la
  proyecta mediante slot y marca el último elemento con `aria-current="page"`.
  La hoja global del paquete aplica estilos a los enlaces anidados, ya que
  `::slotted()` no puede seleccionar descendientes del `<ol>` asignado.

### b) ¿DataTable acepta filas/celdas como HTML hijo (light DOM)?

**Sí (corregido durante la integración).** Inicialmente `strata-data-table`
tenía un `<slot>`: el HTML de tabla del servidor se ignoraba. Ahora el
componente emite `<slot>` cuando detecta un `<table>` hijo (light DOM gana
sobre las props `columns`/`rows`), y los estilos del `<table>` slotted viven
en `DataTable.css` (light DOM, vía `main.css`). Sin JS es una tabla normal
estilizada. Verificado en `ssr-host.test.ts` (jsdom) y en
`packages/testing/visual/ssr-host.spec.ts` (Chromium, con y sin `strata.js`).
La ordenación/paginación quedan como mejora progresiva futura (no
implementadas; sin JS la tabla es полностью legible).

### c) ¿Badge/TagList tienen variantes semánticas de estado con AA y señal no-color?

**Sí, con `strata-badge`.** Tones `neutral | info | success | warning |
error` (no existe "danger"; el semántico es `error`). Cada tono no-neutral
acompaña el color con un icono `carbon:*` y `role="status"`. `info` es
deliberadamente monocromo (el token `status-info` fue eliminado).
`strata-tag`/`strata-tag-list` fueron eliminados como elementos separados: la
taxonomía vive en `hue` de Badge (siempre pareado con la etiqueta de texto).
Verificado con axe (`color-contrast` y critical) en claro y oscuro sobre la
maqueta: cero violaciones. Los colores de estado son tokens por tema
(`tokens.json`) pensados para contraste sobre sus tintes al 14–16%.

### d) ¿El menú de usuario (Menu/Popover) degrada bien antes de cargar strata.js?

**Sí, si se carga `strata.css` del adaptador**: la regla anti-FOUC
`strata-popover:not(:defined):not([open]) > :not([slot="trigger"]) { display: none }`
deja visible el trigger y oculta el cuerpo del menú hasta el upgrade
(verificado en Playwright abortando `strata.js`). Con el atributo `open`, el
cuerpo se muestra incluso sin JS. Atención: esas reglas `:not(:defined)` viven
solo en `integrations/aspnet/src/anti-fouc.css` (se añaden a `strata.css` en
el build); quien consuma solo el `main.css` del paquete npm no tiene anti-FOUC.

### e) ¿Validación nativa y ModelState (`error` / `error-message`)?

**Sí, tras corregir un bug encontrado por esta maqueta.** Los 11 controles de
formulario aceptan `error` + `error-message` y renderizan el mensaje en un
`role="alert"` con icono `carbon:error` y `aria-invalid`/`aria-describedby`.
**Bug corregido**: `errorMessage` no declaraba `attribute: "error-message"`, así
que el atributo HTML real era `errormessage` (todo en minúsculas) y el binding
kebab-case de Razor no funcionaba. Corregido en los 11 controles y fijado con
`packages/components/test/error-message-attribute.test.ts`.
Verificado en Chromium: el POST envía `__RequestVerificationToken`, `Title`,
`Category` e `intent=save`, y el error de ModelState es visible en
`role="alert"`.

## Matiz de degradación sin JS

Antes de cargar `strata.js`, los controles de formulario son hosts visibles
(anti-FOUC) pero **no interactivos**: el `<input>` interno vive en el shadow
DOM y no existe antes del upgrade. El contenido de lectura (tablas nativas,
texto, badges) sí es legible. Conclusión: en hosts SSR el contenido debe ser
legible sin JS, pero los formularios requieren `strata.js` (aceptable en una
wiki autenticada).
