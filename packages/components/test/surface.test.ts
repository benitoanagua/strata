import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import { StrataSurface } from "../src/elements/Surface/Surface.js";

const surfaceCss =
  (StrataSurface.styles as unknown as { cssText: string }).cssText ?? "";

async function mount(attrs: Record<string, string> = {}) {
  const el = document.createElement("strata-surface") as StrataSurface & {
    updateComplete: Promise<unknown>;
  };
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

describe("strata-surface", () => {
  it("renders a section container with slotted content", async () => {
    const el = await mount();
    el.innerHTML = "<p>body</p>";
    await el.updateComplete;
    const section = el.shadowRoot?.querySelector("section.strata-surface");
    expect(section).not.toBeNull();
    expect(section?.querySelector("slot")).not.toBeNull();
    el.remove();
  });

  it("defaults to the paper variant on the shared raised surface", async () => {
    const el = await mount();
    expect(el.variant).toBe("paper");
    expect(el.getAttribute("variant")).toBe("paper");
    expect(surfaceCss).toContain("--strata-color-surface-raised");
    el.remove();
  });

  it("reflects variant and outlined attributes", async () => {
    const el = await mount({ variant: "ink", outlined: "" });
    expect(el.getAttribute("variant")).toBe("ink");
    expect(el.hasAttribute("outlined")).toBe(true);
    el.variant = "crosshatch";
    await el.updateComplete;
    expect(el.getAttribute("variant")).toBe("crosshatch");
    el.remove();
  });

  it("keeps every print treatment on shared tokens without a private palette", () => {
    // Decorative textures must derive from the central ink/surface vars —
    // no hex literals or status colors may leak into the stylesheet.
    expect(surfaceCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(surfaceCss).not.toMatch(/status-(error|warning|success|info)/);
    for (const variant of [
      "halftone-am",
      "stochastic-fm",
      "line-screen-0",
      "line-screen-45",
      "crosshatch",
      "frosted",
    ])
      expect(surfaceCss).toContain(`variant="${variant}"`);
    expect(surfaceCss).toContain("--strata-color-text-primary");
    expect(surfaceCss).toContain("--strata-color-surface-raised");
  });

  it("inverts ink onto the primary ink color", () => {
    expect(surfaceCss).toContain('variant="ink"');
    expect(surfaceCss).toMatch(
      /variant="ink"[\s\S]*?background-color:\s*var\(--strata-color-text-primary\)/,
    );
    expect(surfaceCss).toMatch(
      /variant="ink"[\s\S]*?color:\s*var\(--strata-color-surface-raised\)/,
    );
  });

  it("uses the shared subtle border for the outlined state", () => {
    expect(surfaceCss).toContain(":host([outlined])");
    expect(surfaceCss).toContain("--strata-color-border-subtle");
  });
});
