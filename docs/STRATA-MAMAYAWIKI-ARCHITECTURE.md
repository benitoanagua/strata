# STRATA × MamayaWiki — arquitectura y propuesta de expansión

- Estado: Release A, B y C implementados en la rama `improvements`
- Consumidor de referencia: MamayaWiki, ASP.NET Core MVC / Razor
- Integración soportada: `integrations/aspnet` exclusivamente

## Objetivo y límites

Traducir los flujos descritos por MamayaWiki a contratos de UI reutilizables. STRATA aporta presentación, semántica y comportamiento local. MamayaWiki conserva autorización, persistencia, reglas editoriales, orden canónico, clasificación, decisiones de revisión, aprobación y publicación.

### Principios no negociables

1. ASP.NET Core / Razor es el único adaptador de plataforma mantenido.
2. SSR-first: el HTML del servidor es la fuente de verdad; no ocultar contenido esencial si `strata.js` no carga.
3. No breaking changes: no renombrar ni eliminar propiedades, atributos, eventos, slots o exports existentes. Las extensiones son aditivas.
4. Los datos de usuario se renderizan como texto; nunca se interpretan como HTML.
5. El servidor filtra listas, relaciones, conteos y enlaces por autorización antes de entregarlos a STRATA.
6. CSP estricta: sin scripts inline, `eval`, `new Function` ni requisito de `style-src-attr 'unsafe-inline'`.
7. Tokens STRATA, semántica nativa, foco visible, estados no dependientes solo del color y reduced motion.

## Arquitectura

```text
MamayaWiki (ASP.NET Core MVC / Razor)
  ├─ Controllers / application services
  │    ├─ autorización y filtrado de datos
  │    ├─ versionado y estado editorial
  │    └─ URLs, cursores y auditoría
  ├─ Razor views (HTML SSR + antiforgery)
  │    └─ strata-* custom elements + light-DOM fallbacks
  └─ Static Web Assets / NuGet
       └─ StrataDesignSystem.Web
            ├─ strata.css
            ├─ strata-fonts.css
            ├─ strata.js
            └─ manifest.json
```

Los elementos se publican desde `@strata-design-system/components` y llegan al consumidor mediante el bundle ASP.NET existente. No se añade runtime MamayaWiki ni se acopla STRATA a modelos C# del dominio.

## Matriz de trazabilidad MamayaWiki → componente → API → pruebas → aceptación

| Necesidad / flujo MamayaWiki                                                             | Atomic Design           | Componente                                                                                                  | API pública                                                                                                       | Pruebas                                                               | Criterio de aceptación                                                                                                                      |
| ---------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Copiar hash SHA-256, correlation ID y referencias largas (STR-REQ-06, M07)               | Molécula                | `strata-copy-field`                                                                                         | `label`, `value`, `copy-label`, `copied-label`, `disabled`; eventos `strata-copy { value }` y `strata-copy-error` | clipboard mock, valor completo, error/fallback, live region, disabled | La presentación puede truncarse, pero copia el valor completo; solo accede al portapapeles tras clic y anuncia el resultado.                |
| Historial inmutable de artículos, activos y casos (W05, W13, C12)                        | Organismo               | `strata-timeline`                                                                                           | `label`, `events: {id,title,date,dateTime,actor,description,status,reason}[]`                                     | orden, campos opcionales, texto no confiable, slot fallback           | Respeta el orden del servidor y muestra actor, fecha, estado y motivo; no muta el historial.                                                |
| Comparar versiones (W05)                                                                 | Organismo               | `strata-diff`                                                                                               | `old`, `newText` (HTML attribute `new`), `mode="side-by-side\|unified"`, `old-label`, `new-label`, `label`        | comparación, modo responsive, contenido HTML como texto               | Distingue antes/después con etiquetas y marcas textuales; no ejecuta HTML. Release A es diff de texto, no alineación semántica por bloques. |
| Procedencia y relaciones entre activos, fuentes y casos (W13, C06, C09)                  | Organismo               | `strata-provenance`, `strata-relationship-graph`                                                            | `items[]`, `nodes[]`, `relationships[]`, `current-id`                                                             | enlaces seguros, relaciones incidentes, nodos ausentes                | Solo recibe registros autorizados; el host filtra nodos/aristas y no expone recursos no consultables.                                       |
| Checklist de exactitud, privacidad, procedencia, clasificación y consistencia (W06, W07) | Organismo               | `strata-review-checklist`                                                                                   | `label`, `items: {id,label,description,status,blocking}[]`; status: `pending\|passed\|failed\|not-applicable`     | estados, blockers, accesibilidad, ausencia de mutación                | Muestra estado autoritativo del servidor; señala bloqueos, pero no aprueba, publica ni cambia decisiones.                                   |
| Resultados de búsqueda con fragmento y término marcado (W14, STR-REQ-10)                 | Molécula                | `strata-search-result` + `strata-entry[highlight]`                                                          | `title`, `href`, `excerpt`, `highlight`, `category`, `metadata`                                                   | coincidencias múltiples, enlaces seguros, contenido no confiable      | Presenta resultados dedicados y conserva Entry como opción general; el servidor controla ranking y autorización.                            |
| Paginación por cursor de API (W12, W14, STR-REQ-11)                                      | Molécula                | `strata-cursor-pagination`                                                                                  | `previous-href`, `next-href`, `range`, etiquetas y `label`                                                        | URLs GET seguras, filtros preservados, extremos, no-JS                | El servidor determina cursores y resultados autorizados; navegación nativa por enlaces, sin total supuesto.                                 |
| Filtrado por facetas de búsqueda                                                         | Molécula                | `strata-facet-panel`                                                                                        | `facets[]`, `selected`, `action`, `method`                                                                        | fieldsets, selección, action segura, envío sin JS                     | El host entrega opciones y conteos autorizados; el formulario nativo conserva progressive enhancement.                                      |
| Cambio de organización, workspace o caso                                                 | Molécula                | `strata-context-switcher`                                                                                   | `options[]`, `value`, `name`; evento `strata-change`                                                              | teclado, cambio de valor, evento                                      | El servidor valida membresía y permisos; el componente no concede acceso ni navega por su cuenta.                                           |
| Notificaciones de usuario                                                                | Molécula                | `strata-notification-item`                                                                                  | `title`, `message`, `date`, `level`, `read`, `href`                                                               | estado leído, enlaces seguros, no acciones mutantes                   | Presentación de solo lectura; el host controla lectura, descarte y autorización.                                                            |
| Auditoría inmutable                                                                      | Molécula                | `strata-audit-event`                                                                                        | `actor`, `action`, `target`, `date`, `details`, `event-id`, `correlation-id`                                      | texto no confiable, enlaces seguros, IDs                              | Presenta eventos autoritativos sin editar ni borrar registros.                                                                              |
| Cola de adjuntos y cuarentena (C10)                                                      | Organismo / composición | `strata-upload-queue` + `strata-file-upload`                                                                | `items[]` de estado host y slot `upload`                                                                          | estados, progreso, cuarentena, no acciones de storage                 | Ningún archivo aparece disponible antes de la confirmación del servidor/escáner; el componente no gestiona almacenamiento.                  |
| Comentarios y anotaciones ancladas a bloques (W06)                                       | Molécula / composición  | `strata-comment`, `strata-comment-thread`, `strata-annotation`                                              | `label`, `author`, `date`, `status`, `href` y slot                                                                | anclaje estable, enlaces seguros, teclado                             | No alteran contenido versionado; IDs, permisos y persistencia permanecen en servidor.                                                       |
| Colas de aprobación/publicación, workspace de caso, panel de fuentes y shell             | Template / composición  | `AppShell`, `PageHeader`, `Entry`, `Tabs`, `DataTable`, `FilterBar`, `Drawer`, `DescriptionList` existentes | Composición Razor                                                                                                 | escenarios ASP.NET, a11y y SSR                                        | No convertir cada pantalla de producto en un Web Component de dominio.                                                                      |

## Release A

| ID   | Entrega                                                | Nivel           | Resultado                                     |
| ---- | ------------------------------------------------------ | --------------- | --------------------------------------------- |
| A-01 | CopyField                                              | Molécula        | Implementado                                  |
| A-02 | Timeline                                               | Organismo       | Implementado                                  |
| A-03 | Diff textual                                           | Organismo       | Implementado                                  |
| A-04 | Provenance                                             | Organismo       | Implementado                                  |
| A-05 | ReviewChecklist de solo lectura                        | Organismo       | Implementado                                  |
| A-06 | Exports, tipos, catálogo, i18n y pruebas contractuales | Infraestructura | Implementado                                  |
| A-07 | Consumo por ASP.NET Core                               | Integración     | Se sirve mediante el bundle ASP.NET existente |

### Contratos y responsabilidades

- Los elementos usan el namespace `strata-*` y tokens/i18n de STRATA.
- Los datos complejos se asignan como propiedades JS (`events`, `items`), no como JSON en atributos.
- Timeline, Provenance y ReviewChecklist aceptan slot por defecto como fallback light-DOM.
- Diff renderiza strings mediante interpolación Lit; no usa `unsafeHTML`.
- ReviewChecklist no ofrece botones ni checkboxes para mutar estado.
- CopyField accede al Clipboard API solo tras acción del usuario y emite eventos de éxito/error.
- Los cinco componentes quedan en madurez beta hasta completar pruebas visuales y a11y en navegador real.

## Uso desde Razor

El controlador entrega DTOs ya autorizados. La vista conserva HTML SSR y el módulo JS estático del host asigna las propiedades tipadas:

```razor
<strata-timeline id="article-history" label="Historial del artículo"></strata-timeline>
<strata-review-checklist id="review-checks" label="Lista de revisión"></strata-review-checklist>
<strata-copy-field label="SHA-256" value="@Model.Sha256"></strata-copy-field>
<strata-cursor-pagination label="Resultados" range="21–40">
  <a rel="prev" href="@Model.PreviousUrl">Anterior</a>
  <a rel="next" href="@Model.NextUrl">Siguiente</a>
</strata-cursor-pagination>
```

```js
const history = document.querySelector("#article-history");
history.events = model.authorizedHistory;

const checks = document.querySelector("#review-checks");
checks.items = model.reviewChecks;
```

El código vive en un archivo JS estático, nunca en un bloque inline. Serializar con el serializador seguro de ASP.NET Core y autorizar antes de serializar. Evitar que títulos o metadatos de recursos privados aparezcan en el HTML.

## Releases siguientes

### Release B

| ID   | Entrega                                                    | Resultado                     |
| ---- | ---------------------------------------------------------- | ----------------------------- |
| B-01 | CursorPagination                                           | Implementado                  |
| B-02 | Entry[highlight]                                           | Implementado                  |
| B-03 | FacetPanel                                                 | Implementado                  |
| B-04 | SearchResult                                               | Implementado                  |
| B-05 | ContextSwitcher                                            | Implementado                  |
| B-06 | NotificationItem                                           | Implementado                  |
| B-07 | AuditEvent                                                 | Implementado                  |
| B-08 | Exports, tipos, catálogo interactivo, i18n y documentación | Implementado                  |
| B-09 | Pruebas contractuales                                      | Añadidas; ejecución pendiente |

FacetPanel usa controles HTML nativos y envío GET/POST; SearchResult presenta resultados sin interpretar HTML; ContextSwitcher emite `strata-change`; NotificationItem y AuditEvent son presentacionales e inmutables. El host conserva autorización, membresía, ranking, filtros y persistencia. Entry[highlight] sigue disponible para listados generales.

### Release C

| ID   | Entrega                                        | API / contrato                                                   | Pruebas                                                                  | Criterio de aceptación                                                                                                                   |
| ---- | ---------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| C-01 | `strata-annotation`                            | `label`, `author`, `date`, `date-time`, `status`, `href` y slot  | texto no confiable, enlace seguro, metadatos opcionales                  | Presenta una nota anclada a un fragmento estable; el host conserva IDs, permisos y persistencia.                                         |
| C-02 | `strata-upload-queue`                          | `items: {id,name,size,status,progress,message}[]`, slot `upload` | estados, progreso acotado, texto, ausencia de acciones de almacenamiento | Compone `strata-file-upload` y estados autoritativos; no implementa almacenamiento, escaneo, cancelación ni reintentos.                  |
| C-03 | `strata-relationship-graph`                    | `current-id`, `nodes[]`, `relationships[]`, `label`              | relaciones incidentes, nodos ausentes, enlaces inseguros                 | Presenta relaciones autorizadas como lista accesible; el host filtra nodos y aristas antes de asignarlos. No es un grafo force-directed. |
| C-04 | Exports, tipos, catálogo, i18n y documentación | exports ESM y `HTMLElementTagNameMap`                            | registro, contratos y catálogo                                           | Los tres elementos aparecen en catálogo y API pública.                                                                                   |

`ReviewChecklist` ya se entregó en Release A y no se duplica. El panel de fuentes/contexto se compone con `Provenance`, `RelationshipGraph` y componentes existentes. ContextSwitcher, NotificationItem y AuditEvent siguen siendo patrones compuestos hasta que exista un contrato independiente. TagHelpers Razor permanecen en evaluación; ASP.NET Core sigue siendo la única integración.

## Gates de verificación

Antes de marcar Release A, B y C como estables:

1. `pnpm --filter @strata-design-system/components typecheck`
2. `pnpm --filter @strata-design-system/components test`
3. `pnpm --filter @strata/catalog typecheck`
4. `pnpm --filter @strata/catalog test`
5. `pnpm check`
6. `pnpm --filter @strata/integration-aspnet build`
7. `pnpm pack:nuget` y smoke test del sample ASP.NET Core.
8. Playwright con CSP sin `style-src-attr 'unsafe-inline'`, teclado, lector de pantalla y viewport móvil.

## Decisiones de no-regresión

- No se cambia el comportamiento de `strata-pagination`; cursor pagination es un elemento nuevo.
- No se modifica el contrato de `strata-entry` en Release A.
- No se alteran semántica ni eventos de `strata-comment`.
- No se añaden dependencias de runtime.
- No se añaden integraciones MediaWiki ni VitePress.
- La UI no decide autorización, retención, revisión, aprobación, publicación ni borrado.

## Atomic Design y reutilización interna

La API pública conserva sus custom elements y contratos actuales. Atomic Design clasifica responsabilidades; no obliga a fusionar componentes con interacciones distintas ni a publicar cada primitivo interno.

| Nivel       | Criterio                                                        | Ejemplos STRATA                                                                 |
| ----------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Foundations | Tokens, traducciones, estilos base, eventos y utilidades sin UI | `tokens`, `i18n`, `StrataBase`, `utils/items`, `utils/overlay`                  |
| Atoms       | Controles visuales indivisibles y estados básicos               | Button, IconButton, CloseButton, Badge, Avatar, Spinner, Progress, Skeleton     |
| Molecules   | Controles compuestos pequeños con una tarea concreta            | SearchField, FormRow, ListItem, MenuItem, NavItem, NotificationItem, AuditEvent |
| Organisms   | Secciones funcionales compuestas por moléculas y átomos         | FilterBar, FacetPanel, CommentThread, ArticleHeader, DataTable, AppShell        |
| Templates   | Estructuras de página sin reglas de dominio                     | PageLayout y composiciones Razor                                                |

### Reglas de dependencia

1. Foundations no importa componentes de UI.
2. Atoms dependen solo de Foundations y de otros átomos estrictamente necesarios.
3. Molecules pueden componer átomos; Organisms pueden componer moléculas y átomos.
4. Templates componen organismos; ningún componente inferior importa un nivel superior.
5. Los helpers compartidos permanecen internos y no crean nuevas etiquetas públicas sin una necesidad de producto.
6. Los componentes especializados mantienen su contrato público aunque reutilicen internamente un primitivo.

### Auditoría de `StrataBase.ts`

`strataComponentStyles` funciona como una hoja base compartida por componentes Lit que extienden `StrataElement`, pero actualmente mezcla varias capas: reset de host/controles, tokens de tamaño, tipografía, patrones de formularios, navegación, menús, superficies flotantes, listas y patrones de componentes concretos.

Decisión de esta pasada: **no eliminar ni mover selectores de `StrataBase.ts` sin inventario de uso completo**. Los estilos se aplican dentro del árbol de estilos de cada componente Lit, por lo que una clase definida en la hoja base solo afecta al markup de ese árbol; la presencia de una regla no demuestra que sea utilizada por toda la librería. La extracción mecánica podría romper componentes que dependen de clases históricas.

Hallazgos verificables en el código inspeccionado:

- El bloque de host/reset/tokens de tamaño es una fundación transversal y debe permanecer en la base.
- Las reglas de títulos, avatar, menú, navegación, campos, tooltip, popover, drawer, bottom-sheet, tag, lista, spinner, upload y stepper son patrones de UI concretos; no deberían formar parte de un reset universal sin confirmar consumidores.
- `component-base.css` contiene además un anillo de foco global para Button y otros controles en light DOM. Las reglas de foco de componentes con Shadow DOM deben mantenerse locales o compartirse mediante primitivas compatibles con Shadow DOM; no se debe asumir que una regla global atraviesa el límite del shadow root.
- `interaction-styles.ts` centraliza ahora el foco visible para IconButton, CloseButton, NavItem y MenuItem, y el reset de listas para IndexList y RankedList. No se ha cambiado el estilo ni el contrato de Button.

Inventario estático realizado para los 105 archivos TypeScript de elementos. Se extrajeron de `StrataBase` los estilos de Spinner, Stepper, el input de NumberField y Tooltip hacia sus componentes propietarios; cada uno conserva explícitamente `strataComponentStyles`. Los grupos compartidos de avatar, menú, navegación, campos y listas permanecen en la base. Drawer y las reglas sin consumidor literal confirmado quedan pendientes de inspección adicional. El método y la matriz están en `docs/STRATABASE-SELECTOR-INVENTORY.md`. No se han ejecutado todavía pruebas ni regresión visual.

### Consolidación de avatares

- Los estilos de `.strata-avatar` y su imagen se trasladaron de `StrataBase` al componente propietario `Avatar.ts`.
- `AuthorBox` y `Comment` mantienen sus contratos y reutilizan `strata-avatar`, sin duplicar presentación, cálculo de iniciales ni fallback.
- Ambos componentes ahora indican explícitamente `variant="photo"` cuando proporcionan una URL de avatar. Antes pasaban `src` pero el avatar permanecía en su variante predeterminada de iniciales, por lo que la fotografía no se mostraba.
- Se conserva el fallback a iniciales ante error de carga y el reinicio del estado de error cuando cambia la URL.

### Consolidación de navegación y menús

- `utils/interaction-styles.ts` expone `navigationItemStyles` como anatomía visual compartida para enlaces/botones de navegación y menú: foco visible, hover, selección, disabled, espaciado y reset base.
- `NavItem` y `MenuItem` componen el mismo primitivo, pero mantienen clases y variantes propias para tipografía, ancho, alineación e iconos.
- `Nav` conserva el comportamiento responsive, el toggle móvil y su navegación por teclado. `Menu` conserva su superficie y semántica de navegación lateral.
- Se retiraron de `StrataBase` las reglas específicas de los contenedores `.strata-nav` y `.strata-menu`; permanecen en los componentes propietarios.
- No se fusionan los componentes ni sus contratos: navegación mediante enlaces y acciones mediante botones siguen siendo decisiones de cada componente.

### Consolidación de estilos de formularios

- `utils/formAssociated.ts` es la fuente única de `strataFieldLayoutStyles`, `strataFieldErrorStyles` y `strataChoiceControlStyles`.
- `StrataBase` compone los estilos de layout/validación compartidos en `strataComponentStyles`; se retiraron las reglas duplicadas de etiqueta, fieldset, range, campo, wrapper, error, estado inválido y espaciado.
- Checkbox y Radio consumen el mismo primitivo visual de controles de selección. Sus contratos, estado, eventos y lógica de asociación a formularios permanecen separados.
- DateField, NumberField, SearchField, Slider, FileUpload y Fieldset conservan sus estilos especializados y consumen la base compartida según su implementación actual.
- La consolidación es de estilos, no de lógica de negocio ni de validación. Se añadió una prueba de composición de los primitivos compartidos.

### Refactorización de responsabilidades compartidas

- `Modal` y `Drawer` reutilizan `utils/overlay.ts` para bloqueo de scroll con conteo de overlays, captura/restauración de foco y trampa de teclado. Conservan sus eventos, atributos, presentación y diferencias de interacción.
- `safeHref` y `parseItems` permanecen en `utils/items.ts` como fuentes compartidas para enlaces y colecciones.
- `FilterBar` y `FacetPanel` continúan separados: la barra puede ofrecer controles combinados y el panel conserva un formulario nativo de facetas. La normalización y los contratos de selección no deben divergir sin una razón explícita.
- `Button`, `IconButton` y `CloseButton` permanecen como APIs especializadas. `utils/interaction-styles.ts` comparte el tratamiento de foco visible entre IconButton, CloseButton, NavItem y MenuItem; no se crea un botón genérico ni se mezclan sus contratos.
- `IndexList` y `RankedList` reutilizan `listResetStyles` para normalizar listas sin borrar sus diferencias de agrupación y numeración.
- `Alert`, `MessageBar` y `NotificationItem` componen `utils/feedback-styles.ts` para resolver los acentos semánticos `neutral`, `info`, `success`, `warning` y `error`; Alert también reutiliza el mapa de iconos de estado. Los temporizadores de snackbar, el cierre de MessageBar, la visibilidad, la posición, el estado leído y los anuncios ARIA siguen siendo responsabilidad de cada componente.
- `Alert`, `MessageBar` y `NotificationItem` tienen ciclos de vida y semánticas diferentes. Los estados visuales deben derivarse de tokens semánticos compartidos y los componentes deben evitar replicar reglas de estado o de traducción.
- `MenuItem` y `NavItem` conservan semánticas de acción y navegación distintas. Cualquier primitivo interno común debe limitarse a anatomía visual/foco, sin mezclar navegación con ejecución de acciones.
- `IndexList` y `RankedList` son presentaciones especializadas; deben reutilizar la semántica de lista cuando corresponda, no convertirse en aliases del mismo componente.

La clasificación del catálogo interactivo debe reflejar estos niveles. Los elementos públicos especializados pueden aparecer en más de un escenario de composición, pero cada etiqueta tendrá una sola responsabilidad documentada.
