import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/elements",
);
const read = (relativePath: string) =>
  fs.readFileSync(path.join(root, relativePath), "utf8");

// Caracteres Unicode usados como sustitutos de iconos (no contenido editorial).
const unicodeIconSubstitutes = /[✓✔✕×●○•◉◎◌]/;
const iconCaretOrArrow = />\s*[⌄›↗←→↑↓]\s*</;

// Componentes que implementan un control de selección y deben usar el
// componente oficial correspondiente en lugar de recrearlo con HTML nativo.
const nativeCheckboxPattern = /<input\s[^>]*type=["']checkbox["']/;
const nativeRadioPattern = /<input\s[^>]*type=["']radio["']/;
const nativeButtonPattern = /<button\b[^>]*type=["']submit["']/;

// Mapa de componente oficial -> patrón que detecta su duplicado nativo.
const DUPLICATE_CHECKS: Record<string, { pattern: RegExp; allow: string[] }> = {
  Checkbox: {
    pattern: nativeCheckboxPattern,
    allow: ["Checkbox/Checkbox.ts"], // el oficial implementa el control base
  },
  Radio: {
    pattern: nativeRadioPattern,
    allow: ["Radio/Radio.ts"], // el oficial implementa el control base
  },
};

describe("STRATA architectural rules — duplicate controls", () => {
  const elementDirs = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

  for (const dir of elementDirs) {
    const files = fs
      .readdirSync(path.join(root, dir))
      .filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));

    for (const file of files) {
      const relativePath = `${dir}/${file}`;
      const source = read(relativePath);

      it(`${relativePath} does not use Unicode icon substitutes`, () => {
        // Ignorar comentarios de bloque y de línea para no penalizar notas editoriales.
        const codeOnly = source
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/\/\/.*$/gm, "");
        expect(codeOnly).not.toMatch(unicodeIconSubstitutes);
        expect(codeOnly).not.toMatch(iconCaretOrArrow);
      });

      const duplicate = DUPLICATE_CHECKS[dir];
      if (duplicate) {
        it(`${relativePath} does not duplicate the official ${dir} control`, () => {
          const isAllowed = duplicate.allow.includes(relativePath);
          if (isAllowed) {
            // El componente oficial puede implementar el control base;
            // verificamos que no lo haga en otros archivos del mismo componente.
            expect(source).toMatch(duplicate.pattern);
          } else {
            expect(source).not.toMatch(duplicate.pattern);
          }
        });
      }
    }
  }
});
