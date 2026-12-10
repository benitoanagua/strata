import { faker } from "./seed";
export interface DemoAuthor {
  id: string;
  name: string;
  initials: string;
  role: string;
  organization: string;
  articleCount: number;
  bio: string;
}
const profiles = [
  { role: "Analista funcional", organization: "Centro de conocimiento ERP" },
  {
    role: "Consultora técnica",
    organization: "Equipo de aplicaciones empresariales",
  },
  { role: "Editora de conocimiento", organization: "MamayaWiki · Editorial" },
  {
    role: "Arquitecto de soluciones",
    organization: "Plataforma de integración",
  },
];
export const authors: DemoAuthor[] = profiles.map((profile, index) => {
  const name = `${faker.person.firstName()} ${faker.person.lastName()}`;
  return {
    id: `author-${index + 1}`,
    name,
    initials: name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    role: profile.role,
    organization: profile.organization,
    articleCount: 12 + index * 17,
    bio: faker.lorem.sentence({ min: 12, max: 20 }),
  };
});
