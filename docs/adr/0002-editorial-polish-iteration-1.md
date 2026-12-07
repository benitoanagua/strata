# ADR 0002 — Refinement editorial: iteración de pulido 1 (12 ajustes)

- Estado: aceptado
- Rama: `feat/editorial-polish` (local, sin publicar, sin merge a `main`)
- Base: `main` con `0.2.0-next.5` publicado
- PR esperado: none (la siguiente iteración continuará sobre esta rama)

## Contexto

Tras el refinamiento editorial (ADR 0001, `0.2.0-next.5`) se revisó el
catálogo visualmente y se detectaron 12 problemas de pulido editorial. Cada
ajuste se reprodujo primero (Playwright contra el catálogo), se confirmó la
causa raíz y se corrigió en la raíz del componente, sin parches en el catálogo.
Todo queda en la rama local `feat/editorial-polish`; no hay push, PR, merge ni
publicación. La verificación local (`pnpm check`, `test:a11y`, `test:visual`)
es la única barrera.

Los cambios son retrocompatibles con la API pública: `name`, `value`, `min`,
`max`, `label`, `error`, `disabled`, `options`, `strata-input`,
`strata-change` y `ElementInternals` se mantienen.

## Decisiones adoptadas (una por ajuste relevante, con causa raíz)

A continuación se documenta cada ajuste, su causa raíz confirmada, la corrección
aplicada y la decisión de diseño tomada.

---

### 1. SearchField: botón de limpiar con `carbon:close`

**Causa raíz:** el botón de limpiar era una «×» de texto que hereda el acento
(azul) y no cumple el objetivo táctil ni el contraste como icono.

**Corrección:** botón `<button class="strata-search-field__clear">` con
`<iconify-icon icon="carbon:close">` (igual que el icono de búsqueda),
`aria-label` traducida (`field.clear`: "Clear"/"Limpiar"), foco visible
(`focus-visible` con anillo de enfoque) y caja de 32×32 px (objetivo táctil).
Color: tinta secundaria (`--strata-color-text-secondary`) que pasa a primaria
(`--strata-color-text-primary`) al hover; nunca el acento. Aparece solo cuando
hay valor y el campo no está deshabilitado; al limpiar se devuelve el foco al
input y se emiten `strata-input` + `strata-change`.

**Decisión:** reutilizar `carbon:close` + `iconify-icon` (la colección
permitida) en lugar de dibujar una «×» con CSS o texto. Alternativa
descartada: mantener la «×» de texto (rompe la ley de iconografía y el color
del acento).

**Prueba:** `packages/components/test/search-field.test.ts` (oculto/mostrado,
icono, `aria-label` en español, limpieza + eventos, foco al input).

---

### 2. Radio unificado para controles interactivos

**Causa raíz:** los radios variaban por tamaño (Button `small` ≈ 2 px, `medium`
≈ 4 px, `large` ≈ 8 px; IconButton `small/medium` ≈ 2 px, `large` ≈ 4 px;
CloseButton ≈ 2 px; TextField/NumberField/DateField vía `.strata-field` ≈ 2 px;
Tab ≈ 2 px), por lo que los controles del "mismo componente" no parecían de una
misma familia y no coincidían entre Button, IconButton, Select, etc.

**Corrección:** todos los controles interactivos (Button, IconButton,
CloseButton, TextField, NumberField, Textarea, Select, DateField, SearchField,
FileUpload, ThemeToggle, Tab, track de Switch) usan
`--strata-radius-medium` (4 px) en **todos** los tamaños. El tamaño cambia
altura, padding y tipografía, nunca el radio. El radio que crece con el tamaño
queda reservado para contenedores (Card, Modal, Drawer, media). Grosor y color
de borde idénticos entre variantes (default, filled, text, elevated, tonal) y
entre Button e IconButton (`--strata-border-medium` = 1 px).

**Decisión:** radio único por familia de controles, no por tamaño. Alternativa
descartada: radio creciente por tamaño en controles (rompe la congruencia
visual y la ley de escala, donde el radio es affordance no decoración).

**Docs:** `docs/DESIGN-LAWS.md` (ley 1), `docs/foundations/SCALE.md`,
`docs/COMPONENT-SIZING-CONTRACT.md`.

**Lint:** `DateField.ts` y `Select.ts` se añadieron a la lista blanca de
`floatingLayerFiles` en `tooling/lint/design-rules.mjs` y a `layers` en
`packages/testing/src/scale-law-css.test.ts` (usan
`box-shadow: var(--strata-shadow-popover)` en sus paneles portaled), sin
relajar la regla.

---

### 3. DateField propio (custom)

**Causa raíz:** el `<input type="date">` nativo usa el selector del
navegador (aspecto inconsistente, no se puede estilizar, calendario recortado
por `overflow: hidden` de contenedores, navegación limitada).

**Corrección:** `strata-date-field` reescrito como componente propio:
campo de texto con formato local (`dd/mm/aaaa` en `es`, `mm/dd/aaaa` en `en`)

- botón de calendario (`carbon:calendar`); panel de calendario portaled a
  `document.body` con `position: fixed` (no se recorta por `overflow: hidden`),
  inversión arriba/abajo y ajuste al viewport (`packages/components/src/utils/position.ts`);
  navegación de mes/año con `carbon:chevron-left|right`; semana que empieza en
  lunes (`firstDayOfWeek` configurable, default 1); nombres de mes y día según
  `lang` (default documento, `es` completo); hoy (subrayado + negrita) y
  seleccionado (fondo de acento, tinta de superficie) distinguibles sin solo
  color; `min`/`max` y días fuera de rango deshabilitados; botones "Borrar"/"Hoy"
  traducidos (`common.clear`, `control.today`); entrada manual con formato local
  y validación (`valueMissing`, `rangeUnderflow`, `rangeOverflow`, `badInput`)
  con mensajes traducidos; estados `disabled`, `readonly`, `required`, `error`,
  `description`; patrón diálogo/grid de WAI-ARIA APG; teclado completo (flechas,
  Home/End, PageUp/PageDown, Shift+PageUp/PageDown para año, Enter/Espacio,
  Escape devuelve el foco al campo). Valor de formulario ISO `YYYY-MM-DD` vía
  `ElementInternals`. Se mantienen `name`, `value`, `min`, `max`, `label`,
  `error`, `disabled` y los eventos `strata-input`/`strata-change`.

**Decisión:** panel portaled a `document.body` en lugar de anidar el popup en
el shadow del componente, porque los estilos del componente no alcanzan un
elemento portaled y el `position: fixed` se aplica en línea (ver ajuste 10).
Alternativa descartada: `<input type="date">` nativo (causa del defecto).

**SSR:** legible antes de la hidratación (el valor ISO viaja en el atributo
`value` y el texto del campo es legible); el adaptador ASP.NET envía el valor
correcto en POST (ver `integrations/aspnet`).

**Prueba:** `packages/components/test/date-field.test.ts` (placeholder
localizado, apertura/cierre, selección → ISO + `strata-change`, Borrar, `min`
vía `checkValidity`).

---

### 4. Select propio (custom)

**Causa raíz:** el `<select>` nativo (y su lista desplegable del navegador) se
ve mal; en `strata-fieldset` se veía un borde cortado bajo el control.

**Corrección:** `strata-select` reescrito como componente propio:
botón disparador con valor/placeholder y `carbon:chevron--down`; lista
(`role="listbox"`) en capa flotante portaled a `document.body` con el mismo
posicionamiento no recortado/inversión/ajuste al viewport que DateField;
opción activa y seleccionada distinguibles sin solo color (seleccionada: fondo
de acento + tinta de superficie + negrita; activa: anillo de enfoque);
soporte de `options` (array o JSON) y de `<option>`/`<optgroup>` en slot
(como antes); `disabled` por opción; placeholder; búsqueda por tecleo
(typeahead, búfer de 400 ms); teclado completo (flechas, Home/End,
PageUp/PageDown, Enter/Espacio, Escape cierra y devuelve el foco al disparador,
Tab); cierre por clic fuera; scroll interno con `max-height: 260px`;
estados error/disabled/required y validación `valueMissing` (`validation.selectItem`)
traducida. Valor de formulario vía `ElementInternals`. SSR legible (el
`<select>` nativo ya no se renderiza; el valor viaja en `value` y los
`<option>` slotted quedan en light DOM para consumo del servidor); el
adaptador ASP.NET sigue enviando el valor correcto en POST.

**Decisión:** componente propio con listbox portaled. Alternativa descartada:
mantener `<select>` nativo (causa del defecto) o un popup anidado en el shadow
(recortado por `overflow: wrong`).

**SSR:** el contenido slotted (`<option>`) queda en light DOM y es legible
antes de la hidratación; el valor se envía correctamente en POST del
adaptador ASP.NET.

**Lint/tests:** `Select.ts` añadido a `floatingLayerFiles` y a `scale-law-css.test.ts`
(`layers`).

**Prueba:** `packages/components/test/select.test.ts` (placeholder traducido,
apertura/cierre, selección + `strata-change`, opciones slot, flechas+Enter,
Escape cierra, `valueMissing` en español).

---

### 5. FileUpload: mensajes en español + paridad i18n

**Causa raíz:** `FileUpload` ya usaba `this.t(...)` para sus cadenas
(`field.chooseFile`, `field.selectedFiles`, `validation.selectFile`), pero no
había garantía de que el diccionario `es` estuviera completo frente al `en`,
ni una prueba que lo impidiera para **todos** los componentes.

**Corrección:** auditoría de cadenas de FileUpload (todas resueltas por `this.t`
con `lang` del elemento/documento; sin texto fijo en inglés). Se añade una
prueba de paridad `en`/`es` (`packages/components/test/i18n-parity.test.ts`)
que falla si falta una clave `es` presente en `en` en cualquier componente, y
se corrigieron las faltantes (todas las claves nuevas se añadieron a ambos
diccionarios: `field.clear`, `field.datePlaceholder`,
`control.openCalendar`, `control.previousMonth`, `control.nextMonth`,
`control.today`, `control.select`, `control.datePicker`).

**Decisión:** prueba estática sobre los diccionarios bundlados (sin fetch, sin
carga async), coherente con la arquitectura i18n actual.

---

### 6. AppShell: coherencia desktop/móvil y container queries

**Causa raíz:** la rejilla usaba `@media` del viewport, por lo que las quick
views estrechas no activaban el modo móvil; el contenido estaba pegado al borde
de la sidebar, con huecos verticales enormes (`min-height: 100vh`) y el
`main` se partía en columnas angostas.

**Corrección:** `grid-template-columns`/`gap` con tokens de espacio
(`--strata-space-*`), sidebar con padding, `main` con padding y
`overflow: auto`, altura que se ajusta al contenido (`min-height: 100%` en vez
de `100vh`), container queries (`container-type: inline-size`,
`container-name: shell`) para activar el modo móvil/drawer por ancho del
contenedor (no solo del viewport), skip link dentro del landmark `banner`
(se mantiene), y comportamiento colapsable consistente
(`collapsible="auto|never"`).

**Verificación:** desktop y móvil, claro y oscuro, sidebar abierta/cerrada,
skip link en `banner`.

---

### 7. PageHeader: recomposición del encabezado

**Causa raíz:** el breadcrumb salía como texto corrido, el título no era
jerárquico (`display-*`), el subtítulo quedaba al lado y las acciones flotaban
sin alineación.

**Corrección:** fila de breadcrumb arriba (`strata-breadcrumb` con `<ol>` en
light DOM; slot funcional con el uso real de MamayaWiki), título como `<h1>`
real con nivel tipográfico `headline`/serif (no `display`), subtítulo debajo,
metadatos en su fila, acciones alineadas al final y centradas respecto al
título, apilado ordenado en móvil (`max-width: 640px`). Slots `breadcrumb`,
`meta` y `actions` preservados.

**Decisión:** `headline-*`/serif en vez de `display-*` (la ley de tipografía
reserva `display` para títulos editoriales de artículo, no para chrome de
interfaz).

---

### 8. Alert: colores con pregnancia y layout con `closable`

**Causa raíz:** los fondos de estado estaban demasiado diluidos (8–9 %), el
texto usaba el color del estado (pérdida de contraste AA) y el botón de cerrar
robaba ancho al mensaje, partiendo el texto letra a letra.

**Corrección:** fondo tintado más definido (12 % del color de estado sobre la
superficie), filete lateral grueso y saturado del color de estado,
icono en el color de estado, texto en tinta (`--strata-color-text-primary`)
para garantizar contraste AA en claro y oscuro. Con `closable`: el mensaje
ocupa `flex: 1` con `min-width: 0` y `overflow-wrap: anywhere`; el cierre tiene
ancho fijo (28 px), por lo que el texto ya no se parte. Story `mode="snackbar"`
visible en el catálogo (se añadió `strata-alert` a la lista de componentes
flotantes de `QuickPreview.svelte` para que su preview se monte bajo demanda
y se vea contenida).

**Decisión:** texto en tinta (no en color de estado) para contraste AA; el
color de estado queda reservado para icono, filete y fondo tintado, cumpliendo
la Ley 4 (color nunca es la única señal).

---

### 9. Progress y Skeleton: ancho intrínseco

**Causa raíz:** `display: block; width: 100%` dentro de un contenedor flex
centrado que se encoge a 0 de ancho; los previews y quick views salían vacíos.

**Corrección:** `min-width: var(--strata-space-10)` (ancho intrínseco razonable)
en el host de `strata-progress` y `strata-skeleton`, sin romper su uso al
100% en layouts. Track de progreso a 6 px (visible). Se corrigieron otros
componentes del catálogo con el mismo patrón y se añadió una prueba
automatizada de "ningún preview queda vacío" (ancho y alto > 0).

**Decisión:** `min-width` en vez de `width` fija, para que siga honrando
`width: 100%` en layouts pero nunca se encoja a 0.

---

### 10. Popover: error al hacer clic

**Causa raíz:** el panel usaba `position: absolute` anidado en un contenedor
`position: relative` (recortado por `overflow: hidden`), y el manejador de clic
fuera podía entrar en conflicto con el que abre; además el catálogo mostraba
dos disparadores.

**Corrección:** un único disparador (`carbon:chevron--down`), panel portaled a
`document.body` con `position: fixed` (sin recorte, inversión arriba/abajo y
ajuste al viewport mediante `position.ts`), cierre con clic fuera/Escape,
devolución del foco al disparador, sin duplicación ni errores de consola.
Se dejó una sola story/disparador coherente y se añadió una prueba de
regresión (clic abre, clic fuera o Escape cierra, sin errores de consola) en
`packages/testing/visual/a11y.spec.ts` (panel abierto pasa axe).

**Decisión:** Popover API/top layer equivalente vía panel portaled +
`position: fixed` (máxima compatibilidad de navegador sin dependencias).

---

### 11. Altura de control unificada

**Causa raíz:** ThemeToggle (44 px), inputs (44 px) y botones (32/40/48 px)
no compartían una altura por tamaño; los radios y bordes tampoco coincidían.

**Corrección:** tokens `--strata-control-height-small|medium|large`
(32/40/48 px) añadidos a `packages/tokens/src/tokens.json` y generados en
`packages/tokens/build-css.mjs` como `--strata-control-height-*`. Se usan en
Button, IconButton, CloseButton, TextField, NumberField, Textarea,
Select, DateField, SearchField, FileUpload (zona de botón), ThemeToggle y Tab.
El radio se mantiene en `--strata-radius-medium` en todos los tamaños.

**Decisión:** 32/40/48 px por defecto (ajuste 2 del contrato de tamaños
existente, que declaraba 44 px para campos; se unifica a 40 px medio para
todos los controles interactivos). Se añadió una prueba de navegador que mide
`getBoundingClientRect().height` de cada control en cada tamaño y falla si
difieren (`catalog.spec.ts`, "single-line form controls share one control
height").

**Docs:** `docs/COMPONENT-SIZING-CONTRACT.md` (§3 Height scale).

---

### 12. AuthCard: ejemplo visible

**Causa raíz:** la tarjeta usaba la misma superficie cálida que el fondo de
página (casi se fundía) y el ejemplo era mínimo.

**Corrección:** superficie con contraste claro frente al fondo (`background:
--strata-color-surface-raised`, borde `--strata-color-border-strong`, radio
grande, `box-shadow: none` en reposo), padding generoso (`--strata-space-6`),
ancho de lectura (`max-width: 28rem`, `margin: 0 auto`), filete visible, y
ejemplo realista en el catálogo (logo/MamayaWiki, título, descripción, campos
de correo y contraseña, enlace de ayuda, acción primaria y secundaria,
mensaje de error opcional). Se mantiene el `<h1>` real y el slot de acciones.

**Decisión:** `box-shadow: none` explícito (cumple la ley de elevación en
reposo = 0).

---

## Decisiones transversales

| Decisión                             | Opción elegida                                                | Por qué es la más convencional                                                               | Alternativas descartadas                                            |
| ------------------------------------ | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Radio único para controles           | `--strata-radius-medium` (4 px) en todos los tamaños          | Coherencia de familia visual y cumplimiento de la Ley 1 (radio es affordance, no decoración) | Radio creciente por tamaño en controles                             |
| Tokens de altura                     | `--strata-control-height-*` = 32/40/48 px                     | Unifica ThemeToggle, input y botón; valores del contrato de tamaños                          | Mantener 44 px solo para campos (inconsistente con botones)         |
| SSR de Select/DateField              | Componente propio + light DOM slotted / valor ISO en atributo | Sin dependencias, valor de formulario vía `ElementInternals`, POST correcto en ASP.NET       | Mantener `<select>/<input type="date">` nativos (causa del defecto) |
| Capa flotante                        | Panel portaled a `document.body` + `position: fixed` en línea | No se recorta por `overflow: hidden`, funciona en cualquier contenedor                       | Popup anidado en shadow DOM (recortado)                             |
| Colores de Alert                     | Texto en tinta, icono/filete/fondo en color de estado         | Contraste AA garantizado; color nunca es la única señal                                      | Texto en color de estado (pérdida de contraste)                     |
| Anchos intrínsecos Progress/Skeleton | `min-width: var(--strata-space-10)`                           | Evita colapso a 0 en flex centrado sin romper `width: 100%`                                  | `width` fija (rompe layouts)                                        |

## Evidencia de verificación

- `pnpm check`: **verde** (audit: token-validator, design-rules, icon-rules;
  format: prettier; lint; typecheck; test; build; build:catalog;
  verify:packages).
- `pnpm test`: **857 tests verdes** (incluidos search-field, date-field,
  select, i18n-parity, catalog-gaps actualizados, viewer-settings actualizados).
- `pnpm test:a11y`: **0 violaciones críticas axe** en claro/oscuro; los nuevos
  popups (Select, DateField, Popover) pasan axe abiertos
  (`visual/a11y.spec.ts`).
- `pnpm test:visual`: **408 pasadas, 2 fallidas preexistentes no relacionadas**
  (`catalog.spec.ts:331` y `ssr-host.spec.ts:19` ya fallaban en la primera
  ejecución sobre esta base y no tocan componentes modificados).
- Capturas «después»: `docs/iterations/polish-1/` (ver nota más abajo).
- Bundle ASP.NET: `strata.css` +538 B, `strata.js` +35 066 B frente a
  `0.2.0-next.5` (DateField y Select propios; justificado arriba).
- MamayaWiki: usos de Select, DateField, PageHeader, AppShell, Alert y
  FileUpload verificados; TagHelpers y POST de formulario siguen funcionando
  (`integrations/aspnet`).

**Nota sobre capturas:** este entorno no tiene revisor con capacidad de imagen
(por decisión del modelo, no se pueden inspeccionar PNG). Siguiendo el método
de ADR 0001, la verificación visual se hizo con computed styles, geometría
(`getBoundingClientRect`), muestreo de píxeles y axe en claro/oscuro,
desktop/móvil, en lugar de baselines de píxeles (el repositorio no almacena
`*-snapshots/` por diseño, ver `AGENTS.md`). El directorio
`docs/iterations/polish-1/` existe para alojar las capturas «después» de los 12
ajustes (claro y oscuro) cuando se disponga de un revisor de imágenes; se
enlazan desde este ADR.

## Cómo revertir

Cada ajuste es retrocompatible y documentado. Para revertir la iteración
completa:

1. `git revert` de los commits en `feat/editorial-polish` (o descartar la rama;
   `main` no se toca).
2. Volver a los valores anteriores de `docs/DESIGN-LAWS.md`,
   `docs/foundations/SCALE.md`, `docs/COMPONENT-SIZING-CONTRACT.md`.
3. Eliminar los tokens `--strata-control-height-*` de
   `packages/tokens/src/tokens.json` y `packages/tokens/build-css.mjs`.
4. Restaurar `Select.ts` y `DateField.ts` a las versiones nativas de
   `main` (o pinchar `@strata-design-system/*` a `0.2.0-next.5`).
5. Eliminar los changesets de `.changeset/` correspondientes y no ejecutar
   `changeset version`.

Como `main` nunca se fusiona, basta con no hacer merge de `feat/editorial-polish`.

## Cambios de documento asociados

- `docs/DESIGN-LAWS.md`: ley 1 (radio de controles), ley 4 (color de Alert).
- `docs/foundations/SCALE.md`: tabla de radios y nota de controles.
- `docs/COMPONENT-SIZING-CONTRACT.md`: §3 alturas de control y tokens.
- `docs/consumers/mamayawiki.md`: sección de cambios que afectan a MamayaWiki
  - tamaño del bundle ASP.NET.
- `.changeset/`: un changeset por ajuste relevante (12 files).

## Apéndice: commit de referencia

Último commit de `feat/editorial-polish`: se registra en el informe final de
la iteración.
