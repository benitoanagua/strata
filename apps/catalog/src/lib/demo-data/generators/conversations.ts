import type { Faker } from "@faker-js/faker";
import type { DemoAuthor } from "./authors";

export interface DemoConversation {
  id: string;
  author: DemoAuthor;
  date: string;
  body: string;
}

/* Comment bodies are curated editorial copy, not generated filler. */
const BODIES = [
  "La separación entre evidencia observada e hipótesis de diagnóstico ayuda a que otra persona pueda reproducir el análisis.",
  "Conviene incluir el identificador de organización y la fecha de consulta en cada extracto utilizado como fuente.",
  "Añadí una nota sobre la validación posterior para que el procedimiento no termine únicamente con la ejecución del ajuste.",
  "El estado provisional de la fuente debería verse junto a la afirmación que la utiliza, no solo en la lista de referencias.",
  "Revisé la redacción del paso de cierre: ahora indica explícitamente qué evidencia debe adjuntarse.",
];

const DATES = ["hace 2 h", "hace 45 min", "hace 10 min"];

export function createConversations(
  faker: Faker,
  { authors, count = 3 }: { authors: DemoAuthor[]; count?: number },
): DemoConversation[] {
  // Unique picks keep a short thread from repeating authors or bodies.
  const pickedAuthors = faker.helpers.arrayElements(
    authors,
    Math.min(count, authors.length),
  );
  const pickedBodies = faker.helpers.arrayElements(
    BODIES,
    Math.min(count, BODIES.length),
  );
  return Array.from({ length: count }, (_, index) => ({
    id: `comment-${index + 1}`,
    author: pickedAuthors[index % pickedAuthors.length],
    date: DATES[index % DATES.length],
    body: pickedBodies[index % pickedBodies.length],
  }));
}
