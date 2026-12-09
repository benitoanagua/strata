/**
 * STRATA i18n — internal UI strings (labels, aria text, validation messages).
 *
 * Resolution order for every string:
 *   1. Explicit host attribute/property (always wins — see each component).
 *   2. Registered dictionary for the element's `lang` (see `strataLangFor`).
 *   3. The built-in `en` dictionary.
 *   4. The message key itself (so a missing translation is visible, not blank).
 *
 * No async loading, no fetch: dictionaries are plain objects bundled with the
 * package. Hosts extend them with `registerStrataI18n(lang, partial)`.
 */

export type StrataI18nDictionary = Record<string, string>;

const en: StrataI18nDictionary = {
  // Shared actions/status
  "common.action": "Action",
  "common.cancel": "Cancel",
  "common.close": "Close",
  "common.confirm": "Confirm",
  "common.decrease": "Decrease",
  "common.details": "Details",
  "common.increase": "Increase",
  "common.loading": "Loading",
  "common.metadata": "Metadata",
  "common.next": "Next",
  "common.pause": "Pause",
  "common.play": "Play",
  "common.previous": "Previous",
  "common.remove": "Remove",
  "common.resume": "Resume",
  "common.share": "Share",
  "common.toggle": "Toggle",
  "common.linkCopied": "Link copied",
  "common.copyFailed": "Could not copy link",
  "common.shareByEmail": "Share by email",
  "common.shareOn": "Share on {network}",
  // Landmarks / regions
  "nav.breadcrumb": "Breadcrumb",
  "nav.primary": "Primary navigation",
  "nav.open": "Open navigation",
  "nav.article": "Article navigation",
  "nav.pagination": "Pagination",
  "layout.skipToContent": "Skip to content",
  "layout.contents": "Contents",
  "layout.related": "Related",
  "layout.backToTop": "Back to top",
  // Overlay dismissals
  "overlay.dismissAlert": "Dismiss alert",
  "overlay.dismissMessage": "Dismiss message",
  "overlay.closeDrawer": "Close drawer",
  "overlay.closeGallery": "Close gallery",
  "overlay.closeModal": "Close modal",
  "overlay.closePopover": "Close popover",
  "guard.unsavedChanges": "You have unsaved changes.",
  // Form fields
  "field.search": "Search",
  "field.clearSearch": "Clear search",
  "field.date": "Date",
  "field.number": "Number",
  "field.slider": "Slider",
  "field.chooseFile": "Choose file",
  "field.selectedFiles": "Selected files",
  "field.chooseDate": "Choose a date",
  // Calendar / date picker
  "date.calendar": "Calendar",
  "date.previousMonth": "Previous month",
  "date.nextMonth": "Next month",
  "date.previousYear": "Previous year",
  "date.nextYear": "Next year",
  "date.today": "Today",
  // Controls / widgets
  "control.select": "Select",
  "control.list": "List",
  "control.tree": "Tree",
  "control.gallery": "Gallery",
  "control.progress": "Progress",
  "control.readingProgress": "Reading progress",
  "control.filter": "Filter",
  "control.all": "All",
  "control.allOption": "All {label}",
  "control.additionalFilters": "Additional filters",
  "control.viewAndOrder": "View and order",
  "control.listView": "List view",
  "control.gridView": "Grid view",
  "control.sortAscending": "Sort ascending",
  "control.sortDescending": "Sort descending",
  "control.popover": "Popover",
  "control.openPopover": "Open popover",
  "control.drawer": "Drawer",
  "control.modal": "Modal",
  "control.menuSidebar": "Sidebar navigation",
  "control.reorderItems": "Reorder items",
  "control.viewerSettings": "Viewer settings",
  "control.settingTheme": "Theme",
  "control.settingSurface": "Surface",
  "control.settingViewport": "Viewport",
  "control.settingMotion": "Motion",
  "control.optionSystem": "system",
  "control.optionLight": "light",
  "control.optionDark": "dark",
  "control.optionAuto": "auto",
  "control.optionGrid": "grid",
  "control.optionDesktop": "desktop",
  "control.optionTablet": "tablet",
  "control.optionMobile": "mobile",
  "control.optionReduced": "reduced",
  "control.linkToSection": "Link to this section",
  "control.articleDetails": "Article details",
  "control.articleMetadata": "Article metadata",
  "control.entryTags": "Tags",
  "control.toc": "Contents",
  "control.toggleSubsections": "Toggle subsections",
  "control.emptyTree": "No items",
  // Theme toggle
  "theme.toDark": "Switch to dark mode",
  "theme.toLight": "Switch to light mode",
  // Carousel / slideshow / ticker / gallery
  "media.featuredContent": "Featured content",
  "media.featuredStories": "Featured stories",
  "media.chooseGroup": "Choose content group",
  "media.goToGroup": "Go to group {index}",
  "media.carouselItems": "Carousel items",
  "media.previousItems": "Previous items",
  "media.nextItems": "Next items",
  "media.latest": "Latest",
  "media.chooseSlide": "Choose slide",
  "media.goToSlide": "Go to slide {index}",
  "media.previousSlide": "Previous slide",
  "media.nextSlide": "Next slide",
  "media.resumeSlideshow": "Resume slideshow",
  "media.pauseSlideshow": "Pause slideshow",
  "media.galleryVideo": "Gallery video",
  "media.previousMedia": "Previous media",
  "media.nextMedia": "Next media",
  "media.galleryNavigation": "Gallery navigation",
  // Editorial components
  "editorial.references": "References",
  "editorial.backToCitation": "Back to citation {letter}",
  "editorial.backToText": "Back to text",
  "editorial.comments": "Comments",
  "editorial.comment": "Comment",
  "editorial.commentBy": "Comment by {author}",
  "editorial.reply": "Reply",
  "editorial.ranking": "Ranking",
  "editorial.authorBoxEyebrow": "Author",
  "editorial.authorBoxMeta": "Profile",
  // Validation messages (formAssociated)
  "validation.valueMissing": "Please fill out this field.",
  "validation.typeMismatchEmail": "Please enter an email address.",
  "validation.typeMismatchUrl": "Please enter a URL.",
  "validation.typeMismatch": "Please enter a valid value.",
  "validation.tooShort":
    "Please lengthen this text to {minlength} characters or more.",
  "validation.tooLong":
    "Please shorten this text to no more than {maxlength} characters.",
  "validation.patternMismatch": "Please match the requested format.",
  "validation.numberInvalid": "Please enter a number.",
  "validation.rangeUnderflow": "Value must be greater than or equal to {min}.",
  "validation.rangeOverflow": "Value must be less than or equal to {max}.",
  "validation.dateUnderflow": "Value must be {min} or later.",
  "validation.dateOverflow": "Value must be {max} or earlier.",
  "validation.selectItem": "Please select an item in the list.",
  "validation.selectOption": "Please select an option.",
  "validation.selectOneOption": "Please select one of these options.",
  "validation.checkBox": "Please check this box if you want to proceed.",
  "validation.switchOn": "Please turn on this switch to proceed.",
  "validation.selectFile": "Please select a file.",
  "validation.invalidValue": "Invalid value.",
};

const es: StrataI18nDictionary = {
  "common.action": "Acción",
  "common.cancel": "Cancelar",
  "common.close": "Cerrar",
  "common.confirm": "Confirmar",
  "common.decrease": "Disminuir",
  "common.details": "Detalles",
  "common.increase": "Aumentar",
  "common.loading": "Cargando",
  "common.metadata": "Metadatos",
  "common.next": "Siguiente",
  "common.pause": "Pausar",
  "common.play": "Reproducir",
  "common.previous": "Anterior",
  "common.remove": "Quitar",
  "common.resume": "Reanudar",
  "common.share": "Compartir",
  "common.toggle": "Alternar",
  "common.linkCopied": "Enlace copiado",
  "common.copyFailed": "No se pudo copiar el enlace",
  "common.shareByEmail": "Compartir por correo",
  "common.shareOn": "Compartir en {network}",
  "nav.breadcrumb": "Ruta de navegación",
  "nav.primary": "Navegación principal",
  "nav.open": "Abrir navegación",
  "nav.article": "Navegación del artículo",
  "nav.pagination": "Paginación",
  "layout.skipToContent": "Saltar al contenido",
  "layout.contents": "Contenido",
  "layout.related": "Relacionados",
  "layout.backToTop": "Volver arriba",
  "overlay.dismissAlert": "Descartar alerta",
  "overlay.dismissMessage": "Descartar mensaje",
  "overlay.closeDrawer": "Cerrar panel",
  "overlay.closeGallery": "Cerrar galería",
  "overlay.closeModal": "Cerrar diálogo",
  "overlay.closePopover": "Cerrar ventana emergente",
  "guard.unsavedChanges": "Tienes cambios sin guardar.",
  "field.search": "Buscar",
  "field.clearSearch": "Borrar búsqueda",
  "field.date": "Fecha",
  "field.number": "Número",
  "field.slider": "Deslizador",
  "field.chooseFile": "Elegir archivo",
  "field.selectedFiles": "Archivos seleccionados",
  "field.chooseDate": "Elegir una fecha",
  "date.calendar": "Calendario",
  "date.previousMonth": "Mes anterior",
  "date.nextMonth": "Mes siguiente",
  "date.previousYear": "Año anterior",
  "date.nextYear": "Año siguiente",
  "date.today": "Hoy",
  "control.select": "Seleccionar",
  "control.list": "Lista",
  "control.tree": "Árbol",
  "control.gallery": "Galería",
  "control.progress": "Progreso",
  "control.readingProgress": "Progreso de lectura",
  "control.filter": "Filtro",
  "control.all": "Todos",
  "control.allOption": "Todos: {label}",
  "control.additionalFilters": "Filtros adicionales",
  "control.viewAndOrder": "Vista y orden",
  "control.listView": "Vista de lista",
  "control.gridView": "Vista de cuadrícula",
  "control.sortAscending": "Orden ascendente",
  "control.sortDescending": "Orden descendente",
  "control.popover": "Ventana emergente",
  "control.openPopover": "Abrir ventana emergente",
  "control.drawer": "Panel",
  "control.modal": "Diálogo",
  "control.menuSidebar": "Navegación lateral",
  "control.reorderItems": "Reordenar elementos",
  "control.viewerSettings": "Ajustes de vista",
  "control.settingTheme": "Tema",
  "control.settingSurface": "Superficie",
  "control.settingViewport": "Viewport",
  "control.settingMotion": "Movimiento",
  "control.optionSystem": "sistema",
  "control.optionLight": "claro",
  "control.optionDark": "oscuro",
  "control.optionAuto": "automático",
  "control.optionGrid": "cuadrícula",
  "control.optionDesktop": "escritorio",
  "control.optionTablet": "tableta",
  "control.optionMobile": "móvil",
  "control.optionReduced": "reducido",
  "control.linkToSection": "Enlazar a esta sección",
  "control.articleDetails": "Datos del artículo",
  "control.articleMetadata": "Metadatos del artículo",
  "control.entryTags": "Etiquetas",
  "control.toc": "Contenido",
  "control.toggleSubsections": "Mostrar u ocultar subsecciones",
  "control.emptyTree": "Sin elementos",
  "theme.toDark": "Cambiar a modo oscuro",
  "theme.toLight": "Cambiar a modo claro",
  "media.featuredContent": "Contenido destacado",
  "media.featuredStories": "Historias destacadas",
  "media.chooseGroup": "Elegir grupo de contenido",
  "media.goToGroup": "Ir al grupo {index}",
  "media.carouselItems": "Elementos del carrusel",
  "media.previousItems": "Elementos anteriores",
  "media.nextItems": "Elementos siguientes",
  "media.latest": "Últimas",
  "media.chooseSlide": "Elegir diapositiva",
  "media.goToSlide": "Ir a la diapositiva {index}",
  "media.previousSlide": "Diapositiva anterior",
  "media.nextSlide": "Diapositiva siguiente",
  "media.resumeSlideshow": "Reanudar presentación",
  "media.pauseSlideshow": "Pausar presentación",
  "media.galleryVideo": "Vídeo de la galería",
  "media.previousMedia": "Elemento anterior",
  "media.nextMedia": "Elemento siguiente",
  "media.galleryNavigation": "Navegación de la galería",
  "editorial.references": "Referencias",
  "editorial.backToCitation": "Volver a la cita {letter}",
  "editorial.backToText": "Volver al texto",
  "editorial.comments": "Comentarios",
  "editorial.comment": "Comentario",
  "editorial.commentBy": "Comentario de {author}",
  "editorial.reply": "Responder",
  "editorial.ranking": "Clasificación",
  "editorial.authorBoxEyebrow": "Autor",
  "editorial.authorBoxMeta": "Perfil",
  "validation.valueMissing": "Completa este campo.",
  "validation.typeMismatchEmail":
    "Introduce una dirección de correo electrónico.",
  "validation.typeMismatchUrl": "Introduce una URL.",
  "validation.typeMismatch": "Introduce un valor válido.",
  "validation.tooShort": "Amplía este texto a {minlength} caracteres o más.",
  "validation.tooLong": "Reduce este texto a {maxlength} caracteres o menos.",
  "validation.patternMismatch": "Respeta el formato solicitado.",
  "validation.numberInvalid": "Introduce un número.",
  "validation.rangeUnderflow": "El valor debe ser mayor o igual que {min}.",
  "validation.rangeOverflow": "El valor debe ser menor o igual que {max}.",
  "validation.dateUnderflow": "El valor debe ser {min} o posterior.",
  "validation.dateOverflow": "El valor debe ser {max} o anterior.",
  "validation.selectItem": "Selecciona una opción de la lista.",
  "validation.selectOption": "Selecciona una opción.",
  "validation.selectOneOption": "Selecciona una de estas opciones.",
  "validation.checkBox": "Marca esta casilla para continuar.",
  "validation.switchOn": "Activa este interruptor para continuar.",
  "validation.selectFile": "Selecciona un archivo.",
  "validation.invalidValue": "Valor no válido.",
};

const dictionaries: Record<string, StrataI18nDictionary> = { en, es };

/**
 * Register or extend a dictionary for a language. Partial dictionaries are
 * merged over the built-in/base entries; unknown languages fall back to `en`.
 */
export function registerStrataI18n(
  lang: string,
  dictionary: StrataI18nDictionary,
): void {
  const normalized = normalizeLang(lang);
  dictionaries[normalized] = {
    ...(dictionaries[normalized] ?? {}),
    ...dictionary,
  };
}

function normalizeLang(lang: string | null | undefined): string {
  const raw = (lang ?? "").trim().toLowerCase();
  if (!raw) return "";
  return raw.split(/[-_]/)[0] ?? raw;
}

/**
 * Resolve the effective STRATA language for an element: the nearest `lang`
 * attribute (element or ancestor), then `document.documentElement.lang`,
 * then `"en"`. Region subtags are reduced to their primary subtag.
 */
export function strataLangFor(el?: Element | null): string {
  if (typeof document === "undefined") return "en";
  const explicit = el?.closest?.("[lang]")?.getAttribute("lang");
  const docLang = document.documentElement?.getAttribute("lang");
  return normalizeLang(explicit || docLang) || "en";
}

/**
 * Translate a message key for the given language, interpolating `{name}`
 * placeholders from `vars`. Falls back to `en`, then to the key itself.
 */
export function strataT(
  key: string,
  lang?: string | null,
  vars?: Record<string, string | number>,
): string {
  const normalized = normalizeLang(lang) || "en";
  const dict = dictionaries[normalized] ?? dictionaries.en;
  let message = dict[key] ?? dictionaries.en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      message = message.replaceAll(`{${name}}`, String(value));
    }
  }
  return message;
}
