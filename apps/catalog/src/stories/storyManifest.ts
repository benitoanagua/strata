import type { CatalogEntry, ControlValue } from "../lib/componentRegistry";
import { AVATAR_PHOTO, AVATAR_PHOTO_MISSING } from "../lib/componentRegistry";

export type StoryGroup =
  | "Base"
  | "Appearance"
  | "States"
  | "Composition"
  | "Responsive"
  | "Navigation"
  | "Transitions"
  | "Behavior"
  | "Formats"
  | "Interaction"
  | "Integration"
  | "Real-world examples";

export interface CatalogStory {
  id: string;
  title: string;
  group: StoryGroup;
  args: Record<string, ControlValue>;
  slotHtml?: string;
  slotContent?: string;
  /** Raw HTML mounted directly into the preview stage (composition stories). */
  previewHtml?: string;
  /** Render the quick-view card at full gallery width. */
  wide?: boolean;
  /** Claim two of the four quarter tracks (half width) in the gallery. */
  span?: 1 | 2;
  /**
   * Mount the preview inside a shadow root so the demo is its own document
   * scope. Required for components whose state is root-global (cite
   * numbering) — otherwise every card on the page shares one bibliography.
   */
  shadowScope?: boolean;
}

/**
 * Controls whose variants cannot be represented as static quick-view cards:
 * modal surface options render through the floating preview launcher, and
 * alert's mode/placement only manifest in the interactive snackbar demo —
 * a fixed-position snackbar inside a thumbnail card renders as an empty box.
 */
export const QUICK_VIEW_EXCLUDED_CONTROLS: Record<string, readonly string[]> = {
  modal: ["size", "position", "variant", "animation"],
  alert: ["mode", "placement"],
  // Navigation variants are authored as curated stories with a shared,
  // comparable fixture instead of a per-option matrix.
  carousel: ["navigation"],
  slideshow: ["navigation"],
  gallery: ["navigation"],
  // Popover quick-view cards mount the real closed trigger; an "Open · On"
  // thumbnail would float an open panel over the gallery.
  popover: ["open"],
  // ViewerSettings is a low-frequency utility: keep one canonical quick view.
  // Never generate an "Open · On" card that floats over the gallery.
  "viewer-settings": ["theme", "surface", "viewport", "motion", "open"],
  // Avatar's behavior is explained through curated resolution stories; the
  // raw variant/size option matrix would duplicate them.
  avatar: ["variant", "size"],
  // Card's appearance/size/orientation/ratio matrix is authored as curated
  // stories with real media fixtures; the generated option cards would
  // duplicate them with the shared default slot.
  card: ["variant", "size", "orientation", "mediaRatio"],
  // Accordion: show the four authored states (default/multiple/bordered/separated)
  // as explicit stories so each variant/state is visibly distinct.
  accordion: ["multiple", "variant"],
  // Annotation lifecycle states are authored as full stories (label, author,
  // date, anchor) — a bare per-option matrix would drop that context.
  annotation: ["status"],
  // Cite formats and preview only make sense beside a References list; the
  // curated article stories carry that context (author-date degrades to the
  // numeric marker without resolvable entry metadata).
  cite: ["format", "preview"],
};

/**
 * Stories that need more than a quarter track to stay legible (two-column
 * layouts, long wrapping values). Keyed by entry id, then story id.
 */
const QUICK_VIEW_SPANS: Record<string, Record<string, 1 | 2>> = {
  "description-list": {
    "orientation-vertical": 2,
    "divider-on": 2,
  },
  // Text-heavy correction records need more than a quarter track to stay
  // legible; compact stays narrow on purpose (it demos the stacked layout).
  correction: {
    detailed: 2,
    "long-content": 2,
    "multiple-records": 2,
  },
  // Article + TOC compositions need half the gallery to stay legible.
  toc: {
    "article-index": 2,
    "article-progress": 2,
    "article-collapsible": 2,
    "article-compact": 2,
    "article-rail": 2,
  },
};

const story = (
  id: string,
  title: string,
  group: StoryGroup,
  args: Record<string, ControlValue>,
): CatalogStory => ({ id, title, group, args });

/**
 * Navigation variants share one identical six-item fixture (two items fit
 * per view at this width) so the difference between the configurations is
 * the navigation itself, never the content.
 */
const navigationArticles = () =>
  `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 1</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Mapas departamentales del archivo histórico.</p></article>` +
  `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 2</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Serie histórica de hojas relevadas entre 1962 y 1978.</p></article>` +
  `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 3</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Especificaciones técnicas para series cartográficas digitales.</p></article>` +
  `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 4</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Cartografía participativa en comunidades altoandinas.</p></article>` +
  `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 5</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Tesis doctoral: metodología y límites de la escala local.</p></article>` +
  `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 6</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Resolución INAC-041 y normativa de publicación de series.</p></article>`;

const navigationStory = (
  id: string,
  title: string,
  navigation: "none" | "dots" | "arrows-dots",
): CatalogStory => ({
  id,
  title,
  group: "Navigation" as StoryGroup,
  args: { navigation, gap: "small" },
  wide: true,
  previewHtml:
    `<strata-carousel navigation="${navigation}" gap="medium">` +
    navigationArticles() +
    `</strata-carousel>`,
});

/**
 * Editorial slideshow fixture: three slides sharing one realistic editorial
 * composition (background image + eyebrow + headline + description) so the
 * difference between the navigation variants is the controls themselves,
 * never the content. Different image proportions exercise cover/contain
 * fitting. The background image is supplied inline per slide; the component
 * renders it full-cover with a semantic surface fallback when absent.
 */
/** Editorial slideshow fixture: three slides sharing one realistic editorial
 * composition (category, title, description, complementary text) over a
 * full-bleed background image. Content is provided through the typed content
 * API (`eyebrow`, `heading`, `description`, `text`, `image` attributes) and
 * rendered internally by the slideshow. The first slide carries primary and
 * secondary actions through the `actions` slot. */
const slideshowSlides = () =>
  '<article eyebrow="01 / Paisaje" heading="Una vista más amplia" description="Una historia ocupa el escenario completo." text="Fotografía editorial con navegación clara y texto legible sobre la imagen." image="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1400" actions=\'[{"label":"Comprar ahora","variant":"filled"},{"label":"Ver detalles","variant":"outlined"}]\'></article>' +
  '<article eyebrow="02 / Panorámico" heading="Más allá del horizonte" description="Muevete entre composiciones visuales completas." text="Los controles se adaptan a los temas claro y oscuro sin ajuste manual." image="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1400"></article>' +
  '<article eyebrow="03 / Cuadrado" heading="Un marco más ajustado" description="Imágenes editoriales con navegación clara." text="Cada punto es visible y el estado activo es inequívoco." image="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900"></article>';

/** Slideshow fixture with no image — a solid semantic background fallback. */
const slideshowSolidSlides = () =>
  '<article eyebrow="01 / Sin imagen" heading="Sin imagen" description="La superficie semántica preserva la composición editorial." text="El contenido sigue siendo legible sobre fondos sólidos."></article>' +
  '<article eyebrow="02 / Sólido" heading="Misma estructura" description="Los controles se comportan igual con o sin imagen." text="El overlay se adapta a ambos temas, claro y oscuro."></article>';

/** Gallery fixture: six editorial photographs with captions, provided as
 *  figures so the gallery can render captions and aspect ratios natively. */
const galleryFigures = () =>
  '<figure><img alt="Montañas al amanecer" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Montañas al amanecer</figcaption></figure>' +
  '<figure><img alt="Costa rocosa" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Costa rocosa</figcaption></figure>' +
  '<figure><img alt="Bosque nebuloso" src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=640"><figcaption>Bosque nebuloso</figcaption></figure>' +
  '<figure><img alt="Desierto al atardecer" src="https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900"><figcaption>Desierto al atardecer</figcaption></figure>' +
  '<figure><img alt="Lago de montaña" src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=640"><figcaption>Lago de montaña</figcaption></figure>' +
  '<figure><img alt="Valle escondido" src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900"><figcaption>Valle escondido</figcaption></figure>';

const slideshowStory = (
  id: string,
  title: string,
  navigation: "none" | "dots" | "arrows-dots",
): CatalogStory => ({
  id,
  title,
  group: "Navigation" as StoryGroup,
  args: { navigation },
  wide: true,
  previewHtml:
    `<strata-slideshow navigation="${navigation}" transition="fade" aspect-ratio="16 / 9">` +
    slideshowSlides() +
    `</strata-slideshow>`,
});

/**
 * Curated stories document useful combinations that cannot be inferred from a
 * single property. The property stories below cover the complete public option
 * and boolean state space without producing a Cartesian product.
 */
const QUICK_VIEW_GRILLE = ["A", "B", "C", "D", "E", "F"]
  .map(
    (label, index) =>
      '<article style="box-sizing:border-box;min-height:56px;padding:8px;display:flex;flex-direction:column;justify-content:space-between"><small style="font:var(--strata-type-label-small) var(--strata-font-mono)">' +
      String(index + 1).padStart(2, "0") +
      '</small><strong style="font:var(--strata-type-title-medium) var(--strata-font-serif)">' +
      label +
      "</strong></article>",
  )
  .join("");

/**
 * SCR-W03-inspired article: TOC rail, long-form prose body and a provenance
 * panel — all synthetic demo content, mirroring how a wiki host composes the
 * three slots. Shared by the page-layout stories below.
 */
const PAGE_LAYOUT_ARTICLE =
  "<strata-page-layout sticky>" +
  '<strata-toc slot="aside-start" target="#pl-demo-body" levels="2-3" heading="Contenido" numbered></strata-toc>' +
  '<article id="pl-demo-body"><strata-prose>' +
  "<h2>Introducción</h2><p>Artículo sintético de demostración. El layout editorial responde al ancho de su contenedor mediante container queries, no al del viewport.</p>" +
  "<h2>Procedimiento</h2><p>Primer paso del procedimiento documentado.</p><p>Segundo paso con una tabla de verificación.</p>" +
  "<h3>Verificación</h3><p>Subsección de control intermedio.</p>" +
  "<h2>Validación</h2><p>Criterios de aceptación y evidencia esperada.</p>" +
  "<h2>Conclusión</h2><p>Cierre del artículo de ejemplo.</p>" +
  "</strata-prose></article>" +
  '<section slot="aside-end" class="strata-stack" aria-label="Procedencia">' +
  '<strata-section-header heading="Procedencia"></strata-section-header>' +
  '<div class="strata-badge-group">' +
  '<strata-badge label="Fuente sintética A" hue="blue"></strata-badge>' +
  '<strata-badge label="Fuente sintética B" hue="green"></strata-badge>' +
  '<strata-badge label="Relación: caso" hue="violet"></strata-badge>' +
  "</div>" +
  "</section>" +
  "</strata-page-layout>";

/** Wraps the article in a fixed-width frame to exercise container queries. */
const plContainer = (width: number, inner: string) =>
  `<div style="width:${width}px;max-width:100%;outline:1px dashed var(--strata-color-border-subtle);outline-offset:4px">${inner}</div>`;

/**
 * Article + TOC composition for scroll-spy stories. Each story gets its own
 * article id so `target` resolves to its own fixture, never a sibling card.
 */
const TOC_HEADINGS =
  "<h2>Introducción</h2><p>Artículo sintético de demostración con suficiente cuerpo para evaluar la jerarquía del índice.</p>" +
  "<h2>Procedimiento</h2><p>Primer paso del procedimiento documentado.</p><p>Segundo paso con una tabla de verificación.</p>" +
  "<h3>Verificación</h3><p>Subsección de control intermedio.</p>" +
  "<h3>Riesgos</h3><p>Riesgos identificados y mitigaciones previstas.</p>" +
  "<h2>Validación</h2><p>Criterios de aceptación y evidencia esperada.</p>" +
  "<h2>Conclusión</h2><p>Cierre del artículo de ejemplo.</p>";

const tocArticle = (id: string, toc: string, extra = "") =>
  `<div style="display:flex;gap:24px;align-items:flex-start">${toc}` +
  `<article id="${id}" style="flex:1;min-width:0"><strata-prose>${TOC_HEADINGS}</strata-prose></article>` +
  `${extra}</div>`;

/**
 * Cite + References composition. Entries carry structured bibliographic
 * metadata (author/year/title/venue render as `Author (Year). Title. Venue.`)
 * plus kind/description for author-date markers and the preview card; `label`
 * stays the plain citation used for tooltips and text fallback.
 *
 * All stories share the same three ids on purpose: cite numbering is
 * document-global, so reusing r1/r2/r3 keeps every card self-consistent
 * ([1], [2], [3]) instead of producing gaps or offsets across the gallery.
 */
const CITE_SOURCES = [
  {
    id: "r1",
    label:
      "García, M. (2024). Manual de cartografía andina. Instituto Andino, pp. 24–26.",
    author: "García, M.",
    year: "2024",
    title: "Manual de cartografía andina",
    venue: "Instituto Andino, pp. 24–26.",
    kind: "Libro",
    description:
      "Metodología de relevamiento y digitalización de cartografía territorial andina.",
  },
  {
    id: "r2",
    label:
      "Instituto Andino de Cartografía (2023). Normativa de publicación de series territoriales.",
    author: "Instituto Andino de Cartografía",
    year: "2023",
    title: "Normativa de publicación de series territoriales",
    venue: "Instituto Andino de Cartografía",
    kind: "Documento institucional",
    description:
      "Lineamientos oficiales para la publicación y actualización de series cartográficas.",
  },
  {
    id: "r3",
    label:
      "López, P. y Ríos, A. (2025). Deriva documental en wikis territoriales. Revista Andina, 14(2).",
    author: "López, P. y Ríos, A.",
    year: "2025",
    title: "Deriva documental en wikis territoriales",
    venue: "Revista Andina, 14(2)",
    kind: "Artículo",
    description:
      "Estudio sobre la obsolescencia de fuentes citadas en documentación colaborativa.",
  },
  {
    id: "r4",
    label:
      "Archivo General de la Nación (1962–1978). Serie histórica de mapas departamentales. Fondo cartográfico, cajas 14–22.",
    author: "Archivo General de la Nación",
    year: "1962–1978",
    title: "Serie histórica de mapas departamentales",
    venue: "Fondo cartográfico, cajas 14–22",
    kind: "Archivo",
    description:
      "Colección física de hojas departamentales relevadas entre 1962 y 1978, previa digitalización.",
  },
  {
    id: "r5",
    label:
      "Resolución INAC-041 (2021). Especificaciones técnicas para series territoriales digitales. Instituto Andino de Cartografía.",
    author: "Instituto Andino de Cartografía",
    year: "2021",
    title: "Especificaciones técnicas para series territoriales digitales",
    venue: "Resolución INAC-041",
    kind: "Norma técnica",
    description:
      "Estándar de formato, metadatos y control de calidad para la publicación de cartografía digital.",
  },
  {
    id: "r6",
    label:
      "Quispe, R. (2019). Tesis doctoral: cartografía participativa en comunidades altoandinas. Universidad Andina, cap. 7.",
    author: "Quispe, R.",
    year: "2019",
    title:
      "Cartografía participativa en comunidades altoandinas: metodología y límites de la escala local",
    venue: "Universidad Andina, cap. 7",
    kind: "Tesis",
    description:
      "Trabajo de campo con nueve comunidades; el capítulo 7 discute la trazabilidad de las fuentes orales.",
  },
];

const citeItems = (...ids: string[]) =>
  JSON.stringify(CITE_SOURCES.filter((s) => ids.includes(s.id)));

/** Prose + bibliography share one reading measure so the list stays connected. */
const citeArticle = (prose: string, ids: string[] = ["r1", "r2", "r3"]) =>
  `<div style="max-width:36rem;padding:6px 2px"><strata-prose>${prose}</strata-prose>` +
  `<strata-references heading="Referencias" items='${citeItems(...ids)}'></strata-references></div>`;

/** Bibliography at reading measure — the References component's own view. */
const refsList = (ids: string[], heading = "Referencias") =>
  `<div style="max-width:36rem;padding:6px 2px"><strata-references heading="${heading}" items='${citeItems(...ids)}'></strata-references></div>`;

/** Main preview: a legible bibliography with the full shared source set. */
const refsOverview = () =>
  `<div style="max-width:40rem;padding:6px 2px"><strata-references heading="Referencias" items='${citeItems("r1", "r2", "r3", "r4", "r5", "r6")}'></strata-references></div>`;

/** Prose fragment whose cites give the bibliography real back-links. */
const refsBacklinks = () =>
  `<div style="max-width:36rem;padding:6px 2px"><strata-prose>` +
  '<p>El método de relevamiento del manual<strata-cite ref="r1"></strata-cite> se complementa con la normativa de series<strata-cite ref="r2"></strata-cite>, y la serie histórica del archivo<strata-cite ref="r4"></strata-cite> aporta el soporte gráfico original. La misma fuente metodológica vuelve a citarse al contrastar escalas<strata-cite ref="r1" locator="p. 31"></strata-cite>.</p>' +
  '<p>La especificación técnica vigente<strata-cite ref="r5"></strata-cite> y el trabajo de campo reciente<strata-cite refs="r3|r6"></strata-cite> cierran el arco argumental.</p>' +
  "</strata-prose></div>" +
  refsList(["r1", "r2", "r3", "r4", "r5", "r6"]);

/** The one story that unites hatnote + cite + references in a real article. */
const integratedArticle = () =>
  `<div style="max-width:44rem;padding:6px 2px">` +
  `<strata-hatnote lead="Para otros usos de «cartografía andina», véase" items='${JSON.stringify(
    [
      {
        label: "Sistema de información territorial andino",
        href: "/wiki/sistema-informacion-territorial",
      },
      {
        label: "Serie histórica de mapas departamentales",
        href: "/wiki/serie-historica-mapas",
      },
      { label: "Río Paraguay", href: "/wiki/rio-paraguay" },
    ],
  )}'></strata-hatnote>` +
  `<strata-article-header heading="Cartografía andina: del archivo al wiki" category="Ensayo" author="Redacción STRATA" date="2026"></strata-article-header>` +
  `<strata-prose>` +
  '<p>La cartografía territorial andina pasó del archivo físico al documento vivo<strata-cite ref="r1"></strata-cite>. El cambio no es solo de soporte: la normativa de publicación de series<strata-cite ref="r2"></strata-cite> exige trazabilidad que los sistemas colaborativos apenas empiezan a ofrecer.</p>' +
  '<p>Los estudios recientes confirman la intuición<strata-cite refs="r1|r3"></strata-cite>: las fuentes citadas en enciclopedias comunitarias envejecen más rápido que el propio territorio<strata-cite ref="r1" locator="p. 31"></strata-cite>.</p>' +
  '<p>La serie histórica del archivo<strata-cite ref="r4"></strata-cite> y la especificación técnica vigente<strata-cite ref="r5"></strata-cite> muestran ambos extremos del arco: del papel a la norma digital.</p>' +
  "</strata-prose>" +
  `<strata-references heading="Referencias" items='${citeItems("r1", "r2", "r3", "r4", "r5")}'></strata-references></div>`;

/** Hatnote in editorial context: the note sits above the article title. */
const hatnoteContext = () =>
  `<div style="max-width:44rem;padding:6px 2px">` +
  `<strata-hatnote lead="Para otros usos de «cartografía andina», véase" items='${JSON.stringify(
    [
      {
        label: "Sistema de información territorial andino",
        href: "/wiki/sistema-informacion-territorial",
      },
      {
        label: "Serie histórica de mapas departamentales",
        href: "/wiki/serie-historica-mapas",
      },
      { label: "Río Paraguay", href: "/wiki/rio-paraguay" },
    ],
  )}'></strata-hatnote>` +
  `<strata-article-header heading="Cartografía andina: del archivo al wiki" category="Ensayo" author="Redacción STRATA" date="2026"></strata-article-header>` +
  `<strata-prose><p>La cartografía territorial andina pasó del archivo físico al documento vivo.</p></strata-prose></div>`;

/** Hatnote link sets stay inside the same andina wiki universe. */
const hatnoteItems = (pairs: [string, string][]) =>
  JSON.stringify(pairs.map(([label, href]) => ({ label, href })));

/**
 * Demo photography for `strata-card` media. Sources are license-clean,
 * keyword-matched images (Wikimedia Commons, Openverse/Rawpixel CC0,
 * StockSnap CC0) so each story shows a resource coherent with its topic;
 * the catalog never commits binary assets.
 */
const cardMedia = (src: string, alt: string) =>
  `<img slot="media" src="${src}" alt="${alt}" loading="lazy" decoding="async" />`;

// Curated media per story — kept beside the stories that use them.
const MEDIA = {
  /** Facturas y documentos contables (Rawpixel, CC0). */
  accounting:
    "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHgxMDYxNDMyLWltYWdlLWt3eXJjbnBnLmpwZw.jpg",
  /** Cordillera andina, panorámica (Rawpixel, CC0). */
  cordillera:
    "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHg4OTM2MzEtaW1hZ2Uta3d5bzUzdnkuanBn.jpg",
  /** Estanterías de archivo con cajas y expedientes (Rawpixel, CC0). */
  archiveShelves:
    "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA0L3Vwd2s2MjA3MDM2NS13aWtpbWVkaWEtaW1hZ2Uta293bzA4MjguanBn.jpg",
  /** Código fuente en pantalla (Rawpixel/Markus Spiske, CC0). */
  sourceCode:
    "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvLWEwMTAtbWFya3Vzcy0wNDc1LmpwZw.jpg",
  /** Factura y documento tributario (Wikimedia Commons, CC BY 2.0). */
  invoice: "https://upload.wikimedia.org/wikipedia/commons/e/eb/Invoice.jpg",
  /** Sala de servidores y centro de datos (Rawpixel, CC0). */
  server:
    "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHg2Mjg0NTctaW1hZ2Uta3d5cDFnYzEuanBn.jpg",
  /** Tranvía urbano (Flickr, CC BY). */
  tram: "https://live.staticflickr.com/134/331980177_3ae84c46a9_b.jpg",
  /** Lámpara de escritorio (StockSnap, CC0). */
  deskLamp: "https://cdn.stocksnap.io/img-thumbs/960w/8ZYCJ5MGJI.jpg",
  /** Sala de lectura con mesas (Wikimedia Commons, CC BY-SA 4.0,
      vía proxy de imágenes con caché). */
  readingRoom:
    "https://images.weserv.nl/?url=upload.wikimedia.org%2Fwikipedia%2Fcommons%2Fa%2Fa9%2FRound_reading_room_from_centre_round_table.jpg",
} as const;

const curated: Record<string, CatalogStory[]> = {
  accordion: [
    {
      id: "multiple-open",
      title: "Multiple open",
      group: "States" as StoryGroup,
      args: { multiple: true },
      slotHtml:
        '<strata-accordion-item open><span slot="header">Section one</span>Content for the first section.</strata-accordion-item>' +
        '<strata-accordion-item open><span slot="header">Section two</span>Content for the second section.</strata-accordion-item>' +
        '<strata-accordion-item><span slot="header">Section three</span>Content for the third section.</strata-accordion-item>',
    },
    story("bordered", "Bordered", "Appearance", { variant: "bordered" }),
    story("separated", "Separated", "Appearance", { variant: "separated" }),
  ],
  button: [
    story("icon-leading", "Leading icon", "Composition", {
      icon: "carbon:add",
    }),
    story("icon-trailing", "Trailing icon", "Composition", {
      icon: "carbon:arrow-right",
      trailingIcon: true,
    }),
    story("full-width", "Full width", "Responsive", { fullWidth: true }),
    story("loading-filled", "Loading action", "States", {
      variant: "filled",
      loading: true,
    }),
  ],
  "code-block": [
    story("with-filename", "With filename", "Base", {
      filename: "invoice.ts",
      language: "ts",
    }),
  ],
  badge: [
    {
      id: "semantic-status",
      title: "Semantic status",
      group: "Appearance" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
        '<strata-badge tone="error" label="Error"></strata-badge>' +
        '<strata-badge tone="warning" label="Warning"></strata-badge>' +
        '<strata-badge tone="success" label="Success"></strata-badge>' +
        '<strata-badge tone="info" label="Info"></strata-badge>' +
        '<strata-badge tone="neutral" label="Neutral"></strata-badge>' +
        "</div>",
    },
    {
      id: "category-taxonomy",
      title: "Category / taxonomy",
      group: "Appearance" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
        '<strata-badge hue="auto" label="Auto"></strata-badge>' +
        '<strata-badge hue="red" label="Red"></strata-badge>' +
        '<strata-badge hue="orange" label="Orange"></strata-badge>' +
        '<strata-badge hue="yellow" label="Yellow"></strata-badge>' +
        '<strata-badge hue="green" label="Green"></strata-badge>' +
        '<strata-badge hue="blue" label="Blue"></strata-badge>' +
        '<strata-badge hue="indigo" label="Indigo"></strata-badge>' +
        '<strata-badge hue="violet" label="Violet"></strata-badge>' +
        "</div>",
    },
    {
      id: "interaction-states",
      title: "Interaction states",
      group: "States" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
        '<strata-badge label="Default"></strata-badge>' +
        '<strata-badge interactive label="Toggle"></strata-badge>' +
        '<strata-badge interactive pressed label="Pressed"></strata-badge>' +
        '<strata-badge removable label="Removable"></strata-badge>' +
        '<strata-badge disabled label="Disabled"></strata-badge>' +
        '<strata-badge tone="success" interactive pressed label="Selected"></strata-badge>' +
        "</div>",
    },
  ],
  annotation: [
    {
      id: "status-pending",
      title: "Pending",
      group: "States" as StoryGroup,
      args: {
        label: "Nota editorial",
        author: "Equipo editorial",
        date: "2026-12-09",
        status: "pending",
        href: "#section-2",
      },
      slotContent: "Verificar la atribución de esta fuente antes de publicar.",
    },
    {
      id: "status-in-review",
      title: "In review",
      group: "States" as StoryGroup,
      args: {
        label: "Nota editorial",
        author: "Equipo editorial",
        date: "2026-12-10",
        status: "in-review",
        href: "#section-2",
      },
      slotContent: "Verificar la atribución de esta fuente antes de publicar.",
    },
    {
      id: "status-resolved",
      title: "Resolved",
      group: "States" as StoryGroup,
      args: {
        label: "Nota editorial",
        author: "Equipo editorial",
        date: "2026-12-11",
        status: "resolved",
        href: "#section-2",
      },
      slotContent: "Verificar la atribución de esta fuente antes de publicar.",
    },
    {
      id: "status-rejected",
      title: "Rejected",
      group: "States" as StoryGroup,
      args: {
        label: "Nota editorial",
        author: "Equipo editorial",
        date: "2026-12-12",
        status: "rejected",
        href: "#section-2",
      },
      slotContent: "Verificar la atribución de esta fuente antes de publicar.",
    },
    {
      id: "status-dismissed",
      title: "Dismissed",
      group: "States" as StoryGroup,
      args: {
        label: "Nota editorial",
        author: "Equipo editorial",
        date: "2026-12-13",
        status: "dismissed",
        href: "#section-2",
      },
      slotContent: "Verificar la atribución de esta fuente antes de publicar.",
    },
  ],
  correction: [
    {
      id: "detailed",
      title: "Detailed",
      group: "Composition" as StoryGroup,
      args: { date: "12 dic 2026", author: "Redacción" },
      slotHtml:
        "<p>La primera versión de este artículo situaba la erupción en 1991. La cronología oficial revisada la data en 1989; se ha actualizado el texto y la tabla de eventos.</p>" +
        "<p>Las citas procedentes de la fuente afectada conservan su fecha original y se enlazan al registro de la corrección.</p>",
    },
    story("with-author", "With author", "Composition", {
      author: "Equipo editorial",
      date: "",
    }),
    story("with-date", "With date", "Composition", {
      date: "14 dic 2026",
      author: "",
    }),
    {
      id: "previous-corrected",
      title: "Previous · corrected",
      group: "Composition" as StoryGroup,
      args: {},
      // Wide card + fixed frame: the two-column comparison only appears
      // when the container is genuinely wide — this story demonstrates it.
      wide: true,
      previewHtml:
        '<div style="width:min(720px,100%)">' +
        '<strata-correction date="12 dic 2026" author="Redacción" href="#articulo-fecha">' +
        "<p>Se rectificó la fecha de publicación que aparecía en la ficha del artículo.</p>" +
        '<span slot="previous">Fecha de publicación: 12 de marzo.</span>' +
        '<span slot="corrected">Fecha de publicación: 14 de marzo.</span>' +
        "</strata-correction></div>",
    },
    {
      id: "compact",
      title: "Compact",
      group: "Responsive" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="width:280px;max-width:100%">' +
        '<strata-correction date="12 dic 2026"><p>Se corrigió la fecha de publicación del artículo.</p></strata-correction>' +
        "</div>",
    },
    {
      id: "long-content",
      title: "Long content",
      group: "Responsive" as StoryGroup,
      args: { date: "12 dic 2026" },
      slotHtml:
        "<p>Se ha rectificado el apartado de contexto histórico, que atribuyó el descubrimiento a una expedición de 1968. La documentación revisada sitúa el hallazgo en la campaña de 1971, por lo que se han corregido la cronología, la tabla de expediciones y las dos citas asociadas.</p>" +
        "<p>La primera versión permanece accesible a través del historial de versiones del artículo; esta nota se mantiene visible hasta que el equipo editorial confirme que el cambio ha sido suficientemente difundido.</p>",
    },
    {
      id: "multiple-records",
      title: "Multiple records",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml:
        // width:100% — the stage is a centered flex row; without it the
        // wrapper shrink-wraps to the records' zero intrinsic width.
        '<div style="display:grid;gap:12px;width:100%">' +
        '<strata-correction date="3 nov 2026" author="Redacción"><p>Se corrigió el nombre del entrevistado en la sección de testimonios.</p></strata-correction>' +
        '<strata-correction date="18 dic 2026" author="Equipo editorial"><p>Se actualizó la cifra de población citada en el resumen.</p><span slot="previous">41.000 habitantes</span><span slot="corrected">43.500 habitantes</span></strata-correction>' +
        "</div>",
    },
  ],
  "search-field": [
    {
      id: "vs-text-field",
      title: "vs TextField",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="display:flex;gap:32px;align-items:flex-start"><div style="min-width:280px"><strata-text-field label="Text field" placeholder="Escriba aquí…"></strata-text-field></div><div style="min-width:280px"><strata-search-field label="Search field" placeholder="Buscar…" value="wiki"></strata-search-field></div></div>',
    },
  ],
  card: [
    // ── Base ──
    {
      id: "card-basic",
      title: "Básica",
      group: "Base" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Una tarjeta mínima con una sola región de cuerpo. Sin media, sin pie, sin acciones: solo superficie y contenido." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-with-title",
      title: "Con título",
      group: "Base" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">El archivo del tranvía número 7</h3>' +
        '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Crónica urbana · 12 Nov 2026</p>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Historia del último tranvía que cruzó la ciudad, sus paradas y los pasajeros que nunca llegaron a bajar." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-with-metadata",
      title: "Con metadatos",
      group: "Base" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<div slot="header" style="display:flex;align-items:center;justify-content:space-between;gap:var(--strata-space-2)">' +
        '<h3 style="margin:0;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Mercados de barrio: un censo visual</h3>' +
        '<strata-badge tone="neutral">Fotografía</strata-badge>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Registro fotográfico de los mercados de barrio, sus puestos y las personas que los habitan." +
        "</div>" +
        '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-1);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-mono)">' +
        "<span>Fotografía</span>" +
        '<span style="margin:0 var(--strata-space-1)">·</span>' +
        "<span>12 Nov 2026</span>" +
        '<span style="margin:0 var(--strata-space-1)">·</span>' +
        "<span>5 min read</span>" +
        "</div>" +
        "</strata-card>",
    },
    // ── Composition ──
    {
      id: "card-complete",
      title: "Composición completa",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="elevated" size="regular" orientation="vertical">' +
        cardMedia(
          MEDIA.accounting,
          "Facturas y documentos contables sobre un escritorio",
        ) +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Regularización de transacciones sin movimiento asociado</h3>' +
        '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Contabilidad · 14 Nov 2026</p>' +
        '<strata-badge tone="neutral">Finanzas</strata-badge>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Procedimiento para identificar, documentar y regularizar transacciones contables que no presentan movimiento asociado en el libro mayor." +
        "</div>" +
        '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-1);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-mono)">' +
        "<span>Autor: Ana Ríos</span>" +
        '<span style="margin:0 var(--strata-space-1)">·</span>' +
        "<span>5 min read</span>" +
        "</div>" +
        '<div slot="actions" style="display:flex;gap:var(--strata-space-2)">' +
        '<strata-button variant="outlined" size="small" label="Leer"></strata-button>' +
        '<strata-button variant="filled" size="small" label="Guardar"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-footer",
      title: "Con pie",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Mantenimiento del archivo de prensa</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Calendario anual de revisión, restauración y digitalización de las colecciones de prensa histórica." +
        "</div>" +
        '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-1);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-mono)">' +
        "<span>Actualizado: 2 dic 2026</span>" +
        '<span style="margin:0 var(--strata-space-1)">·</span>' +
        "<span>Versión 4</span>" +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-actions",
      title: "Con acciones",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Encuesta de satisfacción trimestral</h3>' +
        '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Investigación · cierra el 15 ene 2027</p>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Cuestionario breve sobre la experiencia de lectura del archivo digital. Participación anónima y resultados agregados." +
        "</div>" +
        '<div slot="actions" style="display:flex;gap:var(--strata-space-2)">' +
        '<strata-button variant="filled" size="small" label="Responder"></strata-button>' +
        '<strata-button variant="outlined" size="small" label="Recordarme"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    // ── Media & ratio ──
    {
      id: "card-media-ratio",
      title: "Relación de imagen 16:9",
      group: "Media" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" media-ratio="16/9">' +
        cardMedia(
          MEDIA.cordillera,
          "Cordillera andina al amanecer, panorámica del archivo",
        ) +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Marcos panorámicos del archivo andino</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Serie de fotografías panorámicas realizadas durante las expediciones cartográficas de 1968 a 1974." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-media-error",
      title: "Imagen con error de carga",
      group: "Media" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<img slot="media" src="/recursos-inexistentes/archivo-1968.jpg" alt="Fotografía histórica del archivo" />' +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Fotografía histórica no disponible</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Cuando el recurso de media existe pero no puede cargarse, la tarjeta muestra un fallback controlado en lugar de un hueco vacío." +
        "</div>" +
        "</strata-card>",
    },
    // ── Orientation ──
    {
      id: "card-media-top",
      title: "Vertical · media arriba",
      group: "Orientation" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" orientation="vertical">' +
        cardMedia(
          MEDIA.archiveShelves,
          "Estanterías de archivo con cajas y expedientes ordenados",
        ) +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Conciliación de movimientos de inventario</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Proceso de conciliación entre movimientos de inventario y cuentas por cobrar, con conciliación automática de saldos." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-media-bottom",
      title: "Media abajo",
      group: "Orientation" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" orientation="media-bottom">' +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Control de versiones en procedimientos PL/SQL</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Estrategia de control de versiones para procedimientos almacenados PL/SQL en entornos de producción y desarrollo." +
        "</div>" +
        cardMedia(
          MEDIA.sourceCode,
          "Código fuente de un procedimiento almacenado en pantalla",
        ) +
        "</strata-card>",
    },
    {
      id: "card-media-left",
      title: "Horizontal · media izquierda",
      group: "Orientation" as StoryGroup,
      args: {},
      wide: true,
      previewHtml:
        '<strata-card variant="outlined" size="regular" orientation="horizontal">' +
        cardMedia(
          MEDIA.invoice,
          "Factura y documento tributario sobre un escritorio",
        ) +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Trazabilidad de facturas y documentos electrónicos</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Sistema de trazabilidad para facturas y documentos tributarios electrónicos, con seguimiento de estado y envío automático." +
        "</div>" +
        '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-2);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">' +
        "<span>12 min de lectura</span>" +
        '<span aria-hidden="true">·</span><span>Facturación</span>' +
        "</div>" +
        '<div slot="actions" style="display:flex;gap:var(--strata-space-2)">' +
        '<strata-button variant="filled" size="small" label="Ver expediente"></strata-button>' +
        '<strata-button variant="outlined" size="small" label="Compartir"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-horizontal-reverse",
      title: "Horizontal invertida · media derecha",
      group: "Orientation" as StoryGroup,
      args: {},
      wide: true,
      previewHtml:
        '<strata-card variant="subtle" size="regular" orientation="horizontal-reverse">' +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Auditoría de procesos concurrentes en Oracle EBS</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Plan de auditoría para procesos concurrentes en Oracle EBS, con identificación de cuellos de botella y optimización de recursos." +
        "</div>" +
        '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-2);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">' +
        "<span>8 min de lectura</span>" +
        '<span aria-hidden="true">·</span><span>Operaciones</span>' +
        "</div>" +
        '<div slot="actions" style="display:flex;gap:var(--strata-space-2)">' +
        '<strata-button variant="outlined" size="small" label="Descargar plan"></strata-button>' +
        "</div>" +
        cardMedia(
          MEDIA.server,
          "Servidor empresarial con infraestructura de datos",
        ) +
        "</strata-card>",
    },
    {
      id: "card-orientation-none",
      title: "Sin media",
      group: "Orientation" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" orientation="vertical">' +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Nota interna de la redacción</h3>' +
        '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Sin región de media: la tarjeta aprovecha todo el ancho.</p>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Cuando no se asigna contenido al slot `media`, la tarjeta no reserva espacio alguno para imagen: el cuerpo ocupa toda la superficie disponible." +
        "</div>" +
        "</strata-card>",
    },
    // ── Appearance ──
    {
      id: "card-appearance-default",
      title: "Default · outlined",
      group: "Appearance" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Superficie de página con borde sutil. La variante por defecto: jerarquía por contorno, sin relleno diferenciado." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-subtle",
      title: "Sutil",
      group: "Appearance" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="subtle" size="compact">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Superficie diferenciada suavemente del fondo, sin borde. Adecuada para listas de tarjetas donde la jerarquía debe permanecer discreta." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-appearance-elevated",
      title: "Elevada",
      group: "Appearance" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="elevated" size="regular">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Sombra de tarjeta sobre la superficie de página. Reservada para contenido que flota sobre el flujo editorial." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-appearance-plain",
      title: "Plana",
      group: "Appearance" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="padding:var(--strata-space-3);border:var(--strata-border-small) dashed var(--strata-color-border-subtle)">' +
        '<strata-card variant="plain" size="regular">' +
        '<h3 style="margin:0 0 4px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Sin superficie propia</h3>' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "La variante `plain` elimina fondo, borde, radio y padding: el contenido se integra directamente en el contenedor padre." +
        "</div>" +
        "</strata-card>" +
        "</div>",
    },
    {
      id: "card-accent",
      title: "Acento",
      group: "Appearance" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="accent" size="regular">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Borde en el color de acento (teal). El relleno permanece neutro: el acento se reserva para enlaces, foco y selección." +
        "</div>" +
        "</strata-card>",
    },
    // ── Sizes ──
    {
      id: "card-compact",
      title: "Compacta",
      group: "Sizes" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="compact">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Espaciado reducido. Útil cuando el espacio es limitado y se muestran muchas tarjetas juntas." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-size-regular",
      title: "Regular",
      group: "Sizes" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Espaciado estándar. El equilibrio por defecto entre densidad y respiración para la mayoría de composiciones." +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-size-comfortable",
      title: "Cómoda",
      group: "Sizes" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="comfortable">' +
        '<div style="font:var(--strata-type-body-medium) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Espaciado generoso para composiciones editoriales donde la lectura prima sobre la densidad." +
        "</div>" +
        "</strata-card>",
    },
    // ── Interaction ──
    {
      id: "card-link",
      title: "Enlace de tarjeta completa",
      group: "Interaction" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" url="/article/el-archivo-del-tranvia">' +
        cardMedia(
          MEDIA.tram,
          "Tranvía histórico circulando por una avenida de la ciudad",
        ) +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">El archivo del tranvía número 7</h3>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Historia del último tranvía que cruzó la ciudad. Toda la tarjeta es un enlace; las acciones viven fuera del enlace." +
        "</div>" +
        '<div slot="actions">' +
        '<strata-button variant="outlined" size="small" label="Guardar"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    // ── Real-world examples ──
    {
      id: "card-editorial-article",
      title: "Tarjeta de artículo editorial",
      group: "Real-world examples" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" orientation="vertical">' +
        cardMedia(
          MEDIA.tram,
          "Tranvía histórico circulando por una avenida de la ciudad",
        ) +
        '<div slot="header" style="display:flex;align-items:center;gap:var(--strata-space-2)">' +
        '<strata-badge tone="success">Publicado</strata-badge>' +
        '<strata-badge tone="neutral">Cultura</strata-badge>' +
        "</div>" +
        '<h3 style="margin:8px 0 4px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">El archivo del tranvía número 7</h3>' +
        '<p style="margin:0 0 8px;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-body) var(--strata-font-serif)">' +
        "Crónica sobre el último tranvía urbano y las historias que acumuló en sus décadas de servicio." +
        "</p>" +
        '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-1);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-mono)">' +
        "<span>Ana Ríos</span>" +
        '<span style="margin:0 var(--strata-space-1)">·</span>' +
        "<span>8 min read</span>" +
        "</div>" +
        '<div slot="actions">' +
        '<strata-button variant="outlined" size="small" label="Leer artículo"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-product",
      title: "Tarjeta de producto",
      group: "Real-world examples" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" orientation="vertical" media-ratio="4/3">' +
        cardMedia(
          MEDIA.deskLamp,
          "Lámpara de escritorio industrial sobre una mesa de trabajo",
        ) +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Lámpara de escritorio industrial</h3>' +
        '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Iluminación · $89.000</p>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Lámpara de escritorio de estilo industrial con pantalla ajustable y base de fundición. Acero cepillado y pantalla orientable." +
        "</div>" +
        '<div slot="actions">' +
        '<strata-button variant="filled" size="small" label="Agregar al carrito"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-profile",
      title: "Tarjeta de perfil",
      group: "Real-world examples" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="subtle" size="regular" orientation="vertical">' +
        '<div slot="header" style="display:flex;align-items:center;gap:var(--strata-space-3)">' +
        '<strata-avatar variant="photo" size="large" label="Ana Ríos" src="https://picsum.photos/seed/strata-avatar-ana/192/192" alt="Ana Ríos"></strata-avatar>' +
        '<div style="min-width:0">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Ana Ríos</h3>' +
        '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Editora jefe · Archivo Histórico</p>' +
        "</div>" +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Responsable de la sección de archivo histórico. Especialista en fotografía documental y conservación de materiales gráficos." +
        "</div>" +
        '<div slot="footer" style="display:flex;align-items:center;gap:var(--strata-space-1);color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-mono)">' +
        "<span>Miembro desde 2020</span>" +
        "</div>" +
        '<div slot="actions">' +
        '<strata-button variant="outlined" size="small" label="Contactar"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-resource",
      title: "Tarjeta de recurso",
      group: "Real-world examples" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="outlined" size="regular" orientation="vertical">' +
        '<div slot="header">' +
        '<div style="display:flex;align-items:center;gap:var(--strata-space-3)">' +
        '<iconify-icon icon="carbon:document" style="font-size:var(--strata-icon-large);color:var(--strata-color-text-secondary)" aria-hidden="true"></iconify-icon>' +
        '<div style="min-width:0">' +
        '<div style="display:flex;align-items:center;gap:var(--strata-space-2)">' +
        '<h3 style="margin:0;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Guía de estilo editorial</h3>' +
        '<strata-badge tone="neutral">PDF</strata-badge>' +
        "</div>" +
        '<p style="margin:2px 0 0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Documento · 2,4 MB · 48 páginas</p>' +
        "</div>" +
        "</div>" +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Manual de uso del sistema editorial: tipografía, componentes y reglas de composición para publicaciones del archivo." +
        "</div>" +
        '<div slot="actions">' +
        '<strata-button variant="outlined" size="small" label="Descargar"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
    {
      id: "card-action",
      title: "Tarjeta de llamada a la acción",
      group: "Real-world examples" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-card variant="accent" size="regular" orientation="vertical">' +
        cardMedia(
          MEDIA.readingRoom,
          "Sala de lectura del archivo con mesas de trabajo",
        ) +
        '<div slot="header">' +
        '<h3 style="margin:0 0 2px;font:var(--strata-type-headline-medium) var(--strata-font-serif);color:var(--strata-color-text-primary)">Visita la sala de lectura</h3>' +
        '<p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-label-medium) var(--strata-font-sans)">Archivo Histórico · acceso gratuito</p>' +
        "</div>" +
        '<div style="font:var(--strata-type-reading-body) var(--strata-font-serif);color:var(--strata-color-text-secondary)">' +
        "Consulta los originales en la sala de lectura de martes a sábado, de 9 a 19 h. Reserva tu mesa de trabajo en línea." +
        "</div>" +
        '<div slot="actions">' +
        '<strata-button variant="filled" size="small" label="Reservar mesa"></strata-button>' +
        "</div>" +
        "</strata-card>",
    },
  ],
  grille: [
    story("two-columns", "2 columns", "Responsive", { desktop: 2 }),
    story("four-columns", "4 columns", "Responsive", { desktop: 4 }),
    story("mobile-one-column", "Mobile · 1 column", "Responsive", {
      mobile: 1,
    }),
    {
      id: "grille-desktop-one-column",
      title: "Desktop Columns · 1",
      group: "Responsive" as StoryGroup,
      args: { desktop: 1 },
    },
    {
      id: "grille-mobile-two-columns",
      title: "Mobile Columns · 2",
      group: "Responsive" as StoryGroup,
      args: { mobile: 2 },
    },
    {
      id: "grille-mobile-four-columns",
      title: "Mobile Columns · 4",
      group: "Responsive" as StoryGroup,
      args: { mobile: 4 },
    },
    {
      id: "grille-gap-small",
      title: "Gap Small",
      group: "Appearance" as StoryGroup,
      args: { gap: "small" },
    },
    {
      id: "grille-gap-medium",
      title: "Gap Medium",
      group: "Appearance" as StoryGroup,
      args: { gap: "medium" },
    },
    {
      id: "grille-color-muted",
      title: "Divider Color Muted",
      group: "Appearance" as StoryGroup,
      args: { color: "muted" },
    },
    {
      id: "grille-color-hard",
      title: "Divider Color Hard",
      group: "Appearance" as StoryGroup,
      args: { color: "hard" },
    },
  ],
  "data-table": [
    story("column-options", "Column options", "Appearance", {
      columns: JSON.stringify([
        { label: "Artículo", width: "34%", truncate: true },
        { label: "Categoría", width: "auto" },
        { label: "Estado", align: "center", width: "12%" },
        { label: "Palabras", numeric: true, width: "10%" },
      ]),
      rows: JSON.stringify([
        [
          "Cómo se construyó el archivo sonoro de una ciudad que ya no existe",
          "Crónica",
          "Publicado",
          "12.480",
        ],
        [
          "La última imprenta de barrio y el oficio que resiste",
          "Oficios",
          "Borrador",
          "8.930",
        ],
        [
          "Notas de campo: mercados de".replace("", "la"),
          "Crónica",
          "Revisión",
          "4.120",
        ],
      ]),
      caption: "Últimos artículos",
      footer: "Total|8|3|5|1.284.930",
    }),
    story("striped-hover", "Striped + hover", "Appearance", {
      striped: true,
      hover: true,
    }),
    {
      id: "rich-content",
      title: "Rich content · slotted",
      group: "Composition" as StoryGroup,
      args: {},
      slotHtml:
        '<table><thead><tr><th scope="col">Artículo</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>' +
        "<tbody>" +
        '<tr><td data-label="Artículo"><a href="#/button">Guía de fiscalización ciudadana</a></td><td data-label="Estado"><strata-badge tone="success" label="Publicado"></strata-badge></td><td data-label="Acciones"><strata-button variant="text" size="small" label="Editar"></strata-button></td></tr>' +
        '<tr><td data-label="Artículo"><a href="#/button">El archivo del tranvía número 7</a></td><td data-label="Estado"><strata-badge tone="warning" label="Revisión"></strata-badge></td><td data-label="Acciones"><strata-button variant="text" size="small" label="Editar"></strata-button></td></tr>' +
        '<tr><td data-label="Artículo"><a href="#/button">Mercados de barrio: un censo visual</a></td><td data-label="Estado"><strata-badge tone="neutral" label="Borrador"></strata-badge></td><td data-label="Acciones"><strata-button variant="text" size="small" label="Editar"></strata-button></td></tr>' +
        "</tbody>" +
        '<tfoot><tr><td data-label="Artículo">3 artículos</td><td data-label="Estado"></td><td data-label="Acciones"></td></tr></tfoot>' +
        "</table>",
    },
  ],
  filters: [
    story("category-selected", "Category selected", "States", {
      value: "Historia",
    }),
    story("category-disabled", "Disabled category", "States", {
      items: JSON.stringify([
        { label: "Historia" },
        { label: "Ciencia", disabled: true },
        { label: "Arte" },
        { label: "Geografía" },
      ]),
    }),
    story("chips-neutral", "Neutral chips", "Appearance", { hues: false }),
  ],
  select: [
    story("long-options", "Long options", "Appearance", {
      options:
        "Borrador|Publicada tras dos rondas de revisión editorial|Archivada|En verificación",
    }),
  ],
  list: [
    {
      id: "leading-icons",
      title: "Leading icons",
      group: "Composition" as StoryGroup,
      args: {},
      slotHtml:
        '<strata-list-item href="#/list-item">' +
        '<iconify-icon slot="leading" icon="carbon:document"></iconify-icon>' +
        '<span slot="title">Artículo publicado</span>' +
        '<span slot="description">Ana Beltrán · 19 dic</span>' +
        "</strata-list-item>" +
        '<strata-list-item href="#/list-item">' +
        '<iconify-icon slot="leading" icon="carbon:folder"></iconify-icon>' +
        '<span slot="title">Informe archivado</span>' +
        '<span slot="description">Carlos Méndez · 02 nov</span>' +
        "</strata-list-item>" +
        '<strata-list-item href="#/list-item">' +
        '<iconify-icon slot="leading" icon="carbon:edit"></iconify-icon>' +
        '<span slot="title">Borrador</span>' +
        '<span slot="description">María Fernández · sin publicar</span>' +
        "</strata-list-item>",
    },
    {
      id: "avatars",
      title: "Avatars",
      group: "Composition" as StoryGroup,
      args: {},
      slotHtml:
        "<strata-list-item>" +
        '<strata-avatar slot="leading" variant="initials" size="small" label="Ana Beltrán"></strata-avatar>' +
        '<span slot="title">Ana Beltrán</span>' +
        '<span slot="description">Editora jefe</span>' +
        '<strata-badge slot="trailing" tone="success" label="Activo"></strata-badge>' +
        "</strata-list-item>" +
        "<strata-list-item>" +
        '<strata-avatar slot="leading" variant="initials" size="small" label="Carlos Méndez"></strata-avatar>' +
        '<span slot="title">Carlos Méndez</span>' +
        '<span slot="description">Corresponsal</span>' +
        '<strata-badge slot="trailing" tone="warning" label="Vacaciones"></strata-badge>' +
        "</strata-list-item>" +
        "<strata-list-item>" +
        '<strata-avatar slot="leading" variant="initials" size="small" label="María Fernández"></strata-avatar>' +
        '<span slot="title">María Fernández</span>' +
        '<span slot="description">Redactora</span>' +
        '<strata-badge slot="trailing" tone="neutral" label="Nuevo"></strata-badge>' +
        "</strata-list-item>",
    },
    {
      id: "trailing-badges",
      title: "Trailing badges",
      group: "Composition" as StoryGroup,
      args: {},
      slotHtml:
        '<strata-list-item title="Artículo publicado" description="Ana Beltrán · 19 dic">' +
        '<strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>' +
        "</strata-list-item>" +
        '<strata-list-item title="Informe de auditoría" description="Carlos Méndez · 02 nov">' +
        '<strata-badge slot="trailing" tone="warning" label="Revisión"></strata-badge>' +
        "</strata-list-item>" +
        '<strata-list-item title="Borrador" description="María Fernández · hoy">' +
        '<strata-badge slot="trailing" tone="neutral" label="Borrador"></strata-badge>' +
        "</strata-list-item>",
    },
    {
      id: "metadata",
      title: "Metadata",
      group: "Composition" as StoryGroup,
      args: {},
      slotHtml:
        '<strata-list-item title="Mercados de barrio" meta="Ana Beltrán · 19 dic · 6 min">' +
        '<span slot="description">Un censo visual de los mercados municipales.</span>' +
        "</strata-list-item>" +
        '<strata-list-item title="El archivo del tranvía" meta="Carlos Méndez · 12 nov · 9 min">' +
        '<span slot="description">Fotografías recuperadas del archivo municipal.</span>' +
        "</strata-list-item>" +
        '<strata-list-item title="Guía de fiscalización" meta="María Fernández · 03 dic · 4 min">' +
        '<span slot="description">Cómo leer un presupuesto municipal.</span>' +
        "</strata-list-item>",
    },
    {
      id: "interactive",
      title: "Interactive · links",
      group: "States" as StoryGroup,
      args: { divided: true },
      slotHtml:
        '<strata-list-item href="#/list-item">' +
        '<span slot="title">Artículo publicado</span>' +
        '<span slot="description">Ana Beltrán · 19 dic</span>' +
        '<iconify-icon slot="trailing" icon="carbon:arrow-right"></iconify-icon>' +
        "</strata-list-item>" +
        '<strata-list-item href="#/list-item">' +
        '<span slot="title">Informe archivado</span>' +
        '<span slot="description">Carlos Méndez · 02 nov</span>' +
        '<iconify-icon slot="trailing" icon="carbon:arrow-right"></iconify-icon>' +
        "</strata-list-item>" +
        '<strata-list-item href="#/list-item">' +
        '<span slot="title">Guía de lectura</span>' +
        '<span slot="description">María Fernández · 28 oct</span>' +
        '<iconify-icon slot="trailing" icon="carbon:arrow-right"></iconify-icon>' +
        "</strata-list-item>",
    },
    {
      id: "actions",
      title: "Actions",
      group: "Composition" as StoryGroup,
      args: { divided: true },
      slotHtml:
        '<strata-list-item title="Artículo publicado" description="Ana Beltrán · 19 dic">' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:edit" label="Editar"></strata-icon-button>' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:share" label="Compartir"></strata-icon-button>' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:document" label="Descargar"></strata-icon-button>' +
        "</strata-list-item>" +
        '<strata-list-item title="Informe de auditoría" description="Carlos Méndez · 02 nov">' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:edit" label="Editar"></strata-icon-button>' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:share" label="Compartir"></strata-icon-button>' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:document" label="Descargar"></strata-icon-button>' +
        "</strata-list-item>" +
        '<strata-list-item title="Borrador" description="María Fernández · hoy">' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:edit" label="Editar"></strata-icon-button>' +
        '<strata-icon-button slot="actions" size="small" icon="carbon:close" label="Eliminar"></strata-icon-button>' +
        "</strata-list-item>",
    },
    {
      id: "compact-divided",
      title: "Compact · divided",
      group: "Appearance" as StoryGroup,
      args: { density: "compact", divided: true },
      slotHtml:
        '<strata-list-item title="Artículo publicado" description="Ana Beltrán · 19 dic"></strata-list-item>' +
        '<strata-list-item title="Informe de auditoría" description="Carlos Méndez · 02 nov"></strata-list-item>' +
        '<strata-list-item title="Borrador" description="María Fernández · hoy"></strata-list-item>' +
        '<strata-list-item title="Guía de lectura" description="María Fernández · 28 oct"></strata-list-item>',
    },
    {
      id: "ordered",
      title: "Ordered",
      group: "States" as StoryGroup,
      args: { ordered: true, divided: true },
      slotHtml:
        '<strata-list-item title="Recopilar fuentes primarias"></strata-list-item>' +
        '<strata-list-item title="Verificar atribución y licencias"></strata-list-item>' +
        '<strata-list-item title="Revisión editorial en dos rondas"></strata-list-item>' +
        '<strata-list-item title="Publicación y archivado"></strata-list-item>',
    },
    {
      id: "long-content",
      title: "Long content",
      group: "Responsive" as StoryGroup,
      args: { divided: true },
      slotHtml:
        "<strata-list-item>" +
        '<span slot="title">Artículo publicado tras dos rondas de revisión editorial y verificación de fuentes primarias</span>' +
        '<span slot="description">Ana Beltrán · 19 dic · Una descripción deliberadamente larga que debe ajustarse en varias líneas sin desbordar el contenedor ni comprimir las regiones laterales.</span>' +
        '<strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>' +
        "</strata-list-item>" +
        "<strata-list-item>" +
        '<span slot="title">Borrador</span>' +
        '<span slot="description">María Fernández · Documento en curso con una descripción extensa que explica el alcance de la pieza, las fuentes pendientes de verificar y las decisiones editoriales abiertas antes de la siguiente reunión de la redacción.</span>' +
        '<strata-badge slot="trailing" tone="neutral" label="Borrador"></strata-badge>' +
        "</strata-list-item>",
    },
    {
      id: "disabled-selected",
      title: "Disabled & selected",
      group: "States" as StoryGroup,
      args: { divided: true },
      slotHtml:
        '<strata-list-item selected title="Artículo actual" description="Ana Beltrán · 19 dic"></strata-list-item>' +
        '<strata-list-item disabled title="Informe archivado" description="Carlos Méndez · 02 nov"></strata-list-item>' +
        '<strata-list-item href="#/list-item" disabled title="Enlace deshabilitado" description="María Fernández · hoy"></strata-list-item>' +
        '<strata-list-item title="Borrador" description="María Fernández · pendiente"></strata-list-item>',
    },
  ],
  "description-list": [
    {
      // Horizontal + dividers with values long enough to wrap inside the
      // two-column grid — pairs with the compact "Dividers · On" card.
      id: "horizontal-divided-long-values",
      title: "Horizontal · dividers · long values",
      group: "Composition" as StoryGroup,
      args: { orientation: "horizontal", divider: true, label: "Ficha" },
      span: 2,
      slotHtml:
        "<div><dt>Autor</dt><dd>Ana Beltrán</dd></div>" +
        '<div><dt>Estado</dt><dd><strata-badge tone="success" label="Publicado"></strata-badge></dd></div>' +
        "<div><dt>Licencia</dt><dd>Publicada bajo licencia Creative Commons BY-SA 4.0 con atribución obligatoria.</dd></div>" +
        '<div><dt>Enlace</dt><dd><a href="#/button">Ver artículo</a></dd></div>',
    },
    {
      id: "vertical-divider-long-values",
      title: "Vertical · dividers · long values",
      group: "Composition" as StoryGroup,
      args: { orientation: "vertical", divider: true },
      span: 2,
      slotHtml:
        "<div><dt>Autor</dt><dd>Ana Beltrán</dd></div>" +
        "<div><dt>Estado</dt><dd>Publicada tras dos rondas de revisión editorial y verificación de fuentes primarias.</dd></div>" +
        "<div><dt>Licencia</dt><dd></dd></div>" +
        '<div><dt>Enlace</dt><dd><a href="#/button">Ver artículo</a></dd></div>',
    },
  ],
  "page-layout": [
    {
      // SCR-W03-inspired composition: TOC rail · article · provenance panel.
      id: "article-composition",
      title: "Artículo con rails",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: PAGE_LAYOUT_ARTICLE,
    },
    {
      id: "start-only",
      title: "Start rail only",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml: PAGE_LAYOUT_ARTICLE.replace(
        /<section slot="aside-end"[\s\S]*?<\/section>/,
        "",
      ),
    },
    {
      id: "end-only",
      title: "End rail only",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml: PAGE_LAYOUT_ARTICLE.replace(
        /<strata-toc slot="aside-start"[\s\S]*?<\/strata-toc>/,
        "",
      ),
    },
    {
      // Same article inside fixed-width wrappers: the distribution must
      // follow the container, never the viewport.
      id: "compact-container",
      title: "Compact · 420px",
      group: "Responsive" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: plContainer(420, PAGE_LAYOUT_ARTICLE),
    },
    {
      id: "reading-container",
      title: "Reading · 840px",
      group: "Responsive" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: plContainer(840, PAGE_LAYOUT_ARTICLE),
    },
    {
      id: "editorial-container",
      title: "Editorial · 1240px",
      group: "Responsive" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: plContainer(1240, PAGE_LAYOUT_ARTICLE),
    },
  ],
  toc: [
    // Real scroll-spy composition: the index is generated from the article's
    // own h2/h3 headings, numbered hierarchically (1, 2, 2.1, 2.2, 3, 4).
    {
      id: "article-index",
      title: "Article · scroll-spy",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: tocArticle(
        "toc-article-index",
        '<strata-toc target="#toc-article-index" levels="2-3" heading="Contenido" numbered></strata-toc>',
      ),
    },
    {
      id: "article-progress",
      title: "Article · progress",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: tocArticle(
        "toc-article-progress",
        '<strata-toc target="#toc-article-progress" levels="2-3" heading="Contenido" numbered progress></strata-toc>',
      ),
    },
    {
      id: "article-collapsible",
      title: "Article · collapsible",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: tocArticle(
        "toc-article-collapsible",
        '<strata-toc target="#toc-article-collapsible" levels="2-3" heading="Contenido" numbered collapsible></strata-toc>',
      ),
    },
    // The same composition inside a 640px frame: the TOC keeps its measure
    // and the article reflows — the index never compresses the prose.
    {
      id: "article-compact",
      title: "Article · 640px",
      group: "Responsive" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: plContainer(
        640,
        tocArticle(
          "toc-article-compact",
          '<strata-toc target="#toc-article-compact" levels="2-3" heading="Contenido" numbered></strata-toc>',
        ),
      ),
    },
    // Rail variant beside the article: tick marks indent by heading depth
    // and the active section gets the longer primary mark.
    {
      id: "article-rail",
      title: "Article · rail",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: tocArticle(
        "toc-article-rail",
        '<strata-toc target="#toc-article-rail" levels="2-3" variant="rail" sticky></strata-toc>',
      ),
    },
    // Manual list whose labels already carry numbering: `numbered` must not
    // render a second set of figures.
    {
      id: "manual-numbered",
      title: "Manual · own numbering",
      group: "Composition" as StoryGroup,
      args: {
        numbered: true,
        heading: "Contenido",
        items: JSON.stringify([
          { label: "1. Introducción", level: 2 },
          { label: "2. Procedimiento", level: 2 },
          { label: "2.1 Verificación", level: 3 },
          { label: "3. Validación", level: 2 },
        ]),
      },
    },
  ],
  cite: [
    // ── Formats ────────────────────────────────────────────────────
    {
      id: "format-superscript",
      title: "Superscript",
      group: "Formats" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: citeArticle(
        '<p>La documentación confirma este procedimiento<strata-cite ref="r1" format="superscript"></strata-cite> y la normativa institucional lo respalda<strata-cite ref="r2" format="superscript"></strata-cite>.</p>',
        ["r1", "r2"],
      ),
    },
    // Author-date resolves author/year from the References entry — the cite
    // never carries bibliographic data of its own.
    {
      id: "format-author-date",
      title: "Author-date",
      group: "Formats" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: citeArticle(
        '<p>La metodología de relevamiento fue establecida por García<strata-cite ref="r1" format="author-date"></strata-cite>, mientras la normativa de publicación corresponde al organismo rector<strata-cite ref="r2" format="author-date"></strata-cite>.</p>',
        ["r1", "r2"],
      ),
    },
    // ── Composition ────────────────────────────────────────────────
    // One marker, several sources: every number keeps its own link and its
    // own back-link inside References.
    {
      id: "grouped",
      title: "Grouped citations",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: citeArticle(
        '<p>Varias fuentes respaldan esta conclusión<strata-cite refs="r1|r2|r3"></strata-cite>, aunque el método principal sigue siendo el del manual<strata-cite ref="r1"></strata-cite>.</p>',
      ),
    },
    {
      id: "locator",
      title: "Locator",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: citeArticle(
        '<p>El método de relevamiento se describe en el capítulo dedicado<strata-cite ref="r1" locator="p. 24"></strata-cite>, y la verificación de series figura en la sección de control<strata-cite ref="r2" locator="sec. 3.2"></strata-cite>.</p>',
        ["r1", "r2"],
      ),
    },
    // The same source cited twice keeps one number and accumulates lettered
    // back-links in References.
    {
      id: "repeated",
      title: "Repeated reference",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: citeArticle(
        '<p>La primera mención establece el método<strata-cite ref="r1"></strata-cite>.</p><p>La segunda recurrencia reutiliza el mismo número sin crear una entrada nueva<strata-cite ref="r1"></strata-cite>, y la normativa aporta el marco institucional<strata-cite ref="r2"></strata-cite>.</p>',
        ["r1", "r2"],
      ),
    },
    // ── Interaction ────────────────────────────────────────────────
    // `preview` swaps the native tooltip for a rich source card resolved
    // from the References entry (author, title, kind, locator, action).
    {
      id: "preview",
      title: "Interactive preview",
      group: "Interaction" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: citeArticle(
        '<p>Pasa el cursor o el foco sobre el marcador para previsualizar la fuente<strata-cite ref="r1" preview locator="p. 24"></strata-cite>; el clic sigue llevando a la entrada completa<strata-cite ref="r2" preview></strata-cite>.</p>',
        ["r1", "r2"],
      ),
    },
    // ── Integration ────────────────────────────────────────────────
    // Full composition: article in the reading column, bibliography in the
    // end aside — page-layout stacks both under narrow containers.
    {
      id: "article-layout",
      title: "Article + references",
      group: "Integration" as StoryGroup,
      args: {},
      wide: true,
      previewHtml:
        "<strata-page-layout>" +
        "<article><strata-prose>" +
        '<h2>Metodología</h2><p>El relevamiento sigue el protocolo del manual<strata-cite ref="r1"></strata-cite>, complementado por la normativa de series<strata-cite ref="r2"></strata-cite>.</p>' +
        '<h2>Hallazgos</h2><p>La deriva documental observada coincide con estudios recientes<strata-cite ref="r3"></strata-cite> y refuerza la necesidad de revisar fuentes antiguas<strata-cite ref="r1" locator="p. 31"></strata-cite>.</p>' +
        '<h2>Conclusión</h2><p>Las tres fuentes convergen en la misma recomendación operativa<strata-cite refs="r1|r2|r3"></strata-cite>.</p>' +
        "</strata-prose></article>" +
        `<strata-references slot="aside-end" heading="Referencias" items='${citeItems("r1", "r2", "r3")}'></strata-references>` +
        "</strata-page-layout>",
    },
  ],
  // References owns the bibliography: numbering column, structured lines,
  // back-links to citations. Cites appear only where they demonstrate the
  // link back — never as decoration.
  references: [
    {
      id: "long-entries",
      title: "Long entries",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: refsList(["r4", "r6", "r2"]),
    },
    {
      id: "source-kinds",
      title: "Source kinds",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: refsList(["r1", "r4", "r5", "r6"]),
    },
    {
      id: "backlinks",
      title: "Back-links to citations",
      group: "Interaction" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: refsBacklinks(),
    },
    {
      id: "slotted-entries",
      title: "Slotted entries",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml:
        `<div style="max-width:36rem;padding:6px 2px"><strata-references heading="Referencias">` +
        `<li id="m1">García, M. (2024). Manual de cartografía andina. Instituto Andino, pp. 24–26.</li>` +
        `<li id="m2">Instituto Andino de Cartografía (2023). Normativa de publicación de series territoriales.</li>` +
        `</strata-references></div>`,
    },
    {
      id: "article-integrated",
      title: "Article · hatnote + citations + bibliography",
      group: "Integration" as StoryGroup,
      args: {},
      wide: true,
      previewHtml: integratedArticle(),
    },
  ],
  // Hatnote owns the disambiguation/navigation line: lead + link set, always
  // quieter than the title it precedes.
  hatnote: [
    {
      id: "disambiguation",
      title: "Disambiguation",
      group: "Composition" as StoryGroup,
      args: {
        lead: "Para otros usos de «cartografía andina», véase",
        items: hatnoteItems([
          [
            "Sistema de información territorial andino",
            "/wiki/sistema-informacion-territorial",
          ],
          [
            "Serie histórica de mapas departamentales",
            "/wiki/serie-historica-mapas",
          ],
          ["Río Paraguay", "/wiki/rio-paraguay"],
        ]),
      },
    },
    {
      id: "see-also",
      title: "See also",
      group: "Composition" as StoryGroup,
      args: {
        lead: "Véase también",
        items: hatnoteItems([
          [
            "Normativa de publicación de series territoriales",
            "/wiki/normativa-series-territoriales",
          ],
          ["Cartografía participativa", "/wiki/cartografia-participativa"],
        ]),
      },
    },
    {
      id: "related-content",
      title: "Related content",
      group: "Composition" as StoryGroup,
      args: {
        lead: "Contenido relacionado",
        items: hatnoteItems([
          ["Cuenca del Plata", "/wiki/cuenca-del-plata"],
          ["Archivo General de la Nación", "/wiki/archivo-general"],
          ["Río Bermejo", "/wiki/rio-bermejo"],
        ]),
        separator: " · ",
      },
    },
    {
      id: "specific-page",
      title: "Link to a section",
      group: "Composition" as StoryGroup,
      args: {
        lead: "Para el método de relevamiento, véase",
        items: hatnoteItems([
          ["capítulo 3 del Manual de cartografía andina", "/wiki/manual#cap-3"],
        ]),
      },
    },
    {
      id: "no-lead",
      title: "Items only",
      group: "Composition" as StoryGroup,
      args: {
        // Empty lead overrides the playground default so the note shows
        // bare destinations.
        lead: "",
        items: hatnoteItems([
          [
            "Deriva documental en wikis territoriales",
            "/wiki/deriva-documental",
          ],
          ["Especificaciones técnicas INAC-041", "/wiki/inac-041"],
        ]),
      },
    },
  ],
  carousel: [
    // Layout — Default editorial: standard horizontal browsing with arrows.
    {
      id: "editorial-default",
      title: "Default editorial",
      group: "Composition" as StoryGroup,
      args: {},
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium);min-width:220px"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">01 / FIELD</small><h3 style="margin:8px 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Cartografía andina</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Metodología de relevamiento y digitalización de cartografía territorial.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium);min-width:220px"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">02 / IMAGE</small><h3 style="margin:8px 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Serie histórica de mapas</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Colección física de hojas departamentales relevadas entre 1962 y 1978.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium);min-width:220px"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">03 / BRIEF</small><h3 style="margin:8px 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Normativa de series</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Lineamientos oficiales para la publicación de series cartográficas.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium);min-width:220px"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">04 / NOTES</small><h3 style="margin:8px 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Trazabilidad</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Estándar de formato, metadatos y control de calidad.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Layout — Compact container: one card fills the width, next item peeks.
    {
      id: "compact-container",
      title: "Compact container",
      group: "Responsive" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="width:300px;max-width:100%;border:1px dashed var(--strata-color-border-subtle);padding:6px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Ajustado</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Un solo elemento visible en contenedor estrecho; el siguiente se asoma parcialmente.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Desplazamiento</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Navega horizontalmente entre elementos sin perder la jerarquía.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Lectura</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">El texto conserva su anchura de lectura aunque el contenedor sea estrecho.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Layout — Standard composition: two cards with balanced proportions.
    {
      id: "standard-composition",
      title: "Standard composition",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:720px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Manual de cartografía</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">García, M. (2024). Instituto Andino.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Normativa de series</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Instituto Andino de Cartografía (2023).</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Deriva documental</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">López, P. y Ríos, A. (2025). Revista Andina.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Layout — Desktop items: two items fit per view at desktop width.
    {
      id: "desktop-items-2",
      title: "Desktop items · 2",
      group: "Responsive" as StoryGroup,
      args: { minItemWidth: 340 },
      wide: true,
      slotHtml:
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Uno</h3></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Dos</h3></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Tres</h3></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Cuatro</h3></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Cinco</h3></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Seis</h3></article>`,
    },
    // Layout — Expanded composition: multiple cards in a clear sequence.
    {
      id: "expanded-composition",
      title: "Expanded composition",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:1200px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapas departamentales</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Archivo General de la Nación (1962–1978).</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Especificaciones técnicas</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Resolución INAC-041 (2021).</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Cartografía participativa</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Quispe, R. (2019). Universidad Andina.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Tesis doctoral</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Metodología y límites de la escala local.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Layout — Wide editorial cards: explicit min/max width for controlled proportions.
    {
      id: "wide-editorial-cards",
      title: "Wide editorial cards",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:960px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium" min-item-width="340" max-item-width="420">` +
        `<article style="padding:20px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">01 / MAPA</small><h3 style="margin:10px 0 6px;font:var(--strata-type-title-large) var(--strata-font-serif)">Sistema de información territorial</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Plataforma digital para la consulta y gestión de cartografía andina a nivel departamental.</p></article>` +
        `<article style="padding:20px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">02 / ARCHIVO</small><h3 style="margin:10px 0 6px;font:var(--strata-type-title-large) var(--strata-font-serif)">Serie histórica de mapas</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Colección física de hojas departamentales relevadas entre 1962 y 1978, previa digitalización.</p></article>` +
        `<article style="padding:20px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><small style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">03 / NORMATIVA</small><h3 style="margin:10px 0 6px;font:var(--strata-type-title-large) var(--strata-font-serif)">Especificaciones técnicas</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Estándar de formato, metadatos y control de calidad para la publicación de cartografía digital.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Content — Mixed content: cards with different content lengths.
    {
      id: "mixed-content",
      title: "Mixed content",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Breve</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Nota corta.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Contenido extendido</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Este elemento contiene un texto más largo que el anterior para demostrar que el carrusel mantiene proporciones consistentes aunque las tarjetas tengan distintas longitudes de contenido sin romper la composición global.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Medio</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Un elemento de longitud intermedia entre los dos anteriores.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Content — Image cards: visual content in editorial cards.
    {
      id: "image-cards",
      title: "Image cards",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><div style="width:48px;height:48px;border-radius:var(--strata-radius-small);background:var(--strata-color-border-subtle);margin-bottom:8px"></div><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Carta de navegación</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Una sola pieza a la vez, con foco total en el contenido.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><div style="width:48px;height:48px;border-radius:var(--strata-radius-small);background:var(--strata-color-border-subtle);margin-bottom:8px"></div><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Deriva documental</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Estudio sobre la obsolescencia de fuentes citadas en documentación colaborativa.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><div style="width:48px;height:48px;border-radius:var(--strata-radius-small);background:var(--strata-color-border-subtle);margin-bottom:8px"></div><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Trazabilidad</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Estándar de formato y metadatos para la publicación de series cartográficas digitales.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Content — Text cards: purely editorial content.
    {
      id: "text-cards",
      title: "Text cards",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Introducción</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">La cartografía territorial andina pasó del archivo físico al documento vivo.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Metodología</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">El relevamiento sigue el protocolo del manual, complementado por la normativa de series.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Conclusión</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Las fuentes convergen en la misma recomendación operativa para el equipo editorial.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Navigation · none — pure scroll track without any controls.
    navigationStory("navigation-none", "Navigation · None", "none"),
    // Navigation · dots — centered dot indicators only, no arrows.
    navigationStory("navigation-dots", "Navigation · Dots", "dots"),
    // Navigation · arrows-dots — previous arrow, centered indicators, next arrow.
    navigationStory(
      "navigation-arrows-dots",
      "Navigation · Arrows + Dots",
      "arrows-dots",
    ),
    // Navigation — Keyboard navigation: arrows move between cards.
    {
      id: "keyboard-navigation",
      title: "Keyboard navigation",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Uno</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Navega con las flechas izquierda y derecha.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Dos</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">El foco se mantiene visible en los controles.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Tres</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Scroll-snap detiene cada tarjeta al inicio.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Behavior — No navigation: pure scroll track without controls.
    {
      id: "no-navigation",
      title: "No navigation",
      group: "Behavior" as StoryGroup,
      args: { navigation: "none" },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel navigation="none" gap="small">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Uno</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Primer elemento del recorrido.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Dos</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Segundo elemento del recorrido.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Tres</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Tercer elemento del recorrido.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Behavior — Disabled navigation: controls present but non-interactive.
    {
      id: "disabled",
      title: "Disabled navigation",
      group: "States" as StoryGroup,
      args: { disabled: true, navigation: "arrows" },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel disabled navigation="arrows-dots">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Bloqueado</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Sin navegación disponible; los controles están deshabilitados.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Estático</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">El carrusel permanece fijo sin desplazamiento.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Behavior — Single item: one card only, no unnecessary navigation.
    {
      id: "single-item",
      title: "Single item",
      group: "Behavior" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:480px;padding:6px 2px"><strata-carousel navigation="arrows-dots" min-item-width="100%">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">Destacado</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Una sola pieza a la vez, con foco total en el contenido. No hay más elementos que navegar.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Behavior — Nested container: independent sizing inside a wide viewport.
    {
      id: "nested-container",
      title: "Nested container",
      group: "Responsive" as StoryGroup,
      args: { navigation: "arrows-dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:1200px;padding:24px"><div style="width:340px;border:1px dashed var(--strata-color-border-subtle);border-radius:var(--strata-radius-medium);padding:8px"><strata-carousel navigation="arrows-dots" gap="medium">` +
        `<article style="padding:12px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-small)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-small) var(--strata-font-serif)">Dentro</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">El carrusel responde al ancho de su contenedor inmediato, no al del viewport.</p></article>` +
        `<article style="padding:12px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-small)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-small) var(--strata-font-serif)">Fuera</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">El viewport amplio no afecta la composición interna del carrusel anidado.</p></article>` +
        `</strata-carousel></div></div>`,
    },
    // Infinite Loop — Loop enabled: continuous wrap in both directions.
    {
      id: "loop-enabled",
      title: "Loop enabled",
      group: "Behavior" as StoryGroup,
      args: { loop: true, navigation: "arrows" },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-carousel loop navigation="arrows-dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">A</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Primera tarjeta.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">B</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Segunda tarjeta.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-medium) var(--strata-font-serif)">C</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Tercera tarjeta.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Infinite Loop — Loop enabled with multiple visible cards.
    {
      id: "loop-multiple-visible",
      title: "Loop · multiple visible",
      group: "Behavior" as StoryGroup,
      args: { loop: true, navigation: "dots" },
      wide: true,
      previewHtml:
        `<div style="max-width:960px;padding:6px 2px"><strata-carousel loop navigation="dots" gap="medium">` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 1</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Mapas departamentales.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 2</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Serie histórica.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 3</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Cuenca del Plata.</p></article>` +
        `<article style="padding:16px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-medium)"><h3 style="margin:0;font:var(--strata-type-title-medium) var(--strata-font-serif)">Mapa 4</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Río Paraguay.</p></article>` +
        `</strata-carousel></div>`,
    },
    // Infinite Loop — Loop enabled inside a compact container.
    {
      id: "loop-compact",
      title: "Loop · compact container",
      group: "Responsive" as StoryGroup,
      args: { loop: true, navigation: "arrows" },
      wide: true,
      previewHtml:
        `<div style="width:340px;max-width:100%;border:1px dashed var(--strata-color-border-subtle);padding:6px"><strata-carousel loop navigation="arrows-dots" gap="medium">` +
        `<article style="padding:12px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-small)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-small) var(--strata-font-serif)">A</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Una.</p></article>` +
        `<article style="padding:12px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-small)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-small) var(--strata-font-serif)">B</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Dos.</p></article>` +
        `<article style="padding:12px;background:var(--strata-color-surface-subtle);border-radius:var(--strata-radius-small)"><h3 style="margin:0 0 4px;font:var(--strata-type-title-small) var(--strata-font-serif)">C</h3><p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">Tres.</p></article>` +
        `</strata-carousel></div>`,
    },
  ],
  slideshow: [
    // 1 · Editorial Hero — panoramic image, category, title and description;
    // the main, production-representative demonstration.
    {
      id: "slideshow-editorial-hero",
      title: "Editorial Hero",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // 2 · Editorial with Actions — primary (filled) and secondary (outlined)
    // STRATA buttons inside the slide.
    {
      id: "slideshow-with-actions",
      title: "Editorial with Actions",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // 3 · Image Variants — light and dark photographs so the overlay and the
    // indicators can be evaluated over different luminosities.
    {
      id: "slideshow-image-variants",
      title: "Image Variants",
      group: "Composition" as StoryGroup,
      args: { navigation: "dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="dots" image-treatment="original" loop transition="fade" aspect-ratio="16 / 9">` +
        '<article eyebrow="04 / Clara" heading="Luz de la mañana" description="Fotografía de alta luminosidad; el overlay oscila de forma progresiva para que el texto siga siendo legible." image="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1400"></article>' +
        '<article eyebrow="05 / Oscura" heading="Luz del crepúsculo" description="Fotografía de baja luminosidad; el mismo overlay y los mismos puntos conservan contraste sin filtros sobre el texto." image="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1400"></article>' +
        `</strata-slideshow></div>`,
    },
    // 4 · Without Image — editorial composition on a semantic surface.
    {
      id: "slideshow-without-image",
      title: "Without Image",
      group: "Composition" as StoryGroup,
      args: { navigation: "arrows-dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSolidSlides() +
        `</strata-slideshow></div>`,
    },
    // 5 · Light Theme — same composition under the document's light theme.
    {
      id: "slideshow-light-theme",
      title: "Light Theme",
      group: "Appearance" as StoryGroup,
      args: { navigation: "arrows-dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // 6 · Dark Theme — same composition under data-theme="dark".
    {
      id: "slideshow-dark-theme",
      title: "Dark Theme",
      group: "Appearance" as StoryGroup,
      args: { navigation: "arrows-dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px" data-theme="dark"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // 7 · Compact / Responsive — narrow container drives compact typography
    // and control spacing through container queries.
    {
      id: "slideshow-compact",
      title: "Compact · Responsive",
      group: "Responsive" as StoryGroup,
      args: { navigation: "arrows-dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="width:340px;max-width:100%;border:1px dashed var(--strata-color-border-subtle);padding:6px"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // 8 · Navigation Variants — dots only, arrows plus dots, and none.
    {
      id: "slideshow-navigation-dots",
      title: "Navigation · Dots",
      group: "Navigation" as StoryGroup,
      args: { navigation: "dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    {
      id: "slideshow-navigation-arrows-dots",
      title: "Navigation · Arrows + Dots",
      group: "Navigation" as StoryGroup,
      args: { navigation: "arrows-dots", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    {
      id: "slideshow-navigation-none",
      title: "Navigation · None",
      group: "Navigation" as StoryGroup,
      args: { navigation: "none", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="none" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // Playback — Autoplay: advances automatically with play/pause icon.
    {
      id: "slideshow-playback",
      title: "Playback · Autoplay",
      group: "Behavior" as StoryGroup,
      args: {
        navigation: "arrows-dots",
        autoPlay: true,
        interval: 3000,
        loop: true,
      },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow auto-play navigation="arrows-dots" image-treatment="monochrome" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // Transitions — Fade: cross-fade between slides (default transition).
    {
      id: "slideshow-transition",
      title: "Transitions · Fade",
      group: "Transitions" as StoryGroup,
      args: { navigation: "arrows-dots", transition: "fade", loop: true },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="arrows-dots" image-treatment="monochrome" transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
    // Color — Original imagery: image treatment disabled, original colors.
    {
      id: "slideshow-color",
      title: "Color · Original imagery",
      group: "Appearance" as StoryGroup,
      args: {
        navigation: "arrows-dots",
        imageTreatment: "original",
        loop: true,
      },
      wide: true,
      previewHtml:
        `<div style="max-width:640px;padding:6px 2px"><strata-slideshow navigation="arrows-dots" image-treatment="original" loop transition="fade" aspect-ratio="16 / 9">` +
        slideshowSlides() +
        `</strata-slideshow></div>`,
    },
  ],
  gallery: [
    // Default — Masonry gallery with six editorial photographs and captions.
    {
      id: "gallery-default",
      title: "Default · Masonry",
      group: "Composition" as StoryGroup,
      args: { layout: "masonry", columns: 3 },
      wide: true,
      slotHtml: galleryFigures(),
    },
    // Editorial Grid — Uniform cells with 4:3 aspect ratio and overlaid
    // captions for a clean editorial look.
    {
      id: "gallery-uniform",
      title: "Editorial Grid",
      group: "Composition" as StoryGroup,
      args: { layout: "uniform", columns: 4 },
      wide: true,
      slotHtml: galleryFigures(),
    },
    // Masonry — Pinterest-style columns that respect each image's aspect ratio.
    {
      id: "gallery-masonry",
      title: "Masonry",
      group: "Composition" as StoryGroup,
      args: { layout: "masonry", columns: 3 },
      wide: true,
      slotHtml: galleryFigures(),
    },
    // Mosaic — Dense flow with variable item sizes via data-size.
    {
      id: "gallery-mosaic",
      title: "Mosaic",
      group: "Composition" as StoryGroup,
      args: { layout: "mosaic", columns: 4 },
      wide: true,
      slotHtml:
        '<figure data-size="large"><img alt="Montañas al amanecer" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Montañas al amanecer</figcaption></figure>' +
        '<figure data-size="small"><img alt="Costa rocosa" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Costa rocosa</figcaption></figure>' +
        '<figure data-size="medium"><img alt="Bosque nebuloso" src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=640"><figcaption>Bosque nebuloso</figcaption></figure>' +
        '<figure data-size="small"><img alt="Desierto al atardecer" src="https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900"><figcaption>Desierto al atardecer</figcaption></figure>' +
        '<figure data-size="medium"><img alt="Lago de montaña" src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=640"><figcaption>Lago de montaña</figcaption></figure>' +
        '<figure data-size="small"><img alt="Valle escondido" src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900"><figcaption>Valle escondido</figcaption></figure>',
    },
    // Compact — Fewer columns for dense presentations.
    {
      id: "gallery-compact",
      title: "Compact",
      group: "Responsive" as StoryGroup,
      args: { layout: "uniform", columns: 2 },
      wide: true,
      slotHtml: galleryFigures(),
    },
    // Interactive — Lightbox with dot navigation for browsing.
    {
      id: "gallery-interactive",
      title: "Interactive",
      group: "Behavior" as StoryGroup,
      args: {
        layout: "masonry",
        columns: 3,
        navigation: "dots",
        lightbox: true,
      },
      wide: true,
      slotHtml: galleryFigures(),
    },
    // Light Theme — Same composition under the document's light theme.
    {
      id: "gallery-light",
      title: "Light Theme",
      group: "Appearance" as StoryGroup,
      args: { layout: "masonry", columns: 3 },
      wide: true,
      slotHtml: galleryFigures(),
    },
    // Dark Theme — Same composition under data-theme="dark".
    {
      id: "gallery-dark",
      title: "Dark Theme",
      group: "Appearance" as StoryGroup,
      args: { layout: "masonry", columns: 3 },
      wide: true,
      slotHtml: galleryFigures(),
    },
  ],
  tile: [],
  avatar: [
    // Automatic resolution with a valid image source.
    story("auto-photo", "Auto · photo", "Composition", {
      label: "Ana Beltrán",
      src: AVATAR_PHOTO,
      alt: "Ana Beltrán",
    }),
    // Automatic fallback when the image source fails to load.
    story("auto-fallback", "Auto · fallback", "States", {
      label: "María Fernández",
      src: AVATAR_PHOTO_MISSING,
      alt: "María Fernández",
    }),
    // Size scale shown together for quick comparison.
    {
      id: "sizes",
      title: "Sizes",
      group: "Appearance",
      args: {},
      wide: true,
      previewHtml:
        '<div style="display:flex;align-items:flex-end;gap:24px;flex-wrap:wrap;padding:8px 0">' +
        '<div style="display:grid;gap:8px;justify-items:center"><strata-avatar size="small" label="Ana Beltrán"></strata-avatar><span style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">SMALL</span></div>' +
        '<div style="display:grid;gap:8px;justify-items:center"><strata-avatar size="medium" label="Ana Beltrán"></strata-avatar><span style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">MEDIUM</span></div>' +
        '<div style="display:grid;gap:8px;justify-items:center"><strata-avatar size="large" label="Ana Beltrán"></strata-avatar><span style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary)">LARGE</span></div>' +
        "</div>",
    },
    // Explicit initials override (real contract: `initials` property).
    story("initials-override", "Initials · override", "Composition", {
      label: "Ada Lovelace",
      initials: "ADA",
      src: "",
      alt: "Ada Lovelace",
    }),
  ],
  modal: [
    story("compact-confirmation", "Compact confirmation", "Composition", {
      size: "small",
      title: "Discard changes?",
    }),
    story("long-form", "Long-form dialog", "Composition", {
      size: "large",
      title: "Terms of service",
    }),
  ],
  checkbox: [
    story("unchecked", "Unchecked", "States", { checked: false }),
    story("checked", "Checked", "States", { checked: true }),
    story("disabled", "Disabled", "States", { disabled: true }),
  ],
  switch: [
    {
      id: "states",
      title: "States",
      group: "States" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="display:flex;flex-wrap:wrap;gap:20px 28px;align-items:center">' +
        '<strata-switch label="Off"></strata-switch>' +
        '<strata-switch label="On" checked></strata-switch>' +
        '<strata-switch label="Disabled off" disabled></strata-switch>' +
        '<strata-switch label="Disabled on" checked disabled></strata-switch>' +
        '<strata-switch label="Required" required></strata-switch>' +
        "</div>",
    },
    {
      id: "with-description",
      title: "With label and description",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="display:grid;gap:18px;max-width:380px">' +
        "<div>" +
        '<strata-switch label="Notificaciones por correo" checked></strata-switch>' +
        '<p style="margin:6px 0 0 56px;font:var(--strata-type-reading-small) var(--strata-font-sans);color:var(--strata-color-text-secondary)">Recibe un aviso cuando un artículo relacionado se publique o se corrija.</p>' +
        "</div>" +
        "<div>" +
        '<strata-switch label="Resumen semanal"></strata-switch>' +
        '<p style="margin:6px 0 0 56px;font:var(--strata-type-reading-small) var(--strata-font-sans);color:var(--strata-color-text-secondary)">Un digest de los cambios editoriales de la semana. Sin notificaciones urgentes.</p>' +
        "</div>" +
        "</div>",
    },
  ],
  "auth-card": [
    // 02 — With Content: form fields in the main content region.
    {
      id: "with-content",
      title: "With Content",
      group: "Composition" as StoryGroup,
      args: {
        title: "Acceso a tu cuenta",
        description: "Introduce tus credenciales para continuar.",
      },
      previewHtml:
        '<strata-auth-card title="Acceso a tu cuenta" description="Introduce tus credenciales para continuar.">' +
        '<div slot="content">' +
        '<strata-text-field label="Correo electrónico" type="email" placeholder="correo@ejemplo.com" name="email" autocomplete="email"></strata-text-field>' +
        '<strata-text-field label="Contraseña" type="password" placeholder="Contraseña" name="password" autocomplete="current-password"></strata-text-field>' +
        "</div>" +
        '<strata-button slot="actions" variant="filled" label="Iniciar sesión" aria-label="Iniciar sesión"></strata-button>' +
        "</strata-auth-card>",
    },
    // 03 — With Auxiliary Content: complementary links below the actions.
    {
      id: "with-auxiliary",
      title: "With Auxiliary Content",
      group: "Composition" as StoryGroup,
      args: {
        title: "Bienvenido",
        description: "Accede a tu espacio de trabajo.",
      },
      previewHtml:
        '<strata-auth-card title="Bienvenido" description="Accede a tu espacio de trabajo.">' +
        '<strata-button slot="actions" variant="filled" label="Continuar" aria-label="Continuar"></strata-button>' +
        '<div slot="aux">' +
        '<a href="#" style="color:var(--strata-color-text-secondary);text-decoration:none;font:var(--strata-type-label-small) var(--strata-font-sans)">¿Olvidaste tu contraseña?</a>' +
        '<span style="margin:0 var(--strata-space-1);color:var(--strata-color-text-secondary)">·</span>' +
        '<a href="#" style="color:var(--strata-color-accent-link);text-decoration:none;font:var(--strata-type-label-small) var(--strata-font-sans)">Crear una cuenta</a>' +
        "</div>" +
        "</strata-auth-card>",
    },
    // 04 — Custom Header: consumer-provided header replaces the default title.
    {
      id: "custom-header",
      title: "Custom Header",
      group: "Composition" as StoryGroup,
      args: {},
      previewHtml:
        '<strata-auth-card description="Accede a tu espacio de trabajo.">' +
        '<div slot="header" style="display:flex;align-items:center;gap:var(--strata-space-2)">' +
        '<div style="width:28px;height:28px;border-radius:var(--strata-radius-medium);background:var(--strata-color-border-subtle)"></div>' +
        '<h1 style="margin:0;font:var(--strata-type-headline-small) var(--strata-font-serif);color:var(--strata-color-text-primary)">Mi espacio</h1>' +
        "</div>" +
        '<strata-button slot="actions" variant="filled" label="Continuar" aria-label="Continuar"></strata-button>' +
        "</strata-auth-card>",
    },
    // 05 — Secondary Action: two actions side by side.
    {
      id: "secondary-action",
      title: "Secondary Action",
      group: "Composition" as StoryGroup,
      args: {
        title: "Acceder al espacio",
        description: "Selecciona cómo deseas continuar.",
      },
      previewHtml:
        '<strata-auth-card title="Acceder al espacio" description="Selecciona cómo deseas continuar.">' +
        '<strata-button slot="actions" variant="filled" label="Continuar con correo electrónico" aria-label="Continuar con correo electrónico"></strata-button>' +
        '<strata-button slot="actions" variant="text" label="Volver" aria-label="Volver"></strata-button>' +
        "</strata-auth-card>",
    },
    // 06 — Compact: reduced vertical spacing for small surfaces.
    {
      id: "compact",
      title: "Compact",
      group: "Responsive" as StoryGroup,
      args: {},
      previewHtml:
        '<div style="width:260px;max-width:100%"><strata-auth-card style="padding:var(--strata-space-4);gap:var(--strata-space-2)" title="Iniciar sesión" description="Acceso rápido.">' +
        '<strata-button slot="actions" variant="filled" label="Entrar" aria-label="Entrar" style="width:100%"></strata-button>' +
        "</strata-auth-card></div>",
    },
    // 07 — Recovery: access recovery scenario.
    {
      id: "recovery",
      title: "Recovery",
      group: "Composition" as StoryGroup,
      args: {
        title: "Recuperar acceso",
        description: "Te ayudaremos a recuperar el acceso a tu cuenta.",
      },
      previewHtml:
        '<strata-auth-card title="Recuperar acceso" description="Te ayudaremos a recuperar el acceso a tu cuenta.">' +
        '<div slot="content">' +
        '<strata-text-field label="Correo electrónico" type="email" placeholder="correo@ejemplo.com" name="email" autocomplete="email"></strata-text-field>' +
        "</div>" +
        '<strata-button slot="actions" variant="filled" label="Enviar instrucciones" aria-label="Enviar instrucciones"></strata-button>' +
        '<div slot="aux">' +
        '<a href="#" style="color:var(--strata-color-text-secondary);text-decoration:none;font:var(--strata-type-label-small) var(--strata-font-sans)">Volver a iniciar sesión</a>' +
        "</div>" +
        "</strata-auth-card>",
    },
    // 08 — Access Denied: informational restricted-access scenario.
    {
      id: "access-denied",
      title: "Access Denied",
      group: "States" as StoryGroup,
      args: {
        title: "Acceso no disponible",
        description: "No tienes permisos para acceder a este recurso.",
      },
      previewHtml:
        '<strata-auth-card title="Acceso no disponible" description="No tienes permisos para acceder a este recurso.">' +
        '<strata-button slot="actions" variant="text" label="Volver" aria-label="Volver"></strata-button>' +
        '<div slot="aux">' +
        '<a href="#" style="color:var(--strata-color-text-secondary);text-decoration:none;font:var(--strata-type-label-small) var(--strata-font-sans)">Contactar con soporte</a>' +
        "</div>" +
        "</strata-auth-card>",
    },
  ],
};

/** Resolve a complete, deterministic story list before rendering the gallery. */
export function createStoryManifest(entry: CatalogEntry): CatalogStory[] {
  const defaultTitle = entry.id === "avatar" ? "Default · initials" : "Default";
  const stories: CatalogStory[] = [story("default", defaultTitle, "Base", {})];
  // The default horizontal presentation only differs from vertical once
  // the container is wide enough for two columns.
  if (entry.id === "description-list") stories[0].wide = true;
  // Cite's default card is a numeric citation inside a paragraph — the
  // simplest demonstration of the component. The complete article
  // demonstration lives in the featured "Article" story.
  if (entry.id === "cite") {
    stories[0].title = "Cita numérica";
    stories[0].wide = true;
    stories[0].previewHtml = citeArticle(
      '<p>La cartografía territorial andina pasó del archivo físico al documento vivo<strata-cite ref="r1"></strata-cite>. El cambio no es solo de soporte: la normativa de publicación de series<strata-cite ref="r2"></strata-cite> exige trazabilidad que los sistemas colaborativos apenas empiezan a ofrecer.</p>',
      ["r1", "r2"],
    );
  }
  // References opens on a legible bibliography, not a bare two-item list.
  if (entry.id === "references") {
    stories[0].title = "Bibliography · overview";
    stories[0].wide = true;
    stories[0].previewHtml = refsOverview();
  }
  // Hatnote opens in editorial context — the note above the article title.
  if (entry.id === "hatnote") {
    stories[0].title = "Article · disambiguation";
    stories[0].wide = true;
    stories[0].previewHtml = hatnoteContext();
  }
  // ViewerSettings is a low-frequency utility: its single quick-view story
  // must start with the popover closed so nothing floats over the gallery.
  if (entry.id === "viewer-settings") {
    stories[0].args = { ...stories[0].args, open: false };
  }
  // AuthCard default: minimal access card with a primary action.
  if (entry.id === "auth-card") {
    stories[0].title = "Default";
    stories[0].args = {
      title: "Iniciar sesión",
      description: "Accede a tu espacio de trabajo.",
    };
    stories[0].previewHtml =
      '<strata-auth-card title="Iniciar sesión" description="Accede a tu espacio de trabajo.">' +
      '<strata-button slot="actions" variant="filled" label="Continuar" aria-label="Continuar"></strata-button>' +
      "</strata-auth-card>";
  }

  const excluded = QUICK_VIEW_EXCLUDED_CONTROLS[entry.id] ?? [];
  for (const control of entry.controls) {
    if (excluded.includes(control.name)) continue;
    if (control.type === "select" && control.options?.length) {
      for (const option of control.options) {
        if (option === control.defaultValue) continue;
        stories.push(
          story(
            `${control.name}-${option}`,
            `${control.label} · ${option}`,
            /theme|color|tone|hue|variant|size|gap|align|position|fill|box|aspect|media/i.test(
              control.name,
            )
              ? "Appearance"
              : /media|icon|meta|category|image|content|slot|show/i.test(
                    control.name,
                  )
                ? "Composition"
                : /fullwidth|inline|mobile|desktop|columns/i.test(control.name)
                  ? "Responsive"
                  : "States",
            { [control.name]: option, ...(control.demoProps ?? {}) },
          ),
        );
      }
    } else if (control.type === "boolean") {
      stories.push(
        story(
          `${control.name}-${control.defaultValue ? "off" : "on"}`,
          `${control.label} · ${control.defaultValue ? "Off" : "On"}`,
          "States",
          {
            [control.name]: !Boolean(control.defaultValue),
            ...(control.demoProps ?? {}),
          },
        ),
      );
    } else if (control.type === "number") {
      const values =
        control.name === "value"
          ? [0, 50, 100]
          : /columns|desktop|mobile/i.test(control.name)
            ? [1, 2, 3, 4]
            : /heading/i.test(control.name)
              ? [1, 2, 3, 4]
              : [];
      for (const value of values) {
        stories.push(
          story(
            `${control.name}-${value}`,
            `${control.label} · ${value}`,
            "States",
            {
              [control.name]: value,
            },
          ),
        );
      }
    }
  }

  stories.push(...(curated[entry.id] ?? []));

  const spans = QUICK_VIEW_SPANS[entry.id];
  if (spans) {
    for (const item of stories) {
      const span = spans[item.id];
      if (span !== undefined) item.span = span;
    }
  }

  // Every cite/references demo is an isolated document: numbering and
  // back-links are root-global, so without a shadow scope all cards would
  // share one bibliography and every "r1" would collect the gallery's letters.
  if (entry.id === "cite" || entry.id === "references")
    for (const item of stories) item.shadowScope = true;

  // Grille's full editorial fixture is too dense for a compact thumbnail.
  // Keep the real component but use short cells so all column states remain legible.
  if (entry.id === "grille") {
    for (const item of stories) item.slotHtml = QUICK_VIEW_GRILLE;
  }

  // Keep one story per effective argument set. Preserve authored ordering.
  const seen = new Set<string>();
  return stories.filter((item) => {
    if (
      item.id !== "default" &&
      Object.entries(item.args).length > 0 &&
      Object.entries(item.args).every(
        ([name, value]) =>
          entry.controls.find((control) => control.name === name)
            ?.defaultValue === value,
      )
    )
      return false;
    const normalized = Object.fromEntries(
      Object.entries(item.args).sort(([a], [b]) => a.localeCompare(b)),
    );
    // Composition stories may intentionally share empty args (e.g. a size
    // matrix) while rendering custom markup; key them by id. Stories with the
    // same args but different markup (e.g. responsive widths) are keyed by
    // their markup length too, so they are not collapsed into one another.
    const signature =
      (item.slotHtml || item.previewHtml) &&
      Object.keys(normalized).length === 0
        ? `composition:${item.id}`
        : JSON.stringify(normalized) +
          (item.previewHtml ? `|${item.previewHtml.length}` : "");
    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
}
