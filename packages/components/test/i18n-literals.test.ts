import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Guard: no new hardcoded UI literals may appear in component sources.
 * Visible/aria strings must come from the i18n dictionary (`this.t(...)`,
 * `strataTranslate(...)`) or from explicit host attributes/properties.
 */
const SRC = join(process.cwd(), "src");

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (path.endsWith(".ts")) yield path;
  }
}

const FORBIDDEN = [
  // aria-label="Some words" hardcoded in templates
  /aria-label="[A-Z][a-zA-Z ]+"/,
  /aria-label=\$\{"[A-Z][a-zA-Z ]+"\}/,
  // English-looking string defaults on label-ish properties
  /@property\([^)]*\)\s*(label|heading|title|placeholder|menuLabel|triggerLabel|allLabel|searchPlaceholder|replyLabel|prevLabel|nextLabel|emptyLabel|eyebrow)\s*=\s*"[A-Z][a-zA-Z ]+"/,
  // aria-label=${this.x || "English words"} fallbacks
  /\|\|\s*"[A-Z][a-zA-Z ]{3,}"/,
];

const ALLOWLIST = new Set([
  // Proper nouns and non-translatable strings
  "Logo/Logo.ts",
  // Share network names are brand labels
  "Share/Share.ts",
]);

describe("i18n literal guard", () => {
  it("no hardcoded English UI literals in element sources", () => {
    const offenders: string[] = [];
    for (const file of walk(join(SRC, "elements"))) {
      const rel = file.slice(join(SRC, "elements").length + 1);
      if ([...ALLOWLIST].some((a) => rel.endsWith(a))) continue;
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((line, i) => {
        if (FORBIDDEN.some((re) => re.test(line))) {
          offenders.push(`${rel}:${i + 1}: ${line.trim()}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });
});
