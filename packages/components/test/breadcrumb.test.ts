import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";

type Mounted = HTMLElement & { updateComplete: Promise<unknown> };

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as Mounted;
  await el.updateComplete;
  return el;
}

function flush() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** Items rendered by the `items` property fallback (shadow <ol>). */
function fallbackItems(el: Mounted) {
  return [...el.shadowRoot!.querySelectorAll("ol > li")];
}

function separators(el: Mounted) {
  return [
    ...el.shadowRoot!.querySelectorAll('ol li > span[aria-hidden="true"]'),
  ];
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-breadcrumb items property", () => {
  it("renders a single item as the current page without separators", async () => {
    const el = await mount(
      `<strata-breadcrumb items="Inicio"></strata-breadcrumb>`,
    );
    const items = fallbackItems(el);
    expect(items).toHaveLength(1);
    expect(items[0].querySelector("a")).toBeNull();
    expect(items[0].querySelector('[aria-current="page"]')?.textContent).toBe(
      "Inicio",
    );
    expect(separators(el)).toHaveLength(0);
  });

  it("renders two pipe-separated labels with exactly one separator", async () => {
    const el = await mount(
      `<strata-breadcrumb items="Inicio|Wiki"></strata-breadcrumb>`,
    );
    expect(fallbackItems(el)).toHaveLength(2);
    expect(separators(el)).toHaveLength(1);
    expect(separators(el)[0].textContent).toBe("/");
    // Pipe format carries no hrefs: everything is text.
    expect(el.shadowRoot!.querySelector("ol a")).toBeNull();
    expect(
      fallbackItems(el)[1].querySelector('[aria-current="page"]')?.textContent,
    ).toBe("Wiki");
  });

  it("renders structured items: links for hrefs, current page last", async () => {
    const el = await mount(
      `<strata-breadcrumb items='[{"label":"Inicio","href":"/"},{"label":"Biblioteca","href":"/wiki"},{"label":"Artículo"}]'></strata-breadcrumb>`,
    );
    const items = fallbackItems(el);
    expect(items).toHaveLength(3);
    expect(separators(el)).toHaveLength(2);
    const links = [...el.shadowRoot!.querySelectorAll("ol a")];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/", "/wiki"]);
    expect(links[0].textContent).toBe("Inicio");
    // The last item is never a link, even when earlier items have hrefs.
    expect(items[2].querySelector("a")).toBeNull();
    expect(items[2].querySelector('[aria-current="page"]')?.textContent).toBe(
      "Artículo",
    );
    // Middle item without href stays plain text without aria-current.
    const middle = items[1];
    expect(middle.querySelector("a")).toBeTruthy();
    expect(middle.querySelector('[aria-current="page"]')).toBeNull();
  });

  it("keeps the last item non-link even when it declares an href", async () => {
    const el = await mount(
      `<strata-breadcrumb items='[{"label":"Inicio","href":"/"},{"label":"Actual","href":"/actual"}]'></strata-breadcrumb>`,
    );
    const items = fallbackItems(el);
    expect(items[1].querySelector("a")).toBeNull();
    expect(items[1].querySelector('[aria-current="page"]')).toBeTruthy();
  });

  it("filters empty labels and never emits leading, trailing or doubled separators", async () => {
    const el = await mount(
      `<strata-breadcrumb items="  |  |Wiki|  "></strata-breadcrumb>`,
    );
    expect(fallbackItems(el)).toHaveLength(1);
    expect(separators(el)).toHaveLength(0);
    const json = await mount(
      `<strata-breadcrumb items='[{"label":""},{"label":"  "},{"label":"Wiki"}]'></strata-breadcrumb>`,
    );
    expect(fallbackItems(json)).toHaveLength(1);
    expect(separators(json)).toHaveLength(0);
  });

  it("escapes labels so markup-looking text stays text", async () => {
    const el = await mount(
      `<strata-breadcrumb items='[{"label":"<img src=x onerror=alert(1)>","href":"/"},{"label":"A & B"}]'></strata-breadcrumb>`,
    );
    const html = el.shadowRoot!.querySelector("ol")!.innerHTML;
    expect(html).not.toContain("<img");
    expect(fallbackItems(el)[1].textContent?.trim()).toBe("A & B");
  });

  it("treats path-like pipe segments as labels, not URLs", async () => {
    // The historical bug: "Inicio|/wiki" must render "/wiki" as the current
    // page label — never as a link destination.
    const el = await mount(
      `<strata-breadcrumb items="Inicio|/wiki"></strata-breadcrumb>`,
    );
    const items = fallbackItems(el);
    expect(items[1].querySelector('[aria-current="page"]')?.textContent).toBe(
      "/wiki",
    );
    expect(el.shadowRoot!.querySelectorAll("ol a")).toHaveLength(0);
  });

  it("drops unsafe href schemes instead of rendering them", async () => {
    const el = await mount(
      `<strata-breadcrumb items='[{"label":"Malo","href":"javascript:alert(1)"},{"label":"Bueno","href":"https://example.com"},{"label":"Actual"}]'></strata-breadcrumb>`,
    );
    const links = [...el.shadowRoot!.querySelectorAll("ol a")];
    // javascript: is stripped to a plain span; the safe https link survives.
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("https://example.com");
    const items = fallbackItems(el);
    expect(items[0].querySelector("a")).toBeNull();
    expect(items[2].querySelector('[aria-current="page"]')).toBeTruthy();
  });

  it("renders the nav landmark with a localizable label", async () => {
    const el = await mount(
      `<strata-breadcrumb label="Ruta" items="Inicio"></strata-breadcrumb>`,
    );
    const nav = el.shadowRoot!.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Ruta");
    expect(nav.querySelector("ol")).toBeTruthy();
  });
});

describe("strata-breadcrumb light DOM (SSR path)", () => {
  it("projects a server-rendered list and marks the last item current", async () => {
    const el = await mount(
      `<strata-breadcrumb><ol><li><a href="/">Inicio</a><span aria-hidden="true">/</span></li><li><span>Wiki</span></li></ol></strata-breadcrumb>`,
    );
    await flush();
    await el.updateComplete;
    const slot = el.shadowRoot!.querySelector("slot")!;
    const assigned = slot.assignedElements({ flatten: true });
    expect(assigned[0]?.tagName).toBe("OL");
    const last = el.querySelector("ol li:last-child span")!;
    expect(last.getAttribute("aria-current")).toBe("page");
    // Light DOM wins over the items fallback.
    expect(el.shadowRoot!.querySelector("ol > li")).toBeNull();
  });
});
