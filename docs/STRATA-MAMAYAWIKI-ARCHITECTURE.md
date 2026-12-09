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

| Necesidad / flujo MamayaWiki | Atomic Design | Componente | API pública | Pruebas | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| Copiar hash SHA-256, correlation ID y referencias largas (STR-REQ-06, M07) | Molécula | `strata-copy-field` | `label`, `value`, `copy-label`, `copied-label`, `disabled`; eventos `strata-copy { value }` y `strata-copy-error` | clipboard mock, valor completo, error/fallback, live region, disabled | La presentación puede truncarse, pero copia el valor completo; solo accede al portapapeles tras clic y anuncia el resultado. |
| Historial inmutable de artículos, activos y casos (W05, W13, C12) | Organismo | `strata-timeline` | `label`, `events: {id,title,date,dateTime,actor,description,status,reason}[]` | orden, campos opcionales, texto no confiable, slot fallback | Respeta el orden del servidor y muestra actor, fecha, estado y motivo; no muta el historial. |
| Comparar versiones (W05) | Organismo | `strata-diff` | `old`, `newText` (HTML attribute `new`), `mode="side-by-side\|unified"`, `old-label`, `new-label`, `label` | comparación, modo responsive, contenido HTML como texto | Distingue antes/después con etiquetas y marcas textuales; no ejecuta HTML. Release A es diff de texto, no alineación semántica por bloques. |
| Procedencia y relaciones entre activos, fuentes y casos (W13, C06, C09) | Organismo | `strata-provenance`, `strata-relationship-graph` | `items[]`, `nodes[]`, `relationships[]`, `current-id` | enlaces seguros, relaciones incidentes, nodos ausentes | Solo recibe registros autorizados; el host filtra nodos/aristas y no expone recursos no consultables. |
| Checklist de exactitud, privacidad, procedencia, clasificación y consistencia (W06, W07) | Organismo | `strata-review-checklist` | `label`, `items: {id,label,description,status,blocking}[]`; status: `pending\|passed\|failed\|not-applicable` | estados, blockers, accesibilidad, ausencia de mutación | Muestra estado autoritativo del servidor; señala bloqueos, pero no aprueba, publica ni cambia decisiones. |
| Resultados de búsqueda con fragmento y término marcado (W14, STR-REQ-10) | Molécula / extensión | `strata-entry` existente | `highlight` (texto plano) | coincidencias múltiples, acentos/case, contenido no confiable | Reutiliza Entry; solo envuelve coincidencias en `<mark>` y nunca acepta HTML arbitrario. |
| Paginación por cursor de API (W12, W14, STR-REQ-11) | Molécula | `strata-cursor-pagination` | `previous-href`, `next-href`, `range`, etiquetas y `label` | URLs GET seguras, filtros preservados, extremos, no-JS | El servidor determina cursores y resultados autorizados; navegación nativa por enlaces, sin total supuesto. |
| Cola de adjuntos y cuarentena (C10) | Organismo / composición | `strata-upload-queue` + `strata-file-upload` | `items[]` de estado host y slot `upload` | estados, progreso, cuarentena, no acciones de storage | Ningún archivo aparece disponible antes de la confirmación del servidor/escáner; el componente no gestiona almacenamiento. |
| Comentarios y anotaciones ancladas a bloques (W06) | Molécula / composición | `strata-comment`, `strata-comment-thread`, `strata-annotation` | `label`, `author`, `date`, `status`, `href` y slot | anclaje estable, enlaces seguros, teclado | No alteran contenido versionado; IDs, permisos y persistencia permanecen en servidor. |
| Colas de aprobación/publicación, workspace de caso, panel de fuentes y shell | Template / composición | `AppShell`, `PageHeader`, `Entry`, `Tabs`, `DataTable`, `FilterBar`, `Drawer`, `DescriptionList` existentes | Composición Razor | escenarios ASP.NET, a11y y SSR | No convertir cada pantalla de producto en un Web Component de dominio. |

## Release A

| ID | Entrega | Nivel | Resultado |
| --- | --- | --- | --- |
| A-01 | CopyField | Molécula | Implementado |
| A-02 | Timeline | Organismo | Implementado |
| A-03 | Diff textual | Organismo | Implementado |
| A-04 | Provenance | Organismo | Implementado |
| A-05 | ReviewChecklist de solo lectura | Organismo | Implementado |
| A-06 | Exports, tipos, catálogo, i18n y pruebas contractuales | Infraestructura | Implementado |
| A-07 | Consumo por ASP.NET Core | Integración | Se sirve mediante el bundle ASP.NET existente |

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

| ID | Entrega | Resultado |
| --- | --- | --- |
| B-01 | `strata-cursor-pagination` con enlaces GET anterior/siguiente y rango opcional | Implementado |
| B-02 | `strata-entry[highlight]` para coincidencias textuales seguras | Implementado |
| B-03 | Exports, tipos globales, catálogo y documentación | Implementado |
| B-04 | Pruebas contractuales de extremos, URLs inseguras y marcado seguro | Añadidas; ejecución pendiente |

El host conserva los parámetros de filtro en las URLs que entrega. El componente no calcula ni decodifica cursores, no inventa totales y no sustituye la autorización del servidor. TagHelpers siguen en evaluación como paquete NuGet separado; diff semántico por bloques queda fuera de Release B.

### Release C

| ID | Entrega | API / contrato | Pruebas | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| C-01 | `strata-annotation` | `label`, `author`, `date`, `date-time`, `status`, `href` y slot | texto no confiable, enlace seguro, metadatos opcionales | Presenta una nota anclada a un fragmento estable; el host conserva IDs, permisos y persistencia. |
| C-02 | `strata-upload-queue` | `items: {id,name,size,status,progress,message}[]`, slot `upload` | estados, progreso acotado, texto, ausencia de acciones de almacenamiento | Compone `strata-file-upload` y estados autoritativos; no implementa almacenamiento, escaneo, cancelación ni reintentos. |
| C-03 | `strata-relationship-graph` | `current-id`, `nodes[]`, `relationships[]`, `label` | relaciones incidentes, nodos ausentes, enlaces inseguros | Presenta relaciones autorizadas como lista accesible; el host filtra nodos y aristas antes de asignarlos. No es un grafo force-directed. |
| C-04 | Exports, tipos, catálogo, i18n y documentación | exports ESM y `HTMLElementTagNameMap` | registro, contratos y catálogo | Los tres elementos aparecen en catálogo y API pública. |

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
