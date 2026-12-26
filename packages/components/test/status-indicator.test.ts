import { describe, expect, it } from "vitest";
import { statusIndicatorStyles } from "../src/utils/status-indicator-styles.js";

const css = statusIndicatorStyles.cssText;

describe("strata-status-indicator primitive", () => {
  it("is a single shared style fragment, not a component", () => {
    // One implementation consumed via the styles array — no element, no
    // JS, no duplicated per-component geometry.
    expect(css).toContain(".strata-status-indicator");
    expect(css).not.toContain("@customElement");
    expect(css).not.toMatch(/url\(|<svg|iconify|carbon:/i);
  });

  it("defines exactly the four semantic geometries", () => {
    expect(css).toContain('[data-status="warning"]');
    expect(css).toContain('[data-status="error"]');
    expect(css).toContain('[data-status="success"]');
    expect(css).toContain('[data-status="info"]');
    // Triángulo y rombo por clip-path; las siluetas quedan inscritas en la
    // misma caja, por lo que las dimensiones ópticas son idénticas.
    expect(css).toContain("clip-path: polygon(50% 0%, 100% 100%, 0% 100%)");
    expect(css).toContain(
      "clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
    );
    expect(css).toContain("border-radius: 50%");
    expect(css).toContain("border-radius: var(--strata-radius-small)");
    // Sin transforms: la rotación rompería la caja y el centrado óptico.
    expect(css).not.toContain("rotate(");
  });

  it("sizes every state identically through one token-driven variable", () => {
    expect(css).toContain("--strata-status-indicator-size");
    expect(css).toContain("aspect-ratio: 1 / 1");
    expect(css).toContain("flex: none");
  });

  it("inherits color so each context supplies its semantic ink", () => {
    // currentColor deja que el fondo sólido del badge (on-solid ink), los
    // acentos de superficie o el texto primario tiñan el indicador sin
    // duplicar lógica cromática ni hardcodear colores.
    expect(css).toContain("background: currentColor");
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/status-(warning|error|success|info)-/);
  });
});
