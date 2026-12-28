import type { Faker } from "@faker-js/faker";
import type { DemoArticle } from "./articles";
import type { DemoAuthor } from "./authors";
import { betweenDays, formatEs } from "../dates";

export interface DemoProposal {
  id: string;
  title: string;
  category: string;
  authorId: string;
  author: DemoAuthor;
  article?: DemoArticle;
  state: "Borrador" | "Pendiente" | "En revisión" | "Aprobada" | "Rechazada";
  priority: "Baja" | "Media" | "Alta";
  comments: number;
  submittedAt: string;
  updatedAt: string;
  summary: string;
}

const PROPOSAL_TITLES: { title: string; category: string }[] = [
  {
    title: "Procedimiento de conciliación de inventario",
    category: "Cuentas por cobrar",
  },
  {
    title: "Integración de interfaces Order Management",
    category: "Integraciones",
  },
  {
    title: "Trazabilidad de facturas electrónicas",
    category: "Oracle EBS",
  },
  {
    title: "Regularización de transacciones huérfanas",
    category: "Cuentas por cobrar",
  },
  {
    title: "Control de versiones PL/SQL",
    category: "Oracle EBS",
  },
  {
    title: "Auditoría de procesos concurrentes",
    category: "Integraciones",
  },
  {
    title: "Migración de registros de diagnóstico",
    category: "Oracle EBS",
  },
  {
    title: "Política de retención de documentos",
    category: "Gestión documental",
  },
];

const PROPOSAL_STATES: DemoProposal["state"][] = [
  "Borrador",
  "Pendiente",
  "En revisión",
  "Aprobada",
  "Rechazada",
];

const PROPOSAL_PRIORITIES: DemoProposal["priority"][] = [
  "Baja",
  "Media",
  "Alta",
];

export function createProposals(
  faker: Faker,
  {
    authors,
    articles,
    count = PROPOSAL_TITLES.length,
  }: { authors: DemoAuthor[]; articles?: DemoArticle[]; count?: number },
): DemoProposal[] {
  return Array.from({ length: count }, (_, index) => {
    const proposal = PROPOSAL_TITLES[index % PROPOSAL_TITLES.length];
    const author = authors[index % authors.length];
    const state = PROPOSAL_STATES[index % PROPOSAL_STATES.length];
    const priority = PROPOSAL_PRIORITIES[index % PROPOSAL_PRIORITIES.length];
    const linkedArticle =
      articles && state === "Aprobada"
        ? articles[index % articles.length]
        : undefined;
    return {
      id: `proposal-${index + 1}`,
      title: proposal.title,
      category: proposal.category,
      authorId: author.id,
      author,
      article: linkedArticle,
      state,
      priority,
      comments: faker.number.int({ min: 0, max: 8 }),
      submittedAt: formatEs(betweenDays(faker, 1, 30)),
      updatedAt: formatEs(betweenDays(faker, 1, 14)),
      summary: `Propuesta editorial para ${proposal.title.toLowerCase()} dentro de ${proposal.category}.`,
    };
  });
}
