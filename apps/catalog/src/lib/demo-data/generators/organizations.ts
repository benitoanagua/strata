import type { Faker } from "@faker-js/faker";

export interface DemoOrganization {
  id: string;
  name: string;
  description: string;
}

/*
 * Organization names are domain labels, not random data: the knowledge
 * teams of the Strata/MamaYAWiki context stay curated. Faker selects among
 * the curated descriptions so each seeded run stays reproducible.
 */
const ORGANIZATIONS: { name: string; descriptions: string[] }[] = [
  {
    name: "Centro de conocimiento ERP",
    descriptions: [
      "Documentación funcional y técnica de Oracle EBS.",
      "Equipo responsable de la base de conocimiento funcional.",
    ],
  },
  {
    name: "Equipo de aplicaciones empresariales",
    descriptions: [
      "Integraciones, soporte y operación de aplicaciones.",
      "Coordina la operación de los sistemas empresariales.",
    ],
  },
  {
    name: "MamayaWiki · Editorial",
    descriptions: [
      "Curación, revisión y publicación de conocimiento.",
      "Responsable del flujo editorial y la trazabilidad.",
    ],
  },
  {
    name: "Plataforma de integración",
    descriptions: [
      "Diseño y mantenimiento de integraciones entre sistemas.",
      "Equipo técnico de interfaces y programas concurrentes.",
    ],
  },
];

export function createOrganizations(
  faker: Faker,
  { count = ORGANIZATIONS.length }: { count?: number } = {},
): DemoOrganization[] {
  return ORGANIZATIONS.slice(0, count).map((org, index) => ({
    id: `org-${index + 1}`,
    name: org.name,
    description: faker.helpers.arrayElement(org.descriptions),
  }));
}
