import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

describe("ContentSlider", () => {
  it("registers and renders a horizontal content track", async () => {
    const el = document.createElement("strata-content-slider") as HTMLElement & { updateComplete: Promise<unknown> };
    el.innerHTML = "<article>One</article><article>Two</article><article>Three</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    expect(customElements.get("strata-content-slider")).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[role="region"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".viewport")).toBeTruthy();
    el.remove();
  });
});

describe("Slideshow", () => {
  it("registers and renders a single-slide presentation", async () => {
    const el = document.createElement("strata-slideshow") as HTMLElement & { updateComplete: Promise<unknown> };
    el.innerHTML = "<article>One</article><article>Two</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    expect(customElements.get("strata-slideshow")).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[aria-roledescription="slideshow"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".frame")).toBeTruthy();
    el.remove();
  });
});
