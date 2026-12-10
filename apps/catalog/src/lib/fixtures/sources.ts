import { faker } from "./seed";
export interface DemoSource {
  id: string;
  title: string;
  kind: "Manual" | "Procedimiento" | "Registro de diagnóstico" | "Nota técnica";
  reference: string;
  status: "Confirmada" | "Provisional" | "Pendiente";
  excerpt: string;
}
const titles = [
  "Oracle E-Business Suite · Inventory User's Guide",
  "Procedimiento interno de conciliación de facturas",
  "Registro de diagnóstico de interfaz de inventario",
  "Nota técnica sobre ejecución de programas concurrentes",
  "Oracle Receivables · Transaction Workbench",
];
export const sources: DemoSource[] = titles.map((title, index) => ({
  id: `source-${index + 1}`,
  title,
  kind: (
    [
      "Manual",
      "Procedimiento",
      "Registro de diagnóstico",
      "Nota técnica",
    ] as const
  )[index % 4],
  reference: `DOC-2026-${String(index + 18).padStart(4, "0")}`,
  status: index < 2 ? "Confirmada" : index === 2 ? "Provisional" : "Pendiente",
  excerpt: faker.lorem.sentence({ min: 10, max: 18 }),
}));
