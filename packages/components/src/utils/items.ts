export interface ListItem {
  label: string;
  href?: string;
  disabled?: boolean;
}

/** Allow http(s), mailto, fragments and relative URLs; drop everything else. */
export function safeHref(value: unknown): string {
  if (typeof value !== "string") return "";
  const href = value.trim();
  if (!href) return "";
  // Browsers strip ASCII whitespace/control characters while parsing URL
  // schemes. Check a compact copy first so obfuscated javascript: URLs cannot
  // bypass the scheme allow-list (for example, "java\\nscript:...").
  if (/[\\u0000-\\u001f\\u007f]/.test(href)) return "";
  const compact = href.replace(/[\\u0000-\\u0020\\u007f]/g, "");
  const scheme = compact.match(/^([a-z][a-z0-9+.-]*):/i)?.[1]?.toLowerCase();
  if (scheme) {
    return ["http", "https", "mailto", "tel"].includes(scheme) ? href : "";
  }
  return href;
}

function normalize(entry: unknown): ListItem | null {
  if (typeof entry === "string") {
    const label = entry.trim();
    return label ? { label } : null;
  }
  if (entry && typeof entry === "object") {
    const e = entry as Record<string, unknown>;
    const label = String(e.label ?? e.title ?? "").trim();
    if (!label) return null;
    const href = safeHref(e.href ?? e.url);
    const item: ListItem = { label };
    if (href) item.href = href;
    if (e.disabled === true) item.disabled = true;
    return item;
  }
  return null;
}

/**
 * Accepts a JS array, a JSON array string (`[{"label","href"}]`) or the
 * pipe-delimited form used elsewhere in STRATA (`one|two|three`).
 */
export function parseItems(value: unknown): ListItem[] {
  if (Array.isArray(value))
    return value.map(normalize).filter((x): x is ListItem => x !== null);
  if (typeof value !== "string") return [];
  const raw = value.trim();
  if (!raw) return [];
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parseItems(parsed);
    } catch {
      /* fall through to pipe form */
    }
  }
  return raw
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((label) => ({ label }));
}
