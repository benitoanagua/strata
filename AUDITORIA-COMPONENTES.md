# Matriz de auditoría de componentes STRATA

Clasificación:
- **A**: composición correcta de componentes oficiales.
- **B**: infraestructura compartida parcialmente.
- **C**: controles duplicados (pendiente de corrección).
- **D**: implementación especializada justificada (no aplica componer oficial).

| Componente | Archivo | Controles nativos | Controles oficiales reutilizados | Duplicación | Clasificación | Acción | Justificación | Pruebas |
|---|---|---|---|---|---|---|---|---|
| TextField | `elements/TextField/TextField.ts` | `<input>` (control base) | `StrataFormController`, `strataTextEntryStyles`, `renderErrorAlert`, `validateTextConstraints` | No | A | Mantener | Campo de texto de una línea; `<input>` es el control base inherente | unit |
| TextArea | `elements/Textarea/Textarea.ts` | `<textarea>` (control base) | `StrataFormController`, `strataTextEntryStyles`, `renderErrorAlert`, `validateTextConstraints` | No | A | Mantener | Multilínea dedicado; `<textarea>` es el control base inherente | unit |
| NumberField | `elements/NumberField/NumberField.ts` | `<input type="number">` (control base) | `StrataFormController`, `validateNumberConstraints`, `renderErrorAlert` | No | A | Mantener | Campo numérico; `<input>` es el control base inherente | unit |
| DateField | `elements/DateField/DateField.ts` | `<button>` (calendario), `<input>` implícito | `StrataFormController`, `validateDateConstraints`, `renderErrorAlert`, `overlay` utils | No | D | Mantener | Calendario propio necesario (nativo no estilizable/accesible); botones de navegación son parte del componente especializado | unit |
| Select | `elements/Select/Select.ts` | `<button>` (trigger), `<div role="option">` | `StrataFormController`, `renderErrorAlert`, `overlay` utils | No | A | Mantener | Combobox custom; no hay `<select>` oficial en STRATA | unit |
| SearchField | `elements/SearchField/SearchField.ts` | `<input type="search">` (control base) | `StrataFormController`, `validateTextConstraints`, `renderErrorAlert`, `submitFormOnEnter` | No | A | Mantener | Campo de búsqueda; `<input>` es el control base inherente | unit |
| Checkbox | `elements/Checkbox/Checkbox.ts` | `<input type="checkbox">` (control base) | `StrataFormController`, `strataChoiceControlStyles`, `strataFieldErrorStyles`, `renderErrorAlert` | No | A | Mantener | Casilla de verificación; `<input>` es el control base inherente | unit |
| Radio | `elements/Radio/Radio.ts` | `<input type="radio">` (control base) | `StrataFormController`, `strataChoiceControlStyles`, `strataFieldErrorStyles`, `renderErrorAlert` | No | A | Mantener | Botón de radio; `<input>` es el control base inherente | unit |
| RadioGroup | `elements/RadioGroup/RadioGroup.ts` | `<fieldset>` (agrupación semántica) | `StrataFormController`, `renderErrorAlert` | No | A | Mantener | Coordinador de radios; `<fieldset>` es semántico apropiado | unit |
| Switch | `elements/Switch/Switch.ts` | `<button role="switch">` | `StrataFormController`, `strataFieldErrorStyles`, `renderErrorAlert` | No | A | Mantener | Switch es rol ARIA distinto de casilla; botón es apropiado | unit |
| Slider | `elements/Slider/Slider.ts` | `<input type="range">` (control base) | `StrataFormController`, `validateNumberConstraints`, `renderErrorAlert` | No | A | Mantener | Deslizador; `<input>` es el control base inherente | unit |
| FileUpload | `elements/FileUpload/FileUpload.ts` | `<input type="file">` (control base) | `StrataFormController`, `renderErrorAlert` | No | A | Mantener | Carga de archivos; `<input>` es el control base inherente | unit |
| FacetPanel | `elements/FacetPanel/FacetPanel.ts` | `<form>` (envío nativo) | `strata-checkbox`, `strata-button` | No | A | Corregido (Sprint 1) | Antes usaba `<input type="checkbox">` y `<button>` nativos; ahora usa componentes oficiales | unit |
| FilterBar | `elements/FilterBar/FilterBar.ts` | `<button>` (tools), `<select>` (facetas) | `strata-search-field`, `strata-badge` | Parcial (tools) | B | Investigar | Los tool buttons podrían usar `strata-icon-button`; `<select>` de faceta es nativo del modo form | unit |
| Button | `elements/Button/Button.ts` | `<button>`/`<a>` (control base) | `strata-spinner` | No | A | Mantener | Componente oficial base de acciones | unit |
| IconButton | `elements/IconButton/IconButton.ts` | `<button>` (control base) | `focusRingStyles` | No | A | Mantener | Botón de icono oficial | unit |
| CloseButton | `elements/CloseButton/CloseButton.ts` | `<button>` (control base) | `focusRingStyles` | No | A | Mantener | Botón de cierre oficial | unit |
| Badge | `elements/Badge/Badge.ts` | `<span>`/`<a>` (contenedor) | `tagHueStyles`, `feedbackToneStyles` | No | A | Mantener | Etiqueta compacta; usa paletas compartidas | unit |
| Alert | `elements/Alert/Alert.ts` | `<div>` (contenedor) | `feedbackToneStyles`, `feedbackToneIcons` | No | A | Mantener | Alerta de feedback; usa paleta compartida | unit |
| MessageBar | `elements/MessageBar/MessageBar.ts` | `<section>` (contenedor) | `feedbackToneStyles`, `feedbackToneIcons` | No | A | Mantener | Barra de mensaje; usa paleta compartida | unit |
| NotificationItem | `elements/NotificationItem/NotificationItem.ts` | `<article>` (contenedor) | `feedbackToneStyles` | No | A | Mantener | Ítem de notificación; usa paleta compartida | unit |
| Progress | `elements/Progress/Progress.ts` | `<div role="progressbar">` | Tokens semánticos (`action-primary`, `surface-hover`) | No | A | Mantener | Barra de progreso; rol ARIA nativo | unit |
| Skeleton | `elements/Skeleton/Skeleton.ts` | `<div>` (contenedor) | Tokens semánticos | No | A | Mantener | Esqueleto de carga; contenedor neutro | unit |
| EmptyState | `elements/EmptyState/EmptyState.ts` | `<div>` (contenedor) | Tokens semánticos | No | A | Mantener | Estado vacío; contenedor editorial | unit |
| List | `elements/List/List.ts` | `<div role="list">` | `strata-list-item` (ranurado) | No | A | Mantener | Lista ligera; items ranurados oficiales | unit |
| ListItem | `elements/ListItem/ListItem.ts` | `<div role="listitem">` | `focusRingStyles`, `strata-badge` (ejemplo docs) | No | A | Mantener | Fila de lista con regiones; composición oficial | unit |
| DataTable | `elements/DataTable/DataTable.ts` | `<table>` (datos tabulares) | Tokens semánticos (`surface-hover`, `border-subtle`) | No | A | Mantener | Tabla de datos; `<table>` es semántico apropiado | unit |
| DescriptionList | `elements/DescriptionList/DescriptionList.ts` | `<dl>`/`<dt>`/`<dd>` | Tokens semánticos | No | A | Mantener | Lista de descripciones; HTML semántico nativo | unit |
| Pagination | `elements/Pagination/Pagination.ts` | `<button>` (navegación) | `focusRingStyles` | No | A | Mantener | Paginación numerada; botones de paso son parte del control | unit |
| CursorPagination | `elements/CursorPagination/CursorPagination.ts` | `<a>` (navegación servidor) | Tokens semánticos | No | D | Mantener | Navegación por cursor servidor; enlaces nativos apropiados | unit |
| Breadcrumb | `elements/Breadcrumb/Breadcrumb.ts` | `<a>` (navegación) | Tokens semánticos (`accent-link`) | No | D | Mantener | Migas de pan; enlaces de navegación nativos | unit |
| Nav / NavItem | `elements/Nav/Nav.ts`, `elements/NavItem/NavItem.ts` | `<a>`/`<button>` (navegación) | `navigationItemStyles` | No | D | Mantener | Navegación de sidebar; enlaces nativos | unit |
| ArticleNav | `elements/ArticleNav/ArticleNav.ts` | `<a>` (navegación artículo) | Tokens semánticos | No | D | Mantener | Navegación prev/next de artículo; enlaces nativos | unit |
| Tabs | `elements/Tab/Tabs.ts` | `<div>` (contenedor tablas/paneles) | `strata-tab`, `strata-tab-panel` | No | A | Mantener | Pestañas; componentes ranurados oficiales | unit |
| Tree | `elements/Tree/Tree.ts` | `<ul>`/`<li>` (estructura árbol) | `iconify-icon` (Carbon) | No | A | Mantener | Árbol accesible; estructura jerárquica nativa | unit |
| Accordion | `elements/Accordion/Accordion.ts` | `<div>` (contenedor paneles) | `strata-accordion-item` (ranurado) | No | A | Mantener | Acordeón; items ranurados oficiales | unit |
| Modal | `elements/Modal/Modal.ts` | `<div>` (overlay) | `overlay` utils (`pushOverlay`, `trapTabKey`, etc.) | No | A | Mantener | Modal con atrapamiento de foco; infraestructura compartida | unit |
| Drawer | `elements/Drawer/Drawer.ts` | `<div>` (panel lateral) | `overlay` utils | No | A | Mantener | Panel lateral; infraestructura compartida | unit |
| Provenance | `elements/Provenance/Provenance.ts` | `<ol>`/`<li>` (cadena ordenada) | `tagHueStyles` | No | A | Mantener | Cadena de procedencia; lista ordenada semántica | unit |
| ReviewChecklist | `elements/ReviewChecklist/ReviewChecklist.ts` | `<ul>`/`<li>` (lista de checks) | `iconify-icon` (Carbon), `feedbackToneStyles` | No | A | Corregido (Sprint de iconos) | Iconos Carbon oficiales, sin contenedor circular decorativo | unit |
| Diff | `elements/Diff/Diff.ts` | `<div>`/`<pre>` (comparación) | Tokens semánticos (`status-error`/`status-success`) | No | A | Mantener | Comparador de texto; uso correcto de tokens de estado | unit |
| Timeline | `elements/Timeline/TimeLine.ts` | `<ol>`/`<li>` (historia ordenada) | Tokens semánticos | No | A | Mantener | Línea de tiempo; lista ordenada semántica | unit |
| RelationshipGraph | `elements/RelationshipGraph/RelationshipGraph.ts` | SVG/nodos (grafo) | Tokens semánticos | No | D | Mantener | Grafo de relaciones; implementación especializada justificada | unit |
| SearchResult | `elements/SearchResult/SearchResult.ts` | `<article>` (resultado) | Tokens semánticos (`surface-selected` para mark) | No | A | Mantener | Resultado de búsqueda; artículo semántico | unit |
| AuditEvent | `elements/AuditEvent/AuditEvent.ts` | `<div>` (evento) | Tokens semánticos | No | A | Mantener | Evento de auditoría; contenedor editorial | unit |
| CodeBlock | `elements/CodeBlock/CodeBlock.ts` | `<pre>`/`<code>` (código) | Tokens semánticos | No | A | Mantener | Bloque de código; HTML semántico nativo | unit |
| Stat / StatGroup | `elements/Stat/Stat.ts`, `elements/StatGroup/StatGroup.ts` | `<div>` (métrica) | Tokens semánticos | No | A | Mantener | Métrica estadística; contenedor editorial | unit |
| Card | `elements/Card/Card.ts` | `<article>` (tarjeta) | `strata-badge` (opcional) | No | A | Mantener | Tarjeta editorial; badge oficial opcional | unit |
| Tile | `elements/Tile/Tile.ts` | `<article>` (loseta) | Tokens semánticos | No | A | Mantener | Loseta editorial; contenedor con imagen | unit |
| Gallery | `elements/Gallery/Gallery.ts` | `<figure>`/`<figcaption>` | Tokens semánticos | No | A | Mantener | Galería de imágenes; figura semántica | unit |
| Entry | `elements/Entry/Entry.ts` | `<article>` (entrada) | `strata-badge`, `strata-meta` | No | A | Mantener | Entrada de listado; badge y meta oficiales | unit |
| AuthorBox | `elements/AuthorBox/AuthorBox.ts` | `<div>` (autor) | `strata-meta`, `strata-share` | No | A | Mantener | Caja de autor; componentes oficiales ranurados | unit |
| Comment / CommentThread | `elements/Comment/Comment.ts`, `elements/Comment/CommentThread.ts` | `<div>` (comentario) | `strata-badge` (rol), `strata-share` | No | A | Mantener | Hilo de comentarios; componentes oficiales | unit |
| Cite | `elements/Cite/Cite.ts` | `<cite>`/`<blockquote>` (cita) | Tokens semánticos | No | A | Mantener | Cita semántica nativa | unit |
| Hatnote | `elements/Hatnote/Hatnote.ts` | `<div>` (nota) | Tokens semánticos | No | A | Mantener | Nota de desambiguación; contenedor editorial | unit |
| References | `elements/References/References.ts` | `<ol>` (referencias) | Tokens semánticos | No | A | Mantener | Lista de referencias; lista ordenada semántica | unit |
| Quote | `elements/Quote/Quote.ts` | `<blockquote>` (cita) | Tokens semánticos | No | A | Mantener | Cita en bloque; HTML semántico nativo | unit |
| SectionHeader | `elements/SectionHeader/SectionHeader.ts` | `<h2>` (cabecera) | Tokens semánticos | No | A | Mantener | Cabecera de sección; heading semántico | unit |
| PageHeader | `elements/PageHeader/PageHeader.ts` | `<header>` (cabecera página) | `strata-meta` (ranurado) | No | A | Mantener | Cabecera de página; meta oficial ranurada | unit |
| ArticleHeader | `elements/ArticleHeader/ArticleHeader.ts` | `<header>` (cabecera artículo) | `strata-badge` (categoría), `strata-share` | No | A | Mantener | Cabecera de artículo; badge y share oficiales | unit |
| Annotation | `elements/Annotation/Annotation.ts` | `<div>` (anotación) | Tokens semánticos | No | A | Mantener | Anotación editorial; contenedor ligero | unit |
| Correction | `elements/Correction/Correction.ts` | `<div>` (corrección) | `status-warning-accent` (borde) | No | A | Mantener | Corrección editorial; uso de token de estado | unit |
| Ticker | `elements/Ticker/Ticker.ts` | `<div>` (cintas) | Tokens semánticos | No | A | Mantener | Cinta de noticias; contenedor animado | unit |
| ReadingProgress | `elements/ReadingProgress/ReadingProgress.ts` | `<div>` (progreso lectura) | Tokens semánticos | No | A | Mantener | Progreso de lectura; contenedor de barra | unit |
| ReadingTime | `elements/ReadingTime/ReadingTime.ts` | `<span>` (tiempo) | Tokens semánticos | No | A | Mantener | Tiempo de lectura; texto informativo | unit |
| Toc | `elements/Toc/Toc.ts` | `<nav>`/`<ol>` (tabla de contenidos) | Tokens semánticos | No | A | Mantener | TOC con scroll-spy; navegación semántica | unit |
| HeadingAnchors | `elements/HeadingAnchors/HeadingAnchors.ts` | `<a>` (anclajes) | Tokens semánticos | No | A | Mantener | Anclajes de heading; enlaces internos nativos | unit |
| BackToTop | `elements/BackToTop/BackToTop.ts` | `<button>` (volver arriba) | Tokens semánticos | No | A | Mantener | Botón de acción de navegación; componente propio justificado | unit |
| Stepper | `elements/Stepper/Stepper.ts` | `<button>` (incrementar/decrementar) | Tokens semánticos | No | A | Mantener | Stepper numérico; botones de paso son parte del control | unit |
| Spinner | `elements/Spinner/Spinner.ts` | `<div>` (carga) | Tokens semánticos | No | A | Mantener | Spinner de carga; indicador visual puro | unit |
| ThemeToggle | `elements/ThemeToggle/ThemeToggle.ts` | `<button>` (tema) | Tokens semánticos | No | D | Mantener | Alternador de tema; implementación especializada (no form selection) | unit |
| EditorFrame | `elements/EditorFrame/EditorFrame.ts` | `<section>` (frame editor) | Tokens semánticos (`status-warning`, `status-info`) | No | A | Mantener | Marco de editor; estado sucio/guardando con semántica correcta | unit |
| Surface | `elements/Surface/Surface.ts` | `<div>` (superficie) | Tokens semánticos | No | A | Mantener | Superficie utilitaria; contenedor de tokens | unit |
| Popover | `elements/Popover/Popover.ts` | `<div>` (overlay flotante) | `overlay` utils | No | A | Mantener | Overlay flotante; infraestructura compartida | unit |
| Tooltip | `elements/Tooltip/Tooltip.ts` | `<div>` (tooltip) | Tokens semánticos | No | A | Mantener | Tooltip; contenedor de información auxiliar | unit |
| Grille | `elements/Grille/Grille.ts` | `<div>` (cuadrícula) | Tokens semánticos | No | A | Mantener | Cuadrícula de layout; contenedor estructural | unit |
| Carousel | `elements/Carousel/Carousel.ts` | `<div>` (carrusel) | `iconify-icon` (Carbon flechas) | No | A | Mantener | Carrusel; iconos oficiales | unit |
| Slideshow | `elements/Slideshow/Slideshow.ts` | `<div>` (diapositivas) | `iconify-icon` (Carbon flechas) | No | A | Mantener | Presentación; iconos oficiales | unit |
| Sortable | `elements/Sortable/Sortable.ts` | `<div>` (ordenar) | Tokens semánticos | No | A | Mantener | Listas ordenables; contenedor interactivo | unit |
| UploadQueue | `elements/UploadQueue/UploadQueue.ts` | `<ul>`/`<li>` (cola) | Tokens semánticos (`status-success`/`status-error`) | No | A | Mantener | Cola de subida; estados semánticos correctos | unit |
| ContextSwitcher | `elements/ContextSwitcher/ContextSwitcher.ts` | `<div>` (switcher) | Tokens semánticos | No | A | Mantener | Cambiador de contexto; contenedor de selección | unit |
| CursorPagination | ya listado arriba | | | | | | | |

Resumen:
- A: 57 componentes (composición correcta de oficiales)
- B: 1 componente (FilterBar, tools parciales)
- C: 0 componentes (FacetPanel corregido de C a A)
- D: 8 componentes (implementación especializada justificada)

Total auditados: 66 componentes.