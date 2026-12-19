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
  return el;
}

const ROWS = `
  <div><dt>Autor</dt><dd>Ana Beltrán</dd></div>
  <div><dt>Estado</dt><dd><strata-badge tone="success" label="Publicado"></strata-badge></dd></div>
  <div><dt>Licencia</dt><dd></dd></div>
`;

describe("strata-description-list", () => {
  it("renders a native dl with a slot and keeps server-rendered dt/dd rows in light DOM", async () => {
    const el = await mount(`
      <strata-description-list label="Ficha del artículo">
        ${ROWS}
      </strata-description-list>
    `);
    const dl = el.shadowRoot?.querySelector("dl");
    expect(dl).toBeTruthy();
    expect(dl?.getAttribute("aria-label")).toBe("Ficha del artículo");
    expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
    // Light DOM rows are untouched (SSR-friendly).
    expect(el.querySelectorAll("div > dt").length).toBe(3);
    expect(el.querySelectorAll("div > dd").length).toBe(3);
    expect(el.querySelector("dd strata-badge")).toBeTruthy();
  });

  it("omits aria-label when no label is set", async () => {
    const el = await mount(
      "<strata-description-list></strata-description-list>",
    );
    expect(el.shadowRoot?.querySelector("dl")?.hasAttribute("aria-label")).toBe(
      false,
    );
  });

  it("defaults to the horizontal orientation without a divider", async () => {
    const el = (await mount(
      `<strata-description-list>${ROWS}</strata-description-list>`,
    )) as unknown as HTMLElement & { orientation: string; divider: boolean };
    expect(el.orientation).toBe("horizontal");
    expect(el.divider).toBe(false);
    expect(el.getAttribute("orientation")).toBe("horizontal");
    expect(el.hasAttribute("divider")).toBe(false);
  });

  it("reflects orientation and divider attributes for the light-DOM stylesheet", async () => {
    const el = (await mount(
      `<strata-description-list orientation="vertical" divider>${ROWS}</strata-description-list>`,
    )) as unknown as HTMLElement & { orientation: string; divider: boolean };
    expect(el.orientation).toBe("vertical");
    expect(el.divider).toBe(true);
    expect(el.getAttribute("orientation")).toBe("vertical");
    expect(el.hasAttribute("divider")).toBe(true);
  });

  it("keeps dt/dd semantics for bare rows without a wrapping div", async () => {
    const el = await mount(`
      <strata-description-list orientation="vertical">
        <dt>Autor</dt><dd>Ana Beltrán</dd>
        <dt>Estado</dt><dd>Publicado</dd>
      </strata-description-list>
    `);
    expect(el.querySelectorAll(":scope > dt").length).toBe(2);
    expect(el.querySelectorAll(":scope > dd").length).toBe(2);
    expect(el.shadowRoot?.querySelector("dl")).toBeTruthy();
  });
});
