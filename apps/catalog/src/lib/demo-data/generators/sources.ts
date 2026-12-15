import type { Faker } from "@faker-js/faker";
import { demoParagraph } from "./content";

export interface DemoSource {
  id: string;
  title: string;
  kind: "Manual" | "Procedimiento" | "Registro de diagnóstico" | "Nota técnica";
  reference: string;
  status: "Confirmada" | "Provisional" | "Pendiente";
  excerpt: string;
}

/* Documentary titles stay curated: they are the references real demos cite. */
const SOURCES: { title: string; kind: DemoSource["kind"] }[] = [
  {
    title: "Oracle E-Business Suite · Inventory User's Guide",
    kind: "Manual",
  },
  {
    title: "Procedimiento interno de conciliación de facturas",
    kind: "Procedimiento",
  },
  {
    title: "Registro de diagnóstico de interfaz de inventario",
    kind: "Registro de diagnóstico",
  },
  {
    title: "Nota técnica sobre ejecución de programas concurrentes",
    kind: "Nota técnica",
  },
  {
    title: "Oracle Receivables · Transaction Workbench",
    kind: "Manual",
  },
];

const STATUSES: DemoSource["status"][] = [
  "Confirmada",
  "Confirmada",
  "Provisional",
  "Pendiente",
  "Pendiente",
];

export function createSources(
  faker: Faker,
  { count = SOURCES.length }: { count?: number } = {},
): DemoSource[] {
  return SOURCES.slice(0, count).map((source, index) => ({
    id: `source-${index + 1}`,
    title: source.title,
    kind: source.kind,
    reference: `DOC-2026-${String(index + 18).padStart(4, "0")}`,
    status: STATUSES[index % STATUSES.length] ?? "Confirmada",
    excerpt: demoParagraph(faker, 1, 2),
  }));
}
