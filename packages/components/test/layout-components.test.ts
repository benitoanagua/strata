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
  it("renders its defaults, landmarks, and slotted content", async () => {
    const el = (await mount(
      `<strata-app-shell><div slot="header">Top</div><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const root = el.shadowRoot!;
    expect((el as Mounted & { collapsible: string }).collapsible).toBe("auto");
    expect((el as Mounted & { label: string }).label).toBe("");
    expect(root.querySelector("header")).toBeTruthy();
    expect(root.querySelector("nav")?.getAttribute("aria-label")).toBe(
      "Primary navigation",
    );
    expect(root.querySelector("main")).toBeTruthy();
    expect(root.querySelector(".strata-shell__skip")).toBeTruthy();
    expect(el.querySelector('[slot="header"]')?.textContent).toBe("Top");
    expect(el.querySelector('[slot="sidebar"]')?.textContent).toBe("Nav");
    expect(el.querySelector("p")?.textContent).toBe("Main");
  });

  it("allows custom skip navigation content to replace the fallback", async () => {
    const el = (await mount(
      `<strata-app-shell><a slot="skip" href="#custom-main">Jump to section</a></strata-app-shell>`,
    )) as Mounted;
    const root = el.shadowRoot!;
    const skipSlot = root.querySelector<HTMLSlotElement>('slot[name="skip"]')!;
    expect(skipSlot.assignedElements()[0]?.textContent).toBe("Jump to section");
    expect(root.querySelector(".strata-shell__skip")?.textContent?.trim()).toBe(
      "Skip to content",
    );
  });

  it("toggles the mobile sidebar drawer", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(btn.textContent).toContain("Open navigation");
    btn.click();
    await el.updateComplete;
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(btn.textContent).toContain("Close navigation");
    expect(el.shadowRoot!.activeElement?.className).toContain(
      "strata-shell__close",
    );
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await el.updateComplete;
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(el.shadowRoot!.activeElement).toBe(btn);
  });

  it("localizes navigation toggle labels from the host language", async () => {
    const el = (await mount(
      `<strata-app-shell lang="es"><div slot="sidebar">Navegación</div></strata-app-shell>`,
    )) as Mounted;
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    expect(btn.textContent).toContain("Abrir navegación");
    btn.click();
    await el.updateComplete;
    expect(btn.textContent).toContain("Cerrar navegación");
  });

  it("traps Tab inside the open drawer and releases it once closed", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar"><a href="#">A</a><a href="#">B</a></div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    btn.click();
    await el.updateComplete;
    const trapped = new KeyboardEvent("keydown", {
      key: "Tab",
      cancelable: true,
    });
    document.dispatchEvent(trapped);
    expect(trapped.defaultPrevented).toBe(true);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await el.updateComplete;
    const released = new KeyboardEvent("keydown", {
      key: "Tab",
      cancelable: true,
    });
    document.dispatchEvent(released);
    expect(released.defaultPrevented).toBe(false);
  });

  it("marks the shell background inert while the drawer is open", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const root = el.shadowRoot!;
    const btn = root.querySelector<HTMLButtonElement>(".strata-shell__toggle")!;
    btn.click();
    await el.updateComplete;
    expect(
      root.querySelector(".strata-shell__header")?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      root.querySelector(".strata-shell__toggle")?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      root.querySelector(".strata-shell__main")?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      root.querySelector(".strata-shell__sidebar")?.hasAttribute("inert"),
    ).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await el.updateComplete;
    expect(
      root.querySelector(".strata-shell__main")?.hasAttribute("inert"),
    ).toBe(false);
    expect(
      root.querySelector(".strata-shell__header")?.hasAttribute("inert"),
    ).toBe(false);
  });

  it("locks body scroll while the drawer is open and restores it on close", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    expect(document.body.style.overflow).toBe("");
    btn.click();
    await el.updateComplete;
    expect(document.body.style.overflow).toBe("hidden");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await el.updateComplete;
    expect(document.body.style.overflow).toBe("");
  });

  it("restores focus to the element that opened the drawer", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    btn.focus();
    btn.click();
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement?.className).toContain(
      "strata-shell__close",
    );
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(btn);
  });

  it("uses unique ids per instance for aria-controls and the skip target", async () => {
    document.body.innerHTML =
      `<strata-app-shell id="one"><div slot="sidebar">A</div></strata-app-shell>` +
      `<strata-app-shell id="two"><div slot="sidebar">B</div></strata-app-shell>`;
    const one = document.getElementById("one") as Mounted;
    const two = document.getElementById("two") as Mounted;
    await Promise.all([one.updateComplete, two.updateComplete]);
    const navOne = one.shadowRoot!.querySelector("nav")!;
    const navTwo = two.shadowRoot!.querySelector("nav")!;
    expect(navOne.id).toBeTruthy();
    expect(navOne.id).not.toBe(navTwo.id);
    const toggleOne = one.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    expect(toggleOne.getAttribute("aria-controls")).toBe(navOne.id);
    const mainOne = one.shadowRoot!.querySelector("main")!;
    expect(
      one
        .shadowRoot!.querySelector(".strata-shell__skip")
        ?.getAttribute("href"),
    ).toBe(`#${mainOne.id}`);
  });

  it("never renders the drawer toggle when collapsible=never", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="never"><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    expect(el.shadowRoot!.querySelector(".strata-shell__toggle")).toBeNull();
    // Escape is a no-op when there is no drawer.
    const esc = new KeyboardEvent("keydown", {
      key: "Escape",
      cancelable: true,
    });
    document.dispatchEvent(esc);
    await el.updateComplete;
    expect(esc.defaultPrevented).toBe(false);
    expect(
      el
        .shadowRoot!.querySelector(".strata-shell__sidebar")
        ?.hasAttribute("inert"),
    ).toBe(false);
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
