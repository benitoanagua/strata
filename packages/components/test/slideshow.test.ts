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
  // Flush the slotchange so navigation controls are rendered before interacting.
  el.shadowRoot?.querySelector("slot")?.dispatchEvent(new Event("slotchange"));
  await el.updateComplete;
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
  if (which === "next") el.next();
  else el.previous();
  await el.updateComplete;
}

async function clickDot(el: El, position: number) {
  el.goTo(position, "dot");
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
      { transition: "fade", navigation: "arrows-dots" },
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
      { transition: "fade", navigation: "arrows-dots" },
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
      { transition: "fade", navigation: "arrows-dots" },
      "<article>One</article><article>Two</article>",
    );
    el.loop = false;
    await el.updateComplete;
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(1);
    const next = el.shadowRoot?.querySelector<
      HTMLElement & { disabled: boolean }
    >("strata-icon-button.nav-arrow--next");
    expect(next?.disabled).toBe(true);
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(1);
    el.remove();
  });

  it("loops from last to first when loop is enabled", async () => {
    const el = await mount(
      "strata-slideshow",
      { transition: "fade", loop: "", navigation: "arrows-dots" },
      "<article>One</article><article>Two</article>",
    );
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(1);
    await clickArrow(el, "next");
    expect(activeSlideIndex(el)).toBe(0);
    el.remove();
  });

  it("loops from first to last when going previous with loop enabled", async () => {
    const el = await mount(
      "strata-slideshow",
      { transition: "fade", loop: "", navigation: "arrows-dots" },
      "<article>One</article><article>Two</article>",
    );
    await clickArrow(el, "previous");
    expect(activeSlideIndex(el)).toBe(1);
    el.remove();
  });

  it("shows no navigation for a single slide", async () => {
    const el = await mount("strata-slideshow", {}, "<article>One</article>");
    expect(el.shadowRoot?.querySelector("strata-icon-button")).toBeNull();
    expect(el.shadowRoot?.querySelector(".progress__item")).toBeNull();
    expect(el.shadowRoot?.querySelector(".controls")).toBeNull();
    el.remove();
  });

  it("shows no navigation when navigation is none", async () => {
    const el = await mount(
      "strata-slideshow",
      { navigation: "none" },
      "<article>One</article><article>Two</article>",
    );
    expect(el.shadowRoot?.querySelector(".controls")).toBeNull();
    expect(el.shadowRoot?.querySelector(".progress__item")).toBeNull();
    el.remove();
  });

  it("activates a slide via a progress indicator", async () => {
    const el = await mount(
      "strata-slideshow",
      { navigation: "dots" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    await clickDot(el, 2);
    expect(activeSlideIndex(el)).toBe(2);
    const dots =
      el.shadowRoot?.querySelectorAll<HTMLElement>(".progress__item");
    expect(dots?.[2]?.hasAttribute("data-active")).toBe(true);
    el.remove();
  });

  it("hides progress indicators for navigation=none only", async () => {
    const el = await mount(
      "strata-slideshow",
      { navigation: "none" },
      "<article>One</article><article>Two</article>",
    );
    expect(el.shadowRoot?.querySelector(".progress__item")).toBeNull();
    el.remove();
  });

  it("renders every progress marker with a visible non-active state", async () => {
    const el = await mount(
      "strata-slideshow",
      { navigation: "dots" },
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const dots = Array.from(
      el.shadowRoot?.querySelectorAll<HTMLElement>(".progress__item") ?? [],
    );
    expect(dots).toHaveLength(3);
    expect(dots[0].hasAttribute("data-active")).toBe(true);
    expect(dots.slice(1).every((dot) => !dot.hasAttribute("data-active"))).toBe(true);
    expect(dots.slice(1).every((dot) => getComputedStyle(dot).opacity === "1")).toBe(true);
    el.remove();
  });

  it("keeps editorial slide content structured above the image layer", async () => {
    const el = await mount(
      "strata-slideshow",
      {},
      "<article><p class='slide-eyebrow'>FEATURE</p><h2 class='slide-heading'>A clear title</h2><p class='slide-description'>Readable supporting copy.</p></article><article>Two</article>",
    );
    const slide = el.querySelector("article");
    expect(slide).toBeTruthy();
    expect(slide?.querySelector(".slide-heading")?.textContent).toContain("A clear title");
    expect(slide?.querySelector(".slide-description")?.textContent).toContain("Readable supporting copy.");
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
      { transition: "fade" },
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
      { aspectRatio: "4 / 3" },
      "<article>One</article>",
    );
    const section = el.shadowRoot?.querySelector<HTMLElement>("section");
    expect(section?.style.getPropertyValue("--ratio")).toBe("4 / 3");
    el.remove();
  });

  it("falls back to the default ratio for invalid values", async () => {
    const el = await mount(
      "strata-slideshow",
      { aspectRatio: "not-a-ratio" },
      "<article>One</article>",
    );
    const section = el.shadowRoot?.querySelector<HTMLElement>("section");
    expect(section?.style.getPropertyValue("--ratio")).toBe("16 / 9");
    el.remove();
  });

  it("only the active slide is keyboard reachable", async () => {
    const el = await mount(
      "strata-slideshow",
      {},
      "<article>One</article><article>Two</article><article>Three</article>",
    );
    const slides = el.querySelectorAll("article");
    expect(slides[0].getAttribute("tabindex")).toBe("0");
    expect(slides[1].getAttribute("tabindex")).toBe("-1");
    expect(slides[2].getAttribute("tabindex")).toBe("-1");
    el.remove();
  });
});
