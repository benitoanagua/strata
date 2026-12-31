import type { Faker } from "@faker-js/faker";
import type { DemoArticle } from "./articles";
import type { DemoAsset } from "./assets";
import type { DemoAuthor } from "./authors";
import type { DemoConversation } from "./conversations";
import type { DemoSource } from "./sources";
import { betweenDays, formatEs } from "../dates";

export interface EditorialItem extends DemoArticle {
  author: DemoAuthor;
  source: DemoSource;
}

export interface ReviewQueueItem {
  id: string;
  article: DemoArticle;
  submittedBy: DemoAuthor;
  submittedAt: string;
  comments: number;
  state: "Pendiente de revisión" | "Cambios solicitados";
}

export interface TimelineEvent {
  id?: string;
  title: string;
  date?: string;
  dateTime?: string;
  actor?: string;
  description?: string;
  status?: string;
  reason?: string;
}

export interface ProvenanceItem {
  id?: string;
  title: string;
  kind?: string;
  actor?: string;
  date?: string;
  dateTime?: string;
  relation?: string;
  status?: string;
  href?: string;
  hue?: "blue" | "green" | "violet" | "orange";
}

export interface ReviewCheck {
  id?: string;
  label: string;
  description?: string;
  status: "pending" | "passed" | "failed" | "not-applicable";
  blocking?: boolean;
}

const REVIEW_STATES: ReviewQueueItem["state"][] = [
  "Pendiente de revisión",
  "Cambios solicitados",
];

/*
 * The review queue only holds articles that are not yet published, and the
 * submitter is never the article's own author.
 */
export function createReviewQueue(
  faker: Faker,
  { articles, authors }: { articles: DemoArticle[]; authors: DemoAuthor[] },
): ReviewQueueItem[] {
  return articles
    .filter((article) => article.status !== "Publicado")
    .map((article, index) => {
      const candidates = authors.filter((a) => a.id !== article.authorId);
      return {
        id: `proposal-${index + 1}`,
        article,
        submittedBy: faker.helpers.arrayElement(candidates),
        submittedAt: formatEs(betweenDays(faker, 1, 14)),
        comments: faker.number.int({ min: 1, max: 6 }),
        state: REVIEW_STATES[index % REVIEW_STATES.length],
      };
    });
}

/*
 * Editorial history of the featured article. Dates are fixed narrative
 * offsets before the reference date so creation, review and publication
 * stay coherent with the article's own publication state.
 */
export function createArticleTimeline(
  featured: EditorialItem,
  reviewer: DemoAuthor,
): TimelineEvent[] {
  return [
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
      // Matches the article's own updatedAt; no fixed dateTime so the two
      // never disagree.
      date: featured.updatedAt,
      status: "Publicado",
    },
  ];
}

/* Provenance chain: source → contrast → derived article → attached asset. */
export function createProvenanceItems(
  faker: Faker,
  {
    featured,
    sources,
    assets,
  }: {
    featured: EditorialItem;
    sources: DemoSource[];
    assets: DemoAsset[];
  },
): ProvenanceItem[] {
  return [
    {
      id: "source",
      title: sources[0].title,
      kind: sources[0].kind,
      relation: "Origen",
      hue: "blue",
      actor: featured.author.organization,
      date: formatEs(betweenDays(faker, 25, 55)),
      status: sources[0].status,
    },
    {
      id: "contrast",
      title: sources[1].title,
      kind: sources[1].kind,
      relation: "Contrastado",
      hue: "green",
      actor: featured.author.organization,
      date: formatEs(betweenDays(faker, 8, 38)),
      status: sources[1].status,
    },
    {
      id: "article",
      title: featured.title,
      kind: "Artículo",
      relation: "Derivado",
      hue: "violet",
      actor: featured.author.name,
      date: featured.updatedAt,
    },
    {
      id: "asset",
      title: assets[0].name,
      kind: "Activo",
      relation: "Adjunto",
      hue: "orange",
      actor: featured.author.organization,
      date: assets[0].updatedAt,
      status: "Confirmada",
    },
  ];
}

/* Server-authoritative review checklist; statuses stay explicit. */
export function createReviewChecks(): ReviewCheck[] {
  return [
    {
      id: "provenance",
      label: "Procedencia de fuentes",
      description:
        "Cada afirmación clave remite a una fuente registrada y con estado conocido.",
      status: "passed",
    },
    {
      id: "style",
      label: "Revisión ortotipográfica",
      description:
        "Términos del dominio, puntuación y estilo editorial verificados.",
      status: "passed",
    },
    {
      id: "links",
      label: "Enlaces y referencias verificadas",
      description:
        "Las URLs internas y las citas documentales resuelven al recurso esperado.",
      status: "pending",
      blocking: true,
    },
    {
      id: "license",
      label: "Licencia y atribución",
      description:
        "El contenido cita correctamente a autores y organismos de origen.",
      status: "passed",
    },
    {
      id: "privacy",
      label: "Datos personales y confidenciales",
      description:
        "No se exponen identificadores, correos ni datos operativos reales.",
      status: "not-applicable",
    },
    {
      id: "index",
      label: "Coherencia con el índice",
      description:
        "La categoría y las etiquetas propuestas coinciden con la taxonomía vigente.",
      status: "pending",
    },
  ];
}

/* Activity feed built from the same collections, so entries stay related. */
export function createRecentActivity({
  articles,
  authors,
  sources,
  reviewQueue,
}: {
  articles: DemoArticle[];
  authors: DemoAuthor[];
  sources: DemoSource[];
  reviewQueue: ReviewQueueItem[];
}): string[] {
  const featured = articles[0];
  return [
    `Se publicó «${featured.title}» tras la revisión editorial.`,
    `«${reviewQueue[0].submittedBy.name}» envió «${reviewQueue[0].article.title}» a revisión.`,
    `Se verificó la procedencia de «${sources[0].title}».`,
    `«${authors[1].name}» actualizó la referencia de «${articles[1].title}».`,
  ];
}
