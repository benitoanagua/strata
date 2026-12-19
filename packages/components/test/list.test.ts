import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  await el.updateComplete;
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return el;
}

const ITEM = `
  <strata-list-item title="Artículo publicado" description="Ana Beltrán" meta="19 dic">
    <span slot="leading">L</span>
    <strata-badge slot="trailing" label="Publicado"></strata-badge>
    <button slot="actions" type="button">Editar</button>
  </strata-list-item>`;

describe("strata-list", () => {
  it("renders a labelled role=list container", async () => {
    const el = await mount(`
      <strata-list label="Documentos"><strata-list-item title="Uno"></strata-list-item></strata-list>
    `);
    const list = el.shadowRoot?.querySelector('[role="list"]');
    expect(list).toBeTruthy();
    expect(list?.getAttribute("aria-label")).toBe("Documentos");
    expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
  });

  it("falls back to the translated default label", async () => {
    const el = await mount(
      `<strata-list><strata-list-item></strata-list-item></strata-list>`,
    );
    const list = el.shadowRoot?.querySelector('[role="list"]');
    expect(list?.getAttribute("aria-label")).toBe("List");
  });
});

describe("strata-list-item", () => {
  it("renders role=listitem with property fallbacks in the content region", async () => {
    const el = await mount(`<strata-list>${ITEM}</strata-list>`);
    const item = el.querySelector("strata-list-item")!;
    await (item as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    const row = item.shadowRoot?.querySelector('[role="listitem"]');
    expect(row).toBeTruthy();
    const content = item.shadowRoot?.querySelector(".content");
    expect(content?.textContent).toContain("Artículo publicado");
    expect(content?.textContent).toContain("Ana Beltrán");
    expect(content?.textContent).toContain("19 dic");
    // Light DOM stays untouched for SSR.
    expect(item.querySelector('[slot="title"]')).toBeNull();
    expect(item.querySelector("strata-badge")).toBeTruthy();
  });

  it("prefers named slots over property fallbacks", async () => {
    const el = await mount(`
      <strata-list-item title="Prop title"><span slot="title">Slot title</span></strata-list-item>
    `);
    await (el as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    const slots = [...el.shadowRoot!.querySelectorAll("slot")];
    const titleSlot = slots.find((s) => s.getAttribute("name") === "title")!;
    expect(titleSlot.assignedElements()).toHaveLength(1);
  });

  it("shows region wrappers only when their slot has content", async () => {
    const el = await mount(`
      <strata-list-item>
        <span slot="leading">L</span>
        <i slot="trailing"></i>
      </strata-list-item>
    `);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const region = (name: string) =>
      el.shadowRoot?.querySelector(`.region.${name}`) as HTMLElement;
    expect(region("leading").hasAttribute("hidden")).toBe(false);
    expect(region("trailing").hasAttribute("hidden")).toBe(false);
    expect(region("actions").hasAttribute("hidden")).toBe(true);
  });

  it("hides empty regions entirely", async () => {
    const el = await mount(
      `<strata-list-item title="Solo"></strata-list-item>`,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    const row = el.shadowRoot?.querySelector(".row")!;
    // Only the content region participates: no phantom flex gaps.
    expect(row.querySelectorAll(".region:not([hidden])")).toHaveLength(0);
  });

  it("renders the content as a native link when href is set", async () => {
    const el = await mount(
      `<strata-list-item href="/docs/guide" title="Guía"></strata-list-item>`,
    );
    const link = el.shadowRoot?.querySelector("a.link");
    expect(link?.getAttribute("href")).toBe("/docs/guide");
    // Title/description live inside the link; regions stay outside it.
    expect(link?.querySelector(".content")).toBeTruthy();
    expect(link?.querySelector('[name="leading"]')).toBeNull();
  });

  it("keeps actions outside the link so they cannot trigger navigation", async () => {
    const el = await mount(`
      <strata-list-item href="#doc">
        <span slot="title">Doc</span>
        <button slot="actions" type="button">Eliminar</button>
      </strata-list-item>
    `);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const link = el.shadowRoot?.querySelector("a.link")!;
    const actions = el.shadowRoot?.querySelector(".region.actions")!;
    expect(link.contains(actions)).toBe(false);
    expect(actions.querySelector('[name="actions"]')).toBeTruthy();
  });

  it("suppresses the link when disabled", async () => {
    const el = await mount(
      `<strata-list-item href="/x" disabled title="Off"></strata-list-item>`,
    );
    expect(el.shadowRoot?.querySelector("a.link")).toBeNull();
    expect(el.shadowRoot?.querySelector(".content")).toBeTruthy();
    expect(el.hasAttribute("disabled")).toBe(true);
  });

  it("marks selected rows with aria-current", async () => {
    const el = await mount(
      `<strata-list-item selected title="Actual"></strata-list-item>`,
    );
    expect(
      el.shadowRoot
        ?.querySelector('[role="listitem"]')
        ?.getAttribute("aria-current"),
    ).toBe("true");
  });

  it("sanitizes unsafe href values", async () => {
    const el = await mount(
      `<strata-list-item href="javascript:alert(1)" title="X"></strata-list-item>`,
    );
    expect(el.shadowRoot?.querySelector("a.link")).toBeNull();
  });

  it("consumes the title attribute so no native tooltip appears", async () => {
    const el = await mount(
      `<strata-list-item title="Artículo publicado"></strata-list-item>`,
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(el.hasAttribute("title")).toBe(false);
    // The property value survives attribute removal.
    expect(el.shadowRoot?.querySelector(".content")?.textContent).toContain(
      "Artículo publicado",
    );
  });

  it("wraps the highlight term in mark inside prop-rendered text", async () => {
    const el = await mount(
      `<strata-list-item title="Guía de fiscalización" highlight="fiscalización"></strata-list-item>`,
    );
    const mark = el.shadowRoot?.querySelector(".content mark");
    expect(mark?.textContent).toBe("fiscalización");
  });
});

describe("strata-list ordering and position", () => {
  it("exposes aria-posinset/aria-setsize on rows inside a list", async () => {
    const el = await mount(`
      <strata-list>
        <strata-list-item title="Uno"></strata-list-item>
        <strata-list-item title="Dos"></strata-list-item>
        <strata-list-item title="Tres"></strata-list-item>
      </strata-list>
    `);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const rows = [...el.querySelectorAll("strata-list-item")].map((item) =>
      item.shadowRoot?.querySelector('[role="listitem"]'),
    );
    expect(rows[0]?.getAttribute("aria-posinset")).toBe("1");
    expect(rows[1]?.getAttribute("aria-posinset")).toBe("2");
    expect(rows[2]?.getAttribute("aria-setsize")).toBe("3");
    expect(rows[2]?.getAttribute("aria-posinset")).toBe("3");
  });

  it("numbers rows and writes --_ordinal when the list is ordered", async () => {
    const el = await mount(`
      <strata-list ordered>
        <strata-list-item title="Uno"></strata-list-item>
        <strata-list-item title="Dos"></strata-list-item>
      </strata-list>
    `);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const items = [...el.querySelectorAll("strata-list-item")] as Array<
      HTMLElement & { updateComplete: Promise<unknown> }
    >;
    expect(items[0].style.getPropertyValue("--_ordinal")).toBe('"1."');
    expect(items[1].style.getPropertyValue("--_ordinal")).toBe('"2."');
    expect(items[0].hasAttribute("data-ordered")).toBe(true);
  });

  it("reindexes when the ordered attribute toggles", async () => {
    const el = await mount(`
      <strata-list>
        <strata-list-item title="Uno"></strata-list-item>
        <strata-list-item title="Dos"></strata-list-item>
      </strata-list>
    `);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const list = el as HTMLElement & { updateComplete: Promise<unknown> };
    list.setAttribute("ordered", "");
    await list.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    const items = [...el.querySelectorAll("strata-list-item")] as HTMLElement[];
    expect(items[1].style.getPropertyValue("--_ordinal")).toBe('"2."');
  });

  it("keeps standalone items free of list position attributes", async () => {
    const el = await mount(
      `<strata-list-item title="Suelto"></strata-list-item>`,
    );
    const row = el.shadowRoot?.querySelector('[role="listitem"]');
    expect(row?.getAttribute("aria-posinset")).toBeNull();
    expect((el as HTMLElement).style.getPropertyValue("--_ordinal")).toBe("");
  });
});
