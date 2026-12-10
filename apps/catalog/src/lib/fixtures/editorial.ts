import { faker } from "./seed";
import { articles } from "./articles";
import { authors } from "./authors";
import { sources } from "./sources";
export const editorialItems = articles.map((article) => ({
  ...article,
  author: authors.find((a) => a.id === article.authorId)!,
  source: sources[Number(article.id.split("-")[1]) % sources.length],
}));
export const reviewQueue = articles.slice(2).map((article, index) => ({
  id: `proposal-${index + 1}`,
  article,
  submittedBy: authors[(index + 1) % authors.length],
  submittedAt: faker.date
    .recent({ days: 14, refDate: "2026-12-09T12:00:00.000Z" })
    .toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
  comments: 1 + index * 2,
  state: index === 0 ? "Pendiente de revisión" : "Cambios solicitados",
}));
export const recentActivity = [
  "Se actualizó la referencia del procedimiento de conciliación.",
  "Se incorporó una nota técnica a la biblioteca de fuentes.",
  "Una propuesta editorial fue enviada a revisión.",
  "Se verificó la procedencia de un documento adjunto.",
];
