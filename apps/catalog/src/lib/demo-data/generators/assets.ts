import type { Faker } from "@faker-js/faker";
import type { DemoSource } from "./sources";
import { betweenDays, formatEs } from "../dates";

export interface DemoAsset {
  id: string;
  name: string;
  type: "Diagrama" | "Documento PDF" | "Captura" | "Hoja de cálculo";
  size: string;
  /** Reference of the source document this asset derives from. */
  reference: string;
  updatedAt: string;
}

const ASSETS: { name: string; type: DemoAsset["type"] }[] = [
  { name: "Flujo de conciliación de transacciones", type: "Diagrama" },
  { name: "Matriz de estados de factura", type: "Documento PDF" },
  { name: "Captura de configuración de interfaz", type: "Captura" },
  { name: "Diagrama de integración OM–INV", type: "Hoja de cálculo" },
];

export function createAssets(
  faker: Faker,
  { sources, count = 8 }: { sources: DemoSource[]; count?: number },
): DemoAsset[] {
  return Array.from({ length: count }, (_, index) => {
    const asset = ASSETS[index % ASSETS.length];
    return {
      id: `asset-${index + 1}`,
      name: asset.name,
      type: asset.type,
      size: `${(0.4 + index * 0.37).toFixed(1)} MB`,
      reference: sources[index % sources.length].reference,
      updatedAt: formatEs(betweenDays(faker, 1, 30)),
    };
  });
}
