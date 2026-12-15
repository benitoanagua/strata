import type { Faker } from "@faker-js/faker";
import type { DemoAuthor } from "./authors";
import { articleSummary, demoParagraph } from "./content";
import { betweenDays, formatEs } from "../dates";

export interface DemoArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface DemoArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  authorId: string;
  updatedAt: string;
  readingMinutes: number;
  wordCount: number;
  status: "Publicado" | "En revisión" | "Borrador";
  sections: DemoArticleSection[];
}

/* Titles and categories are the editorial vocabulary of the domain. */
const ARTICLES: { title: string; category: string }[] = [
  {
    title: "Conciliación de movimientos de inventario y cuentas por cobrar",
    category: "Cuentas por cobrar",
  },
  {
    title: "Diagnóstico de interfaces entre Order Management e Inventory",
    category: "Integraciones",
  },
  {
    title: "Trazabilidad de facturas y documentos tributarios electrónicos",
    category: "Oracle EBS",
  },
  {
    title: "Regularización de transacciones sin movimiento asociado",
    category: "Cuentas por cobrar",
  },
  {
    title: "Control de versiones en procedimientos PL/SQL",
    category: "Oracle EBS",
  },
  {
    title: "Auditoría de procesos concurrentes en Oracle EBS",
    category: "Integraciones",
  },
];

const SECTIONS: {
  id: string;
  heading: string;
  paragraphs: [number, number];
}[] = [
  { id: "contexto", heading: "Contexto y alcance", paragraphs: [3, 5] },
  {
    id: "diagnostico",
    heading: "Procedimiento de diagnóstico",
    paragraphs: [4, 6],
  },
  { id: "validacion", heading: "Validación y seguimiento", paragraphs: [3, 5] },
];

export function createArticles(
  faker: Faker,
  {
    authors,
    count = ARTICLES.length,
  }: { authors: DemoAuthor[]; count?: number },
): DemoArticle[] {
  return ARTICLES.slice(0, count).map((article, index) => ({
    id: `article-${index + 1}`,
    slug: `articulo-${index + 1}`,
    title: article.title,
    summary: articleSummary(faker, article.title, article.category),
    category: article.category,
    // Round-robin keeps authors evenly represented across the collection.
    authorId: authors[index % authors.length].id,
    updatedAt: formatEs(betweenDays(faker, 1, 42)),
    readingMinutes: 5 + index * 2,
    wordCount: 650 + index * 275,
    status: index < 3 ? "Publicado" : index === 3 ? "En revisión" : "Borrador",
    sections: SECTIONS.map((section) => ({
      id: section.id,
      heading: section.heading,
      paragraphs: Array.from(
        {
          length: faker.number.int({
            min: section.paragraphs[0],
            max: section.paragraphs[1],
          }),
        },
        () => demoParagraph(faker, 2, 3),
      ),
    })),
  }));
}
