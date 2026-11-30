import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

describe("Carousel", () => {
  it("supports zero gap and normalized item counts", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      gap: string;
      desktop: number;
      mobile: number;
      updateComplete: Promise<unknown>;
    };
    el.gap = "none";
    el.desktop = 2.8;
    el.mobile = 0;
    el.innerHTML = "<article>One</article><article>Two</article>";
    document.body.appendChild(el);
    await el.updateComplete;

    const carousel = el.shadowRoot?.querySelector(".carousel") as HTMLElement;
    expect(carousel.style.getPropertyValue("--gap")).toBe("0px");
    expect(carousel.style.getPropertyValue("--desktop")).toBe("2");
    expect(carousel.style.getPropertyValue("--mobile")).toBe("1");

    const styles = [...(el.shadowRoot?.querySelectorAll("style") ?? [])]
      .map((style) => style.textContent ?? "")
      .join("\\n");
    expect(styles).toContain("@container strata-carousel (max-width: 719px)");
    el.remove();
  });

  it("registers and renders a horizontal content track", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & { updateComplete: Promise<unknown> };
    el.innerHTML = "<article>One</article><article>Two</article><article>Three</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    expect(customElements.get("strata-carousel")).toBeTruthy();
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
