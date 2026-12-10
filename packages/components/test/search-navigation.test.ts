import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

describe("Search navigation components", () => {
  it("registers cursor pagination", () => {
    expect(customElements.get("strata-cursor-pagination")).toBeTruthy();
  });

  it("renders only server-provided cursor links and range", async () => {
    const el = document.createElement("strata-cursor-pagination") as any;
    el.previousHref = "/search?cursor=before";
    el.nextHref = "/search?cursor=after";
    el.range = "21–40";
    document.body.append(el);
    await el.updateComplete;
    expect(
      el.shadowRoot.querySelector('a[rel="prev"]')?.getAttribute("href"),
    ).toBe("/search?cursor=before");
    expect(
      el.shadowRoot.querySelector('a[rel="next"]')?.getAttribute("href"),
    ).toBe("/search?cursor=after");
    expect(el.shadowRoot.textContent).toContain("21–40");
    el.remove();
  });

  it("rejects unsafe cursor URLs and supports one-sided navigation", async () => {
    const el = document.createElement("strata-cursor-pagination") as any;
    el.previousHref = "javascript:alert(1)";
    el.nextHref = "/next";
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelectorAll("a")).toHaveLength(1);
    expect(el.shadowRoot.querySelector('a[rel="next"]')).toBeTruthy();
    el.remove();
  });

  it("highlights matching text without interpreting markup", async () => {
    const el = document.createElement("strata-entry") as any;
    el.heading = "Resultados de <img onerror=alert(1)> Bolivia";
    el.excerpt = "Bolivia y sus regiones";
    el.highlight = "Bolivia";
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelectorAll("mark")).toHaveLength(2);
    expect(el.shadowRoot.querySelector("img")).toBeNull();
    expect(el.shadowRoot.textContent).toContain("<img onerror=alert(1)>");
    el.remove();
  });

  it("does not change Entry output when highlight is empty", async () => {
    const el = document.createElement("strata-entry") as any;
    el.heading = "Título simple";
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("mark")).toBeNull();
    expect(el.shadowRoot.textContent).toContain("Título simple");
    el.remove();
  });
});
