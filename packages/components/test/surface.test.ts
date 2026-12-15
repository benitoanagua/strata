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
    el.variant = "paper";
    await el.updateComplete;
    expect(el.getAttribute("variant")).toBe("paper");
    el.remove();
  });

  it("exposes only the paper and ink variants", () => {
    // The print-texture treatments were removed from the public API; the
    // stylesheet must not retain selectors for them.
    for (const removed of [
      "halftone-am",
      "stochastic-fm",
      "line-screen-0",
      "line-screen-45",
      "crosshatch",
      "frosted",
    ])
      expect(surfaceCss).not.toContain(removed);
    expect(surfaceCss).toContain('variant="ink"');
    expect(surfaceCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(surfaceCss).not.toMatch(/status-(error|warning|success|info)/);
  });

  it("inverts ink onto the primary ink color on host and surface", () => {
    // Slotted light-DOM content inherits color from the host, so the
    // inverse paper tone must be set on :host as well as the section.
    expect(surfaceCss).toMatch(
      /:host\(\[variant="ink"\]\)\s*\{[^}]*color:\s*var\(--strata-color-surface-raised\)/,
    );
    expect(surfaceCss).toMatch(
      /variant="ink"\]\) \.strata-surface \{[\s\S]*?background-color:\s*var\(--strata-color-text-primary\)/,
    );
  });

  it("uses the shared subtle border for the outlined state", () => {
    expect(surfaceCss).toContain(":host([outlined])");
    expect(surfaceCss).toContain("--strata-color-border-subtle");
  });
});
