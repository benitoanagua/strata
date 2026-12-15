import { describe, it, expect, vi } from "vitest";
import "../src/elements/index.ts";
import { focusRingStyles } from "../src/utils/interaction-styles.js";

async function mount(tag: string, props: Record<string, unknown> = {}) {
  const el = document.createElement(tag) as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

function nav(el: HTMLElement) {
  return el.shadowRoot?.querySelector("nav") as HTMLElement;
}

function stepButtons(el: HTMLElement) {
  return Array.from(
    el.shadowRoot?.querySelectorAll(".strata-pagination__step") ?? [],
  ) as HTMLButtonElement[];
}

function pageButtons(el: HTMLElement) {
  return Array.from(
    el.shadowRoot?.querySelectorAll(".strata-pagination__control") ?? [],
  ).filter(
    (b) => !b.classList.contains("strata-pagination__step"),
  ) as HTMLButtonElement[];
}

function pageLabels(el: HTMLElement) {
  return pageButtons(el).map((b) => b.textContent?.trim());
}

function gaps(el: HTMLElement) {
  return el.shadowRoot?.querySelectorAll(".strata-pagination__gap") ?? [];
}

describe("strata-pagination", () => {
  it("renders a labelled nav landmark with previous/next controls", async () => {
    const el = await mount("strata-pagination", { page: 1, pages: 3 });
    expect(nav(el)).toBeTruthy();
    expect(nav(el).getAttribute("aria-label")).toBe("Pagination");
    const [prev, next] = stepButtons(el);
    expect(prev.getAttribute("aria-label")).toBe("Previous");
    expect(next.getAttribute("aria-label")).toBe("Next");
    el.remove();
  });

  it("renders every page when the collection fits the window", async () => {
    const el = await mount("strata-pagination", { page: 2, pages: 7 });
    expect(pageLabels(el)).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
    expect(gaps(el)).toHaveLength(0);
    el.remove();
  });

  it("renders a single current page with disabled navigation", async () => {
    const el = await mount("strata-pagination", { page: 1, pages: 1 });
    expect(pageLabels(el)).toEqual(["1"]);
    const [prev, next] = stepButtons(el);
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(true);
    el.remove();
  });

  it("shows two pages with only next enabled on the first page", async () => {
    const el = await mount("strata-pagination", { page: 1, pages: 2 });
    expect(pageLabels(el)).toEqual(["1", "2"]);
    const [prev, next] = stepButtons(el);
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(false);
    el.remove();
  });

  it("windows large collections with ellipsis and keeps both extremes", async () => {
    const el = await mount("strata-pagination", { page: 6, pages: 12 });
    // 1 … 5 6 7 … 12 — never a truncated list that hides page 12.
    expect(pageLabels(el)).toEqual(["1", "5", "6", "7", "12"]);
    expect(gaps(el)).toHaveLength(2);
    el.remove();
  });

  it("keeps the first pages reachable from the first page", async () => {
    const el = await mount("strata-pagination", { page: 1, pages: 12 });
    expect(pageLabels(el)).toEqual(["1", "2", "12"]);
    expect(gaps(el)).toHaveLength(1);
    el.remove();
  });

  it("keeps the last pages reachable from the last page", async () => {
    const el = await mount("strata-pagination", { page: 12, pages: 12 });
    expect(pageLabels(el)).toEqual(["1", "11", "12"]);
    expect(gaps(el)).toHaveLength(1);
    const [, next] = stepButtons(el);
    expect(next.disabled).toBe(true);
    el.remove();
  });

  it("marks only the current page with aria-current", async () => {
    const el = await mount("strata-pagination", { page: 6, pages: 12 });
    const current = pageButtons(el).filter(
      (b) => b.getAttribute("aria-current") === "page",
    );
    expect(current).toHaveLength(1);
    expect(current[0].textContent?.trim()).toBe("6");
    for (const b of pageButtons(el)) {
      if (b !== current[0]) {
        expect(b.hasAttribute("aria-current")).toBe(false);
      }
    }
    el.remove();
  });

  it("clamps out-of-range values instead of breaking the window", async () => {
    const el = await mount("strata-pagination", { page: 99, pages: 10 });
    const current = pageButtons(el).filter(
      (b) => b.getAttribute("aria-current") === "page",
    );
    expect(current[0]?.textContent?.trim()).toBe("10");
    el.remove();

    const zero = await mount("strata-pagination", { page: 1, pages: 0 });
    expect(zero.shadowRoot?.querySelector("nav")).toBeNull();
    zero.remove();

    const negative = await mount("strata-pagination", {
      page: 1,
      pages: -4,
    });
    expect(negative.shadowRoot?.querySelector("nav")).toBeNull();
    negative.remove();
  });

  it("emits pagination-change exactly once per activation", async () => {
    const el = await mount("strata-pagination", { page: 5, pages: 12 });
    const changed = vi.fn();
    el.addEventListener("pagination-change", changed);

    pageButtons(el)
      .find((b) => b.textContent?.trim() === "4")!
      .click();
    await el.updateComplete;

    expect(changed).toHaveBeenCalledTimes(1);
    const detail = (changed.mock.calls[0][0] as CustomEvent).detail;
    expect(detail).toEqual({ page: 4, pages: 12 });
    expect((el as unknown as { page: number }).page).toBe(4);

    // Re-selecting the current page emits nothing.
    pageButtons(el)
      .find((b) => b.textContent?.trim() === "4")!
      .click();
    await el.updateComplete;
    expect(changed).toHaveBeenCalledTimes(1);
    el.remove();
  });

  it("uses real buttons so every control is keyboard reachable", async () => {
    const el = await mount("strata-pagination", { page: 3, pages: 9 });
    const controls = el.shadowRoot?.querySelectorAll(
      ".strata-pagination__control",
    );
    expect(controls?.length).toBeGreaterThan(0);
    for (const control of controls ?? []) {
      expect(control.tagName).toBe("BUTTON");
      expect(control.getAttribute("type")).toBe("button");
    }
    // The ellipsis is presentational only — never focusable.
    for (const gap of gaps(el)) {
      expect(gap.getAttribute("aria-hidden")).toBe("true");
      expect((gap as HTMLElement).tabIndex).toBe(-1);
    }
    el.remove();
  });

  it("navigates with the previous/next controls", async () => {
    const el = await mount("strata-pagination", { page: 2, pages: 5 });
    const changed = vi.fn();
    el.addEventListener("pagination-change", changed);
    const [prev, next] = stepButtons(el);
    next.click();
    await el.updateComplete;
    expect((changed.mock.calls[0][0] as CustomEvent).detail.page).toBe(3);
    prev.click();
    await el.updateComplete;
    expect((changed.mock.calls[1][0] as CustomEvent).detail.page).toBe(2);
    el.remove();
  });
});

describe("strata-pagination consistency", () => {
  it("composes the shared focus-ring primitive like cursor pagination", () => {
    const pagination = customElements.get(
      "strata-pagination",
    ) as typeof import("../src/elements/Pagination/Pagination.js").StrataPagination;
    const cursor = customElements.get(
      "strata-cursor-pagination",
    ) as typeof import("../src/elements/CursorPagination/CursorPagination.js").StrataCursorPagination;
    expect(pagination.styles).toContain(focusRingStyles);
    expect(cursor.styles).toContain(focusRingStyles);
  });
});

describe("strata-cursor-pagination", () => {
  it("renders both server links with rel=prev/next", async () => {
    const el = await mount("strata-cursor-pagination", {
      previousHref: "/items?cursor=abc",
      nextHref: "/items?cursor=def",
      range: "21–40",
    });
    const prev = el.shadowRoot?.querySelector('a[rel="prev"]');
    const next = el.shadowRoot?.querySelector('a[rel="next"]');
    expect(prev?.getAttribute("href")).toBe("/items?cursor=abc");
    expect(next?.getAttribute("href")).toBe("/items?cursor=def");
    el.remove();
  });

  it("renders only the next link when previousHref is absent", async () => {
    const el = await mount("strata-cursor-pagination", {
      nextHref: "/items?cursor=def",
    });
    expect(el.shadowRoot?.querySelectorAll("a")).toHaveLength(1);
    expect(el.shadowRoot?.querySelector('a[rel="next"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('a[rel="prev"]')).toBeNull();
    el.remove();
  });

  it("renders only the previous link when nextHref is absent", async () => {
    const el = await mount("strata-cursor-pagination", {
      previousHref: "/items?cursor=abc",
    });
    expect(el.shadowRoot?.querySelectorAll("a")).toHaveLength(1);
    expect(el.shadowRoot?.querySelector('a[rel="prev"]')).toBeTruthy();
    expect(el.shadowRoot?.querySelector('a[rel="next"]')).toBeNull();
    el.remove();
  });

  it("renders no links when both hrefs are absent", async () => {
    const el = await mount("strata-cursor-pagination", { range: "1–20" });
    expect(el.shadowRoot?.querySelectorAll("a")).toHaveLength(0);
    expect(el.shadowRoot?.textContent).toContain("1–20");
    el.remove();
  });

  it("rejects unsafe URLs on both sides", async () => {
    const el = await mount("strata-cursor-pagination", {
      previousHref: "javascript:alert(1)",
      nextHref: "data:text/html,<h1>x</h1>",
    });
    expect(el.shadowRoot?.querySelectorAll("a")).toHaveLength(0);
    el.remove();
  });

  it("omits the range element when range is empty", async () => {
    const el = await mount("strata-cursor-pagination", {
      nextHref: "/next",
    });
    expect(el.shadowRoot?.querySelector(".range")).toBeNull();
    el.remove();
  });

  it("keeps a labelled nav landmark and semantic links, not buttons", async () => {
    const el = await mount("strata-cursor-pagination", {
      label: "Resultados",
      nextHref: "/next",
    });
    expect(nav(el).getAttribute("aria-label")).toBe("Resultados");
    const link = el.shadowRoot?.querySelector("a");
    expect(link?.tagName).toBe("A");
    expect(el.shadowRoot?.querySelector("button")).toBeNull();
    el.remove();
  });
});
