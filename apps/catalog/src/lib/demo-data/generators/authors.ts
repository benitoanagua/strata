import type { Faker } from "@faker-js/faker";
import type { DemoOrganization } from "./organizations";
import { demoSentence } from "./content";

export interface DemoAuthor {
  id: string;
  name: string;
  initials: string;
  role: string;
  /** Display name of the author's organization (resolved at build time). */
  organization: string;
  /** Reference to the organization entity — never a duplicated name. */
  organizationId: string;
  articleCount: number;
  bio: string;
}

const ROLES = [
  "Analista funcional",
  "Consultora técnica",
  "Editora de conocimiento",
  "Arquitecto de soluciones",
];

export function createAuthors(
  faker: Faker,
  {
    organizations,
    count = ROLES.length,
  }: { organizations: DemoOrganization[]; count?: number },
): DemoAuthor[] {
  return Array.from({ length: count }, (_, index) => {
    const name = `${faker.person.firstName()} ${faker.person.lastName()}`;
    const organization = organizations[index % organizations.length];
    const role = ROLES[index % ROLES.length];
    return {
      id: `author-${index + 1}`,
      name,
      initials: name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      role,
      organization: organization.name,
      organizationId: organization.id,
      articleCount: faker.number.int({ min: 8, max: 64 }),
      bio: `${role} en ${organization.name}. ${demoSentence(faker)}`,
    };
  });
}
