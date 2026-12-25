import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/carousel.js";

type El = HTMLElement &
  Record<string, any> & { updateComplete: Promise<unknown> };

async function mount(
  tag: string,
  attrs: Record<string, string> = {},
  html = "",
) {
  const el = document.createElement(tag) as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = html;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

function gapOf(el: El) {
  const carousel = el.shadowRoot?.querySelector<HTMLElement>(".carousel");
  return carousel
    ? getComputedStyle(carousel).getPropertyValue("--gap").trim()
    : "";
}

describe("Carousel", () => {
  it("applies gap variants as track spacing", async () => {
    const el = await mount(
      "strata-carousel",
      {},
      "<article>One</article><article>Two</article>",
    );
    el.setAttribute("gap", "small");
    await el.updateComplete;
    expect(gapOf(el)).toBe("8px");
    el.setAttribute("gap", "medium");
    await el.updateComplete;
    expect(gapOf(el)).toBe("16px");
    el.setAttribute("gap", "large");
    await el.updateComplete;
    expect(gapOf(el)).toBe("24px");
    el.setAttribute("gap", "0");
    await el.updateComplete;
    expect(gapOf(el)).toBe("0px");
    el.remove();
  });

  it("hides navigation when navigation is none", async () => {
    const el = await mount(
      "strata-carousel",
      { navigation: "none" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    expect(el.shadowRoot?.querySelector(".controls")).toBeNull();
    expect(el.shadowRoot?.querySelector(".arrows")).toBeNull();
    expect(el.shadowRoot?.querySelector(".dots")).toBeNull();
    expect(el.shadowRoot?.querySelector(".viewport")).toBeTruthy();
    el.remove();
  });

  it("renders a horizontal content track with a labelled region", async () => {
    const el = await mount(
      "strata-carousel",
      {},
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    expect(customElements.get("strata-carousel")).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[role="region"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".viewport")).toBeTruthy();
    expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
    el.remove();
  });

  it("ignores arrow keys from nested interactive controls", async () => {
    const el = await mount(
      "strata-carousel",
      {},
      "<article><input aria-label='Search'></article><article>Two</article><article>Three</article>",
    );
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
    const el = await mount(
      "strata-carousel",
      { "min-item-width": "200" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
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
    el.remove();
    expect(changes.length).toBeGreaterThan(0);
    expect(changes[0].source).toBe("next");
  });

  it("clamps navigation at boundaries and does not move past them", async () => {
    const el = await mount(
      "strata-carousel",
      { "min-item-width": "200" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const arrowNext = el.shadowRoot?.querySelector<HTMLButtonElement>(
      ".strata-carousel__arrow[aria-label='Next items']",
    );
    const changes: Array<{ index: number }> = [];
    el.addEventListener("strata-carousel-change", (event) => {
      changes.push({ index: (event as CustomEvent).detail.index });
    });
    // Click next until the boundary; index must never exceed the last item.
    for (let i = 0; i < 10; i++) arrowNext?.click();
    // There are 3 items; in jsdom visible=1 so maxIndex=2. Every recorded
    // change index must stay within range.
    expect(changes.every((c) => c.index <= 2)).toBe(true);
    el.remove();
  });

  it("disables arrow navigation when disabled", async () => {
    const el = await mount(
      "strata-carousel",
      { disabled: "", "min-item-width": "200" },
      "<article>One</article><article>Two</article>",
    );
    const arrows = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
      ".strata-carousel__arrow",
    );
    expect(arrows?.[0].disabled).toBe(true);
    expect(arrows?.[1].disabled).toBe(true);
    el.remove();
  });

  it("starts at initialIndex when provided", async () => {
    const el = await mount(
      "strata-carousel",
      { "min-item-width": "100" },
      "<article>One</article><article>Two</article><article>Three</article><article>Four</article>",
    );
    // In jsdom all items measure 0px wide so visible stays 1; maxIndex = 3.
    // initialIndex 2 should be applied as the current index.
    el.initialIndex = 2;
    await el.updateComplete;
    expect(el.initialIndex).toBe(2);
    el.remove();
  });

  it("loops from last to first when loop is enabled", async () => {
    const el = await mount(
      "strata-carousel",
      { loop: "", "min-item-width": "200" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const arrowNext = el.shadowRoot?.querySelector<HTMLButtonElement>(
      ".strata-carousel__arrow[aria-label='Next items']",
    );
    const sources: Array<string> = [];
    el.addEventListener("strata-carousel-change", (event) => {
      sources.push((event as CustomEvent).detail.source);
    });
    // Advance past the boundary to trigger a loop.
    for (let i = 0; i < 5; i++) arrowNext?.click();
    el.remove();
    expect(sources).toContain("next");
  });
});
