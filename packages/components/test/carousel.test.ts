import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/carousel.js";

describe("Carousel", () => {
  it("supports zero gap and normalized item counts", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      gap: string;
      desktop: number;
      mobile: number;
      updateComplete: Promise<unknown>;
    };
    el.gap = "0";
    el.desktop = 2.8;
    el.mobile = 0;
    el.innerHTML = "<article>One</article><article>Two</article>";
    document.body.appendChild(el);
    await el.updateComplete;

    const carousel = el.shadowRoot?.querySelector(".carousel") as HTMLElement;
    expect(carousel.style.getPropertyValue("--gap")).toBe("0px");
    expect(carousel.style.getPropertyValue("--desktop")).toBe("2");
    expect(carousel.style.getPropertyValue("--mobile")).toBe("1");
    expect(carousel.style.getPropertyValue("--desktop-basis")).toBe(
      "calc(50.000000% - 0.000000px)",
    );
    expect(carousel.style.getPropertyValue("--mobile-basis")).toBe("100%");

    el.remove();
  });

  it("hides every navigation control when navigation is none", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      desktop: number;
      navigation: "counter" | "dots" | "none";
      updateComplete: Promise<unknown>;
    };
    el.desktop = 1;
    el.navigation = "none";
    el.innerHTML =
      "<article>One</article><article>Two</article><article>Three</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".controls")).toBeNull();
    expect(el.shadowRoot?.querySelector(".counter")).toBeNull();
    expect(el.shadowRoot?.querySelector(".dots")).toBeNull();
    expect(el.shadowRoot?.querySelector(".arrows")).toBeNull();
    expect(el.shadowRoot?.querySelector(".viewport")).toBeTruthy();
    el.remove();
  });

  it("maps gap variants to distinct track spacing values", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      gap: string;
      updateComplete: Promise<unknown>;
    };
    document.body.appendChild(el);
    const carousel = () =>
      el.shadowRoot?.querySelector<HTMLElement>(".carousel");
    el.gap = "small";
    await el.updateComplete;
    expect(carousel()?.style.getPropertyValue("--gap")).toBe("8px");
    el.gap = "medium";
    await el.updateComplete;
    expect(carousel()?.style.getPropertyValue("--gap")).toBe("16px");
    el.gap = "large";
    await el.updateComplete;
    expect(carousel()?.style.getPropertyValue("--gap")).toBe("24px");
    el.gap = "0";
    await el.updateComplete;
    expect(carousel()?.style.getPropertyValue("--gap")).toBe("0px");
    el.remove();
  });

  it("registers and renders a horizontal content track", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.innerHTML =
      "<article>One</article><article>Two</article><article>Three</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    expect(customElements.get("strata-carousel")).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[role="region"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".viewport")).toBeTruthy();
    expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
    el.remove();
  });

  it("ignores arrow keys from nested interactive controls", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.innerHTML =
      "<article><input aria-label='Search'></article><article>Two</article><article>Three</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    const input = el.querySelector("input")!;
    const event = new KeyboardEvent("keydown", {
      key: "ArrowRight",
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    el.remove();
  });

  it("emits typed change events when navigation advances", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      desktop: number;
      updateComplete: Promise<unknown>;
    };
    el.desktop = 1;
    el.innerHTML =
      "<article>One</article><article>Two</article><article>Three</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    const changes: Array<{ index: number; source: string }> = [];
    el.addEventListener("strata-carousel-change", (event) => {
      const detail = (event as CustomEvent).detail;
      changes.push({ index: detail.index, source: detail.source });
    });
    el.shadowRoot
      ?.querySelector<HTMLButtonElement>(
        ".strata-carousel__arrow[aria-label='Next items']",
      )
      ?.click();
    expect(changes).toEqual([{ index: 1, source: "next" }]);
    el.remove();
  });
});
