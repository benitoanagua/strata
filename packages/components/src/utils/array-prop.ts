/**
 * Normalizes catalog-style list props: accepts a JS array or a JSON array
 * string (`[{"title":"…"}]`). Anything else yields an empty array, so a
 * serialized control value can never crash `render`.
 */
export function arrayProp<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    const raw = value.trim();
    if (raw.startsWith("[")) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as T[];
      } catch {
        /* fall through */
      }
    }
  }
  return [];
}
