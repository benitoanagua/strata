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

  it("defaults to the default role on the shared raised surface", async () => {
    const el = await mount();
    expect(el.variant).toBe("default");
    expect(el.getAttribute("variant")).toBe("default");
    expect(surfaceCss).toContain("--strata-color-surface-raised");
    el.remove();
  });

  it("maps muted to the shared subtle surface", () => {
    expect(surfaceCss).toContain('variant="muted"');
    expect(surfaceCss).toContain("--strata-color-surface-subtle");
  });

  it("exposes only the semantic roles and keeps no private palette", () => {
    for (const removed of [
      "paper",
      "halftone-am",
      "stochastic-fm",
      "line-screen-0",
      "line-screen-45",
      "crosshatch",
      "frosted",
    ])
      expect(surfaceCss).not.toContain(removed);
    expect(surfaceCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(surfaceCss).not.toMatch(/status-(error|warning|success|info)/);
  });

  it("manages a dark theme context while ink is active", async () => {
    const el = await mount({ variant: "ink" });
    // The dark context resolves dark-theme tokens for the host subtree;
    // descendants with their own data-theme can still override it.
    expect(el.getAttribute("data-theme")).toBe("dark");
    el.variant = "default";
    await el.updateComplete;
    expect(el.hasAttribute("data-theme")).toBe(false);
    el.remove();
  });

  it("never removes an explicit consumer data-theme", async () => {
    const el = await mount({ variant: "ink", "data-theme": "light" });
    // The consumer's explicit theme wins over the managed dark context.
    expect(el.getAttribute("data-theme")).toBe("light");
    el.variant = "default";
    await el.updateComplete;
    expect(el.getAttribute("data-theme")).toBe("light");
    el.remove();
  });

  it("uses the theme-independent overlay ink for the ink surface", () => {
    // --strata-color-overlay never flips with the theme, so ink stays dark
    // in both light and dark contexts.
    expect(surfaceCss).toMatch(
      /variant="ink"\]\) \.strata-surface \{[\s\S]*?background-color:\s*var\(--strata-color-overlay\)/,
    );
    expect(surfaceCss).toMatch(
      /:host\(\[variant="ink"\]\)\s*\{[^}]*color:\s*var\(--strata-color-text-primary\)/,
    );
  });

  it("uses the shared subtle border for the outlined state", () => {
    expect(surfaceCss).toContain(":host([outlined])");
    expect(surfaceCss).toContain("--strata-color-border-subtle");
  });
});
