import { faker } from "./seed";
import { authors } from "./authors";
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
  sections: { id: string; heading: string; paragraphs: string[] }[];
}
const subjects = [
  "Conciliación de movimientos de inventario y cuentas por cobrar",
  "Diagnóstico de interfaces entre Order Management e Inventory",
  "Trazabilidad de facturas y documentos tributarios electrónicos",
  "Regularización de transacciones sin movimiento asociado",
  "Control de versiones en procedimientos PL/SQL",
  "Auditoría de procesos concurrentes en Oracle EBS",
];
const categories = [
  "Oracle EBS",
  "Integraciones",
  "Cuentas por cobrar",
  "Inventario",
];
export const articles: DemoArticle[] = subjects.map((title, index) => ({
  id: `article-${index + 1}`,
  slug: `articulo-${index + 1}`,
  title,
  summary: faker.lorem.paragraph({ min: 2, max: 3 }),
  category: categories[index % categories.length],
  authorId: authors[index % authors.length].id,
  updatedAt: faker.date
    .recent({ days: 42, refDate: "2026-12-09T12:00:00.000Z" })
    .toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
  readingMinutes: 5 + index * 2,
  wordCount: 650 + index * 275,
  status: index < 3 ? "Publicado" : index === 3 ? "En revisión" : "Borrador",
  sections: [
    {
      id: "contexto",
      heading: "Contexto y alcance",
      paragraphs: [
        faker.lorem.paragraph({ min: 3, max: 5 }),
        faker.lorem.paragraph({ min: 2, max: 4 }),
      ],
    },
    {
      id: "diagnostico",
      heading: "Procedimiento de diagnóstico",
      paragraphs: [
        faker.lorem.paragraph({ min: 4, max: 6 }),
        faker.lorem.paragraph({ min: 3, max: 5 }),
      ],
    },
    {
      id: "validacion",
      heading: "Validación y seguimiento",
      paragraphs: [faker.lorem.paragraph({ min: 3, max: 5 })],
    },
  ],
}));
