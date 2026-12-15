import { faker } from "./seed";
import { articles } from "./articles";
import { authors } from "./authors";
import { sources } from "./sources";
import { assets } from "./assets";

const formatDate = (value: Date) =>
  value.toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const editorialItems = articles.map((article) => ({
  ...article,
  author: authors.find((a) => a.id === article.authorId)!,
  source: sources[Number(article.id.split("-")[1]) % sources.length],
}));

export const reviewQueue = articles.slice(2).map((article, index) => ({
  id: `proposal-${index + 1}`,
  article,
  submittedBy: authors[(index + 1) % authors.length],
  submittedAt: formatDate(
    faker.date.recent({ days: 14, refDate: "2026-12-09T12:00:00.000Z" }),
  ),
  comments: 1 + index * 2,
  state: index === 0 ? "Pendiente de revisión" : "Cambios solicitados",
}));

/*
 * Editorial history for the featured article. Dates are fixed offsets before
 * the reference date so creation, review and publication stay coherent.
 */
const featured = editorialItems[0];
const reviewer = authors.find((a) => a.id !== featured.author.id)!;
export const articleTimeline = [
  {
    id: "created",
    title: "Artículo creado",
    actor: featured.author.name,
    date: "18 nov 2026",
    dateTime: "2026-11-18T10:00:00.000Z",
  },
  {
    id: "draft",
    title: "Borrador actualizado",
    actor: featured.author.name,
    date: "24 nov 2026",
    dateTime: "2026-11-24T16:30:00.000Z",
    description:
      "Se incorporaron los pasos de diagnóstico y la evidencia de validación.",
  },
  {
    id: "submitted",
    title: "Enviado a revisión",
    actor: featured.author.name,
    date: "01 dic 2026",
    dateTime: "2026-12-01T09:15:00.000Z",
  },
  {
    id: "changes",
    title: "Cambios solicitados",
    actor: reviewer.name,
    date: "04 dic 2026",
    dateTime: "2026-12-04T11:45:00.000Z",
    reason:
      "Falta contrastar la fuente principal con el registro de diagnóstico.",
  },
  {
    id: "fixed",
    title: "Correcciones aplicadas",
    actor: featured.author.name,
    date: "07 dic 2026",
    dateTime: "2026-12-07T15:00:00.000Z",
  },
  {
    id: "published",
    title: "Publicado",
    actor: reviewer.name,
    date: featured.updatedAt,
    dateTime: "2026-12-09T08:00:00.000Z",
    status: "Publicado",
  },
];

/* Provenance chain: source → contrast → derived article → attached asset. */
export const provenanceItems = [
  {
    id: "source",
    title: sources[0].title,
    kind: sources[0].kind,
    relation: "Origen",
    actor: featured.author.organization,
    date: formatDate(
      faker.date.between({
        from: "2026-10-01",
        to: "2026-11-15",
      }),
    ),
    status: sources[0].status,
  },
  {
    id: "contrast",
    title: sources[1].title,
    kind: sources[1].kind,
    relation: "Contrastado",
    actor: featured.author.organization,
    date: formatDate(
      faker.date.between({
        from: "2026-11-01",
        to: "2026-12-01",
      }),
    ),
    status: sources[1].status,
  },
  {
    id: "article",
    title: featured.title,
    kind: "Artículo",
    relation: "Derivado",
    actor: featured.author.name,
    date: featured.updatedAt,
  },
  {
    id: "asset",
    title: assets[0].name,
    kind: "Activo",
    relation: "Adjunto",
    actor: featured.author.organization,
    date: assets[0].updatedAt,
    status: "Confirmada",
  },
];

/* Server-authoritative review checklist for the featured article. */
export const reviewChecks = [
  {
    id: "provenance",
    label: "Procedencia de fuentes",
    description:
      "Cada afirmación clave remite a una fuente registrada y con estado conocido.",
    status: "passed" as const,
  },
  {
    id: "style",
    label: "Revisión ortotipográfica",
    description:
      "Términos del dominio, puntuación y estilo editorial verificados.",
    status: "passed" as const,
  },
  {
    id: "links",
    label: "Enlaces y referencias verificadas",
    description:
      "Las URLs internas y las citas documentales resuelven al recurso esperado.",
    status: "pending" as const,
    blocking: true,
  },
  {
    id: "license",
    label: "Licencia y atribución",
    description:
      "El contenido cita correctamente a autores y organismos de origen.",
    status: "passed" as const,
  },
  {
    id: "privacy",
    label: "Datos personales y confidenciales",
    description:
      "No se exponen identificadores, correos ni datos operativos reales.",
    status: "not-applicable" as const,
  },
  {
    id: "index",
    label: "Coherencia con el índice",
    description:
      "La categoría y las etiquetas propuestas coinciden con la taxonomía vigente.",
    status: "pending" as const,
  },
];

/* Activity feed derived from the same collections, so entries stay related. */
export const recentActivity = [
  `Se publicó «${featured.title}» tras la revisión editorial.`,
  `«${reviewQueue[0].submittedBy.name}» envió «${reviewQueue[0].article.title}» a revisión.`,
  `Se verificó la procedencia de «${sources[0].title}».`,
  `«${authors[1].name}» actualizó la referencia de «${articles[1].title}».`,
];
