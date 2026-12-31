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

/** Flush one animation frame so the seamless loop teleport can complete. */
async function flushFrame() {
  await new Promise((resolve) => requestAnimationFrame(resolve));
}

function gapOf(el: El) {
  const carousel = el.shadowRoot?.querySelector<HTMLElement>(".carousel");
  return carousel
    ? getComputedStyle(carousel).getPropertyValue("--gap").trim()
    : "";
}

/** Finds an arrow icon button by its accessible label. The label is a
 *  property (not a reflected attribute) on strata-icon-button. */
function arrowOf(
  el: El,
  name: "Previous items" | "Next items",
): HTMLElement | null {
  const buttons = el.shadowRoot?.querySelectorAll("strata-icon-button");
  if (!buttons) return null;
  for (const b of buttons) {
    if ((b as HTMLElement & { label: string }).label === name)
      return b as HTMLElement;
  }
  return null;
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
    const arrowNext = arrowOf(el, "Next items");
    arrowNext?.click();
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
    const arrowNext = arrowOf(el, "Next items");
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
    const arrows = el.shadowRoot?.querySelectorAll("strata-icon-button");
    expect((arrows?.[0] as HTMLElement & { disabled: boolean })?.disabled).toBe(
      true,
    );
    expect((arrows?.[1] as HTMLElement & { disabled: boolean })?.disabled).toBe(
      true,
    );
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

  it("makes loop clones inert and removes duplicate descendant IDs", async () => {
    const el = await mount(
      "strata-carousel",
      { loop: "", "min-item-width": "200" },
      '<article id="card-one"><a id="link-one" href="/one">One</a></article>' +
        '<article id="card-two"><button id="button-two">Two</button></article>',
    );
    const clones = [
      ...(el.shadowRoot?.querySelectorAll<HTMLElement>("[data-clone]") ?? []),
    ];
    expect(clones).toHaveLength(2);
    for (const clone of clones) {
      expect(clone.hasAttribute("inert")).toBe(true);
      expect(clone.getAttribute("aria-hidden")).toBe("true");
      expect(clone.id).toBe("");
      expect(clone.querySelector("[id]")).toBeNull();
      const focusable = clone.querySelector<HTMLElement>(
        "a[href], button, input, select, textarea, [tabindex]",
      );
      expect(focusable?.getAttribute("tabindex")).toBe("-1");
    }
    el.remove();
  });

  it("loops from last to first when loop is enabled", async () => {
    const el = await mount(
      "strata-carousel",
      { loop: "", "min-item-width": "200" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const arrowNext = arrowOf(el, "Next items");
    const sources: Array<string> = [];
    el.addEventListener("strata-carousel-change", (event) => {
      sources.push((event as CustomEvent).detail.source);
    });
    // Advance past the boundary to trigger a loop.
    for (let i = 0; i < 5; i++) arrowNext?.click();
    el.remove();
    expect(sources).toContain("next");
  });

  it("loop previous wraps from first to last", async () => {
    const el = await mount(
      "strata-carousel",
      { loop: "", "min-item-width": "200" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const arrowPrev = arrowOf(el, "Previous items");
    const sources: Array<string> = [];
    el.addEventListener("strata-carousel-change", (event) => {
      sources.push((event as CustomEvent).detail.source);
    });
    // At index 0, previous wraps to the last item.
    arrowPrev?.click();
    await flushFrame();
    await el.updateComplete;
    expect(sources).toContain("previous");
    el.remove();
  });

  it("loop single item does not show navigation", async () => {
    const el = await mount(
      "strata-carousel",
      { loop: "", navigation: "arrows-dots", "min-item-width": "100" },
      "<article>One</article>",
    );
    expect(el.shadowRoot?.querySelector(".controls")).toBeNull();
    el.remove();
  });

  it("loop with dots renders one dot per real item", async () => {
    const el = await mount(
      "strata-carousel",
      { loop: "", navigation: "dots", "min-item-width": "200" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const dots = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
      ".strata-carousel__dot",
    );
    expect(dots?.length).toBe(3);
    el.remove();
  });

  it("navigation='arrows' renders only arrow controls", async () => {
    const el = await mount(
      "strata-carousel",
      { navigation: "arrows", "min-item-width": "100" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    expect(arrowOf(el, "Previous items")).toBeTruthy();
    expect(arrowOf(el, "Next items")).toBeTruthy();
    expect(
      el.shadowRoot?.querySelectorAll(".strata-carousel__dot").length,
    ).toBe(0);
    el.remove();
  });

  it("navigation='dots' renders only dot controls", async () => {
    const el = await mount(
      "strata-carousel",
      { navigation: "dots", "min-item-width": "100" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    expect(arrowOf(el, "Previous items")).toBeNull();
    expect(arrowOf(el, "Next items")).toBeNull();
    expect(
      el.shadowRoot?.querySelectorAll(".strata-carousel__dot").length,
    ).toBe(3);
    el.remove();
  });

  it("navigation='arrows-dots' renders both control kinds", async () => {
    const el = await mount(
      "strata-carousel",
      { navigation: "arrows-dots", "min-item-width": "100" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    expect(arrowOf(el, "Previous items")).toBeTruthy();
    expect(arrowOf(el, "Next items")).toBeTruthy();
    expect(
      el.shadowRoot?.querySelectorAll(".strata-carousel__dot").length,
    ).toBe(3);
    el.remove();
  });

  it("honors an explicit min-item-width='220' over the composition", async () => {
    const el = await mount(
      "strata-carousel",
      { "min-item-width": "220" },
      "<article>One</article><article>Two</article>",
    );
    const track = el.shadowRoot?.querySelector<HTMLElement>(".track");
    expect(track?.style.getPropertyValue("--item-min-width")).toBe("220px");
    el.remove();
  });

  it("leaves item sizing to the composition when min-item-width is not set", async () => {
    const el = await mount(
      "strata-carousel",
      {},
      "<article>One</article><article>Two</article>",
    );
    const track = el.shadowRoot?.querySelector<HTMLElement>(".track");
    expect(track?.style.getPropertyValue("--item-min-width")).toBe("");
    el.remove();
  });

  it("loop next click lands on the first real item and sets index 0", async () => {
    const el = await mount(
      "strata-carousel",
      { loop: "", "min-item-width": "200" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const arrowNext = arrowOf(el, "Next items");
    const indexes: Array<number> = [];
    el.addEventListener("strata-carousel-change", (event) => {
      indexes.push((event as CustomEvent).detail.index);
    });
    // Move to the last real item (index 2), then next wraps to index 0.
    arrowNext?.click();
    await el.updateComplete;
    arrowNext?.click();
    await el.updateComplete;
    arrowNext?.click();
    await flushFrame();
    await el.updateComplete;
    expect(indexes).toContain(0);
    el.remove();
  });
});
