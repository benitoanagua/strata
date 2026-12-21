import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { strataComponentStyles } from "../src/elements/StrataBase.js";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src",
);
const read = (relativePath: string) =>
  fs.readFileSync(path.join(root, relativePath), "utf8");

describe("contrato de interacción global (selección y cursores)", () => {
  it("strataComponentStyles define ::selection y ::target-text con acción primaria", () => {
    const css = strataComponentStyles.cssText;
    expect(css).toContain("::selection");
    expect(css).toContain("::target-text");
    expect(css).toContain("--strata-color-action-primary");
    expect(css).toContain("--strata-color-text-primary");
  });

  it("strataComponentStyles normaliza cursores: button pointer, disabled not-allowed", () => {
    const css = strataComponentStyles.cssText;
    expect(css).toMatch(/button\s*\{\s*cursor:\s*pointer;/);
    expect(css).toContain("cursor: not-allowed");
  });

  it("global.css define selección y cursor de enlace para el light DOM", () => {
    const css = read("styles/global.css");
    expect(css).toContain("::selection");
    expect(css).toContain("::target-text");
    expect(css).toContain("cursor: pointer");
    expect(css).toContain("--strata-color-action-primary");
  });

  it("global.css define scrollbar global con tokens semánticos", () => {
    const css = read("styles/global.css");
    expect(css).toContain("::-webkit-scrollbar");
    expect(css).toContain("::-webkit-scrollbar-track");
    expect(css).toContain("::-webkit-scrollbar-thumb");
    expect(css).toContain("--strata-color-scrollbar-track");
    expect(css).toContain("--strata-color-scrollbar-thumb");
    expect(css).toContain("--strata-color-scrollbar-thumb-hover");
    expect(css).toContain("scrollbar-color");
    expect(css).toContain("scrollbar-width");
  });
});
