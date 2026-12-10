import { faker } from "./seed";
import { sources } from "./sources";
export const assets = Array.from({ length: 8 }, (_, index) => ({
  id: `asset-${index + 1}`,
  name: [
    "Flujo de conciliación de transacciones",
    "Matriz de estados de factura",
    "Captura de configuración de interfaz",
    "Diagrama de integración OM–INV",
  ][index % 4],
  type: ["Diagrama", "Documento PDF", "Captura", "Hoja de cálculo"][index % 4],
  size: `${(0.4 + index * 0.37).toFixed(1)} MB`,
  reference: sources[index % sources.length].reference,
  updatedAt: faker.date
    .recent({ days: 30, refDate: "2026-12-09T12:00:00.000Z" })
    .toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
}));
