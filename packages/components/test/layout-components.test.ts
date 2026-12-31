import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";

type Mounted = HTMLElement & { updateComplete: Promise<boolean> };

type DrawerEl = HTMLElement & {
  open: boolean;
  updateComplete: Promise<boolean>;
};

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as Mounted;
  await el.updateComplete;
  return el;
}

function flush() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function settle(el: Mounted) {
  const drawer = el.shadowRoot?.querySelector("strata-drawer") as
    DrawerEl | null | undefined;
  await el.updateComplete;
  if (drawer) await drawer.updateComplete;
  await flush();
  await el.updateComplete;
  if (drawer) await drawer.updateComplete;
  await flush();
}

afterEach(() => {
  document.body.innerHTML = "";
  document.body.style.overflow = "";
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

  it("toggles the mobile sidebar drawer through a real strata-drawer", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar"><a href="#">Nav</a></div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    const root = el.shadowRoot!;
    const btn = root.querySelector<HTMLButtonElement>(".strata-shell__toggle")!;
    const drawer = root.querySelector("strata-drawer") as DrawerEl;
    expect(drawer).toBeTruthy();
    expect(drawer.open).toBe(false);
    // The sidebar slot is projected inside the drawer's navigation landmark.
    const slot = drawer.querySelector<HTMLSlotElement>(
      ".strata-shell__drawer-nav slot",
    )!;
    expect(slot.assignedElements()[0]?.textContent).toContain("Nav");
    // No second backdrop: the shell renders none of its own.
    expect(root.querySelector(".strata-shell__backdrop")).toBeNull();
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(btn.textContent).toContain("Open navigation");
    // The toggle is the single navigation entry point and lives inside the
    // header row, not in a separate strip below the banner.
    expect(root.querySelector(".strata-shell__header")?.contains(btn)).toBe(
      true,
    );
    expect(btn.getAttribute("aria-label")).toBeTruthy();
    btn.click();
    await settle(el);
    expect(drawer.open).toBe(true);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(btn.textContent).toContain("Close navigation");
    // Focus moved into the drawer (retargeted to the drawer host here).
    expect(drawer.shadowRoot!.activeElement?.tagName.toLowerCase()).toBe(
      "strata-close-button",
    );
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await settle(el);
    expect(drawer.open).toBe(false);
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(root.activeElement).toBe(btn);
  });

  it("lets a slotted strata-menu own the navigation landmark", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><strata-menu slot="sidebar" variant="plain" label="Panel nav"><strata-menu-item label="Inicio" href="#"></strata-menu-item></strata-menu><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    await settle(el);
    const root = el.shadowRoot!;
    // The shell wrapper is a plain container, not a second <nav>: the menu
    // inside the slot provides the single navigation landmark.
    const wrapper = root.querySelector(".strata-shell__drawer-nav")!;
    expect(wrapper.tagName.toLowerCase()).toBe("div");
    expect(wrapper.getAttribute("role")).toBeNull();
    expect(root.querySelectorAll("nav").length).toBe(0);
    // aria-controls still resolves to the wrapper's id.
    const toggle = root.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    expect(toggle.getAttribute("aria-controls")).toBe(wrapper.id);
    // The menu itself still renders its labelled nav landmark.
    const menu = el.querySelector("strata-menu")!;
    expect(
      menu
        .shadowRoot!.querySelector("nav[aria-label]")
        ?.getAttribute("aria-label"),
    ).toBe("Panel nav");
  });

  it("detects a strata-menu nested inside the sidebar slot content", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar"><strata-menu variant="plain"><strata-menu-item label="A" href="#"></strata-menu-item></strata-menu></div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    await settle(el);
    expect(
      el
        .shadowRoot!.querySelector(".strata-shell__drawer-nav")
        ?.tagName.toLowerCase(),
    ).toBe("div");
  });

  it("keeps the shell nav landmark for arbitrary sidebar content", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar"><a href="#">Nav</a></div><p>Main</p></strata-app-shell>`,
    )) as Mounted;
    await settle(el);
    const nav = el.shadowRoot!.querySelector("nav.strata-shell__drawer-nav")!;
    expect(nav).toBeTruthy();
    expect(nav.getAttribute("aria-label")).toBe("Primary navigation");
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
      bubbles: true,
    });
    document.dispatchEvent(trapped);
    expect(trapped.defaultPrevented).toBe(true);
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await settle(el);
    const released = new KeyboardEvent("keydown", {
      key: "Tab",
      cancelable: true,
      bubbles: true,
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
    await settle(el);
    expect(
      root.querySelector(".strata-shell__header")?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      root.querySelector(".strata-shell__toggle")?.hasAttribute("inert"),
    ).toBe(true);
    expect(
      root.querySelector(".strata-shell__main")?.hasAttribute("inert"),
    ).toBe(true);
    // The drawer panel itself is not inert.
    expect(
      root
        .querySelector("strata-drawer")
        ?.shadowRoot?.querySelector(".strata-drawer")
        ?.hasAttribute("inert"),
    ).toBe(false);
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await settle(el);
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
    await settle(el);
    expect(document.body.style.overflow).toBe("hidden");
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await settle(el);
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
    await settle(el);
    const drawer = el.shadowRoot!.querySelector("strata-drawer") as DrawerEl;
    expect(drawer.shadowRoot!.activeElement?.tagName.toLowerCase()).toBe(
      "strata-close-button",
    );
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await settle(el);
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

  it("renders the integrated sidebar rail when the shell is wide", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted & { measureDrawerMode?: () => void };
    // jsdom reports a 0-width box; fake a wide shell and re-measure.
    el.getBoundingClientRect = () => ({ width: 1200 }) as DOMRect;
    el.measureDrawerMode?.();
    await settle(el);
    const root = el.shadowRoot!;
    // Wide layout: no drawer element, the rail nav hosts the sidebar slot.
    expect(root.querySelector("strata-drawer")).toBeNull();
    const rail = root.querySelector<HTMLElement>(".strata-shell__sidebar")!;
    expect(rail).toBeTruthy();
    const slot = rail.querySelector<HTMLSlotElement>("slot")!;
    expect(slot.assignedElements()[0]?.textContent).toContain("Nav");
  });

  it("swaps the open drawer back to the rail when the shell grows", async () => {
    const el = (await mount(
      `<strata-app-shell collapsible="auto"><div slot="sidebar">Nav</div><p>Main</p></strata-app-shell>`,
    )) as Mounted & { measureDrawerMode?: () => void };
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-shell__toggle",
    )!;
    btn.click();
    await settle(el);
    const drawer = el.shadowRoot!.querySelector("strata-drawer") as DrawerEl;
    expect(drawer.open).toBe(true);
    el.getBoundingClientRect = () => ({ width: 1200 }) as DOMRect;
    el.measureDrawerMode?.();
    await settle(el);
    // The drawer finished its exit and the rail took over the sidebar slot.
    const root = el.shadowRoot!;
    expect(root.querySelector("strata-drawer")).toBeNull();
    expect(
      (
        root.querySelector(".strata-shell__sidebar slot") as HTMLSlotElement
      ).assignedElements()[0]?.textContent,
    ).toContain("Nav");
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(document.body.style.overflow).toBe("");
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

  it("hides the breadcrumb, meta and actions chrome while their slots are empty", async () => {
    const el = (await mount(
      `<strata-page-header heading="Título" subheading="Sub"></strata-page-header>`,
    )) as Mounted;
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    const root = el.shadowRoot!;
    for (const cls of ["__breadcrumb", "__meta", "__actions"]) {
      expect(
        root.querySelector(`.strata-page-header${cls}`)?.hasAttribute("hidden"),
      ).toBe(true);
    }
    // The slots still exist so later-assigned content can appear.
    expect(root.querySelectorAll("slot[name]").length).toBe(3);
  });

  it("reveals slot chrome once breadcrumb, meta and actions are assigned", async () => {
    const el = (await mount(
      `<strata-page-header heading="Título">` +
        `<strata-breadcrumb slot="breadcrumb" items="Inicio|Wiki"></strata-breadcrumb>` +
        `<strata-meta slot="meta" items="3 min"></strata-meta>` +
        `<strata-button slot="actions">Ir</strata-button>` +
        `</strata-page-header>`,
    )) as Mounted;
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    const root = el.shadowRoot!;
    for (const cls of ["__breadcrumb", "__meta", "__actions"]) {
      expect(
        root.querySelector(`.strata-page-header${cls}`)?.hasAttribute("hidden"),
      ).toBe(false);
    }
    expect(
      (
        root.querySelector(
          ".strata-page-header__breadcrumb slot",
        ) as HTMLSlotElement
      )
        .assignedElements()[0]
        ?.tagName.toLowerCase(),
    ).toBe("strata-breadcrumb");
  });

  it("keeps the breadcrumb composed above the heading without duplicating separators", async () => {
    const el = (await mount(
      `<strata-page-header heading="Biblioteca">` +
        `<strata-breadcrumb slot="breadcrumb" items='[{"label":"Inicio","href":"/"},{"label":"Wiki"}]'></strata-breadcrumb>` +
        `</strata-page-header>`,
    )) as Mounted;
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    const crumb = el.querySelector("strata-breadcrumb") as Mounted;
    await crumb.updateComplete;
    const items = [...crumb.shadowRoot!.querySelectorAll("ol > li")];
    expect(items).toHaveLength(2);
    expect(
      crumb.shadowRoot!.querySelectorAll('ol li > span[aria-hidden="true"]'),
    ).toHaveLength(1);
    // The page header does not render its own separator markup.
    expect(
      el.shadowRoot!.querySelector(".strata-page-header")!.textContent,
    ).not.toContain("/");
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
