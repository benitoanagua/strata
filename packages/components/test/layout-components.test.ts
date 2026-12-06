import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";

type Mounted = HTMLElement & { updateComplete: Promise<boolean> };

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as Mounted;
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-app-shell", () => {
  it("renders landmarks and slots readable without JS", async () => {
    const el = (await mount(
      `<strata-app-shell><header slot="header">Top</header><nav slot="sidebar">Nav</nav><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const root = el.shadowRoot!;
    expect(root.querySelector("header")).toBeTruthy();
    expect(root.querySelector("nav")).toBeTruthy();
    expect(root.querySelector("main")).toBeTruthy();
    expect(root.querySelector(".strata-shell__skip")).toBeTruthy();
  });

  it("toggles the mobile sidebar drawer", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><nav slot="sidebar">Nav</nav><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    btn.click();
    await el.updateComplete;
    expect(btn.getAttribute("aria-expanded")).toBe("true");
  });
});

describe("strata-page-header", () => {
  it("renders a real h1 by default and h3 when level=3", async () => {
    const h1 = (await mount(
      `<strata-page-header heading="Título"></strata-page-header>`,
    )) as Mounted;
    expect(h1.shadowRoot!.querySelector("h1")).toBeTruthy();
    const h3 = (await mount(
      `<strata-page-header heading="Sección" level="3"></strata-page-header>`,
    )) as Mounted;
    expect(h3.shadowRoot!.querySelector("h3")).toBeTruthy();
  });
});

describe("strata-auth-card", () => {
  it("renders title as h1 and slots actions", async () => {
    const el = (await mount(
      `<strata-auth-card title="Entrar" description="Usa tu cuenta"><strata-button>Ir</strata-button></strata-auth-card>`,
    )) as Mounted;
    expect(el.shadowRoot!.querySelector("h1")!.textContent).toBe("Entrar");
    expect(el.shadowRoot!.querySelector("slot")).toBeTruthy();
  });
});

describe("strata-filter-bar mode=form", () => {
  it("passes through a light-DOM GET form", async () => {
    const el = (await mount(
      `<strata-filter-bar mode="form"><form method="get"><input name="q" /><button>Filtrar</button></form></strata-filter-bar>`,
    )) as Mounted;
    expect(el.querySelector("form")).toBeTruthy();
    expect(el.shadowRoot!.querySelector("slot")).toBeTruthy();
  });
});
