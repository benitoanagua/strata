/**
 * Initials resolution for person-facing components (Avatar today).
 *
 * Contract:
 * - first letter of the first name + first letter of the last name,
 *   uppercased, at most two characters;
 * - robust against multiple whitespace, compound names, mononyms, Unicode
 *   accents and combining marks (grapheme-aware, no external libraries);
 * - an explicit `override` (the Avatar `initials` property) wins when
 *   provided, trimmed, uppercased and capped at two graphemes;
 * - `"?"` when nothing identifies the person.
 *
 * Never derive initials from an image URL — pass the person's name.
 */

const MAX_INITIALS = 2;
const IDENTIFIABLE = /[\p{L}\p{N}]/u;

/** Grapheme segmentation when the runtime provides it (ES2022 Intl). */
const SEGMENTER: Intl.Segmenter | undefined =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : undefined;

/** Split text into user-perceived characters (grapheme clusters). */
function graphemesOf(text: string): string[] {
  if (SEGMENTER) {
    return Array.from(SEGMENTER.segment(text), (part) => part.segment);
  }
  // Environments without Intl.Segmenter still get code-point granularity,
  // which keeps astral characters intact (combining marks may split).
  return Array.from(text);
}

/** First grapheme that carries identity (a letter or a digit). */
function firstIdentifiableGrapheme(word: string): string {
  for (const grapheme of graphemesOf(word)) {
    if (IDENTIFIABLE.test(grapheme)) return grapheme;
  }
  return "";
}

export function resolveInitials(name: string, override = ""): string {
  const explicit = graphemesOf(override.trim())
    .slice(0, MAX_INITIALS)
    .map((grapheme) => grapheme.toUpperCase())
    .join("");
  if (explicit) return explicit;

  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => IDENTIFIABLE.test(word));
  if (words.length === 0) return "?";

  const first = firstIdentifiableGrapheme(words[0]);
  const last =
    words.length === 1
      ? ""
      : firstIdentifiableGrapheme(words[words.length - 1]);
  return (first + last).toUpperCase() || "?";
}
