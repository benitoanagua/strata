import type { Faker } from "@faker-js/faker";

/*
 * Curated Spanish editorial sentences for demo bodies, excerpts and bios.
 * Domain copy stays explicit; Faker only selects and combines, so demos
 * never degrade into lorem ipsum.
 */
const SENTENCES = [
  "La trazabilidad de cada intervención permite reconstruir el origen y el resultado de la operación.",
  "Antes de modificar datos, registra el identificador de la transacción, la organización operativa y el estado del proceso.",
  "La evidencia debe permitir que otra persona reproduzca el análisis sin conocer el contexto previo.",
  "Separa siempre lo observado en el sistema de la hipótesis que lo explica.",
  "Un procedimiento verificable incluye los prerrequisitos, los pasos ordenados y los criterios de cierre.",
  "Cuando el resultado no coincide con lo esperado, documenta el estado intermedio antes de reintentar.",
  "La revisión editorial contrasta cada afirmación clave con una fuente registrada.",
  "Las referencias documentales deben conservar su identificador, su estado de validación y su fecha de consulta.",
  "El historial conserva quién realizó cada cambio, cuándo y con qué motivo.",
  "Un buen resumen técnico responde qué cambió, por qué y qué debe verificarse después.",
  "Los datos de demostración de este catálogo son sintéticos y no representan registros operativos.",
  "La concisión no sustituye a la precisión: cada paso debe ser ejecutable por quien lo lee.",
  "Si una fuente queda en estado provisional, el artículo debe indicarlo junto a la afirmación afectada.",
  "La validación posterior confirma que el ajuste produjo el efecto esperado en el siguiente ciclo.",
];

/** One curated editorial sentence, picked deterministically by the seed. */
export function demoSentence(faker: Faker): string {
  return faker.helpers.arrayElement(SENTENCES);
}

/** A short paragraph of 1–4 curated sentences. */
export function demoParagraph(faker: Faker, min = 1, max = 4): string {
  const count = faker.number.int({ min, max });
  return faker.helpers.arrayElements(SENTENCES, count).join(" ");
}

const SUMMARY_FRAMES = [
  (title: string, category: string) =>
    `Guía operativa de ${lowerFirst(title)} dentro de ${category}.`,
  (title: string) =>
    `Documenta ${lowerFirst(title)} con pasos de diagnóstico, evidencia requerida y criterios de cierre.`,
  (title: string, category: string) =>
    `Procedimiento verificable de ${lowerFirst(title)} para el equipo de ${category}.`,
];

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** Topical deck for an article, built from its own title and category. */
export function articleSummary(
  faker: Faker,
  title: string,
  category: string,
): string {
  return faker.helpers.arrayElement(SUMMARY_FRAMES)(title, category);
}
