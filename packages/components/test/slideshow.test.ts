import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/slideshow.js";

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

function activeSlideIndex(el: El): number | null {
  const slide = el.querySelector<HTMLElement>("article[data-active]");
  if (!slide) return null;
  return Array.from(el.querySelectorAll("article")).indexOf(slide);
}

async function clickArrow(el: El, which: "previous" | "next") {
  const btn = el.shadowRoot?.querySelector<HTMLButtonElement>(
    `.arrow.${which}`,
  );
  await btn?.click();
  await el.updateComplete;
}

async function clickDot(el: El, position: number) {
  const dots = el.shadowRoot?.querySelectorAll<HTMLElement>(".dot");
  await dots?.[position]?.click();
  await el.updateComplete;
}

describe("Slideshow", () => {
  it("renders one active slide and a labelled region", async () => {
    const el = await mount(
      "strata-slideshow",
      {},
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    expect(customElements.get("strata-slideshow")).toBeTruthy();
    expect(el.shadowRoot?.querySelector('[role="region"]')).toBeTruthy();
    expect(activeSlideIndex(el)).toBe(0);
    expect(el.querySelector("article[data-active]")).toBeTruthy();
    el.remove();
  });

  it("navigates to the next slide via the next arrow", async () => {
    const el = await mount(
      "strata-slideshow",
      { animation: "fade" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const changes: Array<{ index: number; source: string }> = [];
    el.addEventListener("strata-slideshow-change", (event) => {
      const detail = (event as CustomEvent).detail;
      changes.push({ index: detail.index, source: detail.source });
    });
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(1);
    expect(changes[0].source).toBe("next");
    el.remove();
  });

  it("navigates to the previous slide via the previous arrow", async () => {
    const el = await mount(
      "strata-slideshow",
      { animation: "fade" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    await clickArrow(el, "next");
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(2);
    await clickArrow(el, "previous");
    expect(activeSlideIndex(el)).toBe(1);
    el.remove();
  });

  it("clamps at boundaries when loop is disabled", async () => {
    const el = await mount(
      "strata-slideshow",
      { animation: "fade" },
      "<article>One</article><article>Two</article>",
    );
    el.loop = false;
    await el.updateComplete;
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(1);
    const next = el.shadowRoot?.querySelector<HTMLButtonElement>(".arrow.next");
    expect(next?.disabled).toBe(true);
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(1);
    el.remove();
  });

  it("loops from last to first when loop is enabled", async () => {
    const el = await mount(
      "strata-slideshow",
      { animation: "fade" },
      "<article>One</article><article>Two</article>",
    );
    el.loop = true;
    await el.updateComplete;
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(1);
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(0);
    el.remove();
  });

  it("loops from first to last when going previous with loop enabled", async () => {
    const el = await mount(
      "strata-slideshow",
      { animation: "fade" },
      "<article>One</article><article>Two</article>",
    );
    el.loop = true;
    await el.updateComplete;
    await clickArrow(el, "previous");
    expect(activeSlideIndex(el)).toBe(1);
    el.remove();
  });

  it("shows no navigation for a single slide", async () => {
    const el = await mount("strata-slideshow", {}, "<article>One</article>");
    expect(el.shadowRoot?.querySelector(".arrow")).toBeNull();
    expect(el.shadowRoot?.querySelector(".dot")).toBeNull();
    el.remove();
  });

  it("activates a slide via a dot indicator", async () => {
    const el = await mount(
      "strata-slideshow",
      { navigation: "dots" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    await clickDot(el, 2);
    expect(activeSlideIndex(el)).toBe(2);
    const dots = el.shadowRoot?.querySelectorAll<HTMLElement>(".dot");
    expect(dots?.[2]?.hasAttribute("data-active")).toBe(true);
    el.remove();
  });

  it("renders a counter when navigation=counter", async () => {
    const el = await mount(
      "strata-slideshow",
      { navigation: "counter" },
      "<article>One</article><article>Two</article>",
    );
    const counter = el.shadowRoot?.querySelector<HTMLElement>(".counter");
    expect(counter).toBeTruthy();
    expect(counter?.textContent?.replace(/\s+/g, " ").trim()).toBe("01 / 02");
    el.remove();
  });

  it("hides navigation when navigation=none", async () => {
    const el = await mount(
      "strata-slideshow",
      { navigation: "none" },
      "<article>One</article><article>Two</article>",
    );
    expect(el.shadowRoot?.querySelector(".arrow")).toBeNull();
    expect(el.shadowRoot?.querySelector(".dot")).toBeNull();
    expect(el.shadowRoot?.querySelector(".counter")).toBeNull();
    el.remove();
  });

  it("ignores arrow keys from nested interactive controls", async () => {
    const el = await mount(
      "strata-slideshow",
      {},
      "<article><input aria-label='Search'></article><article>Two</article>",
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

  it("navigates with left/right arrow keys", async () => {
    const el = await mount(
      "strata-slideshow",
      { animation: "fade" },
      "<article>One</article><article>Two</article>",
    );
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    await el.updateComplete;
    expect(activeSlideIndex(el)).toBe(1);
    el.remove();
  });

  it("applies the aspect ratio to the section", async () => {
    const el = await mount(
      "strata-slideshow",
      { ratio: "4 / 3" },
      "<article>One</article>",
    );
    const section = el.shadowRoot?.querySelector<HTMLElement>("section");
    expect(section?.style.getPropertyValue("--ratio")).toBe("4 / 3");
    el.remove();
  });
});
