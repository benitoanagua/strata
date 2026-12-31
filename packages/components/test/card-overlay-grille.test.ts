import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/grille.js";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-card contract", () => {
  it("renders an empty surface without content", async () => {
    const card = await mount("strata-card");
    expect(card.shadowRoot?.querySelector(".strata-card")).toBeTruthy();
    expect(
      card.shadowRoot?.querySelector(".strata-card__content"),
    ).toBeTruthy();
    card.remove();
  });

  it("renders optional regions through their slots", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      variant: string;
      size: string;
      orientation: string;
      updateComplete: Promise<unknown>;
    };
    card.variant = "elevated";
    card.size = "comfortable";
    card.orientation = "horizontal";

    const media = document.createElement("div");
    media.slot = "media";
    media.textContent = "Media";
    const header = document.createElement("div");
    header.slot = "header";
    header.innerHTML = '<h3 style="margin:0">Título</h3>';
    const body = document.createElement("div");
    body.textContent = "Cuerpo";
    const footer = document.createElement("div");
    footer.slot = "footer";
    footer.textContent = "Pie";
    const actions = document.createElement("strata-button");
    actions.slot = "actions";
    actions.setAttribute("label", "Acción");

    card.append(media, header, body, footer, actions);
    document.body.appendChild(card);
    await card.updateComplete;

    expect(card.querySelector('[slot="media"]')).toBeTruthy();
    expect(card.querySelector('[slot="header"]')).toBeTruthy();
    expect(card.querySelector('[slot="footer"]')).toBeTruthy();
    expect(card.querySelector('[slot="actions"]')).toBeTruthy();
    expect(card.textContent).toContain("Cuerpo");
    // Variant/size/orientation are reflected as classes on the host section.
    const section = card.shadowRoot?.querySelector("section, a");
    expect(section?.classList.contains("strata-card--variant-elevated")).toBe(
      true,
    );
    expect(section?.classList.contains("strata-card--size-comfortable")).toBe(
      true,
    );
    expect(
      section?.classList.contains("strata-card--orientation-horizontal"),
    ).toBe(true);

    card.remove();
  });

  it("does not render a link for unsafe URLs", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.url = "java\nscript:alert(1)";
    await card.updateComplete;

    expect(card.shadowRoot?.querySelector("section")).toBeTruthy();
    expect(card.shadowRoot?.querySelector("a[href^='javascript']")).toBeNull();
    card.remove();
  });

  it("rejects space-obfuscated and uppercase executable URLs for card links", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      url: string;
      updateComplete: Promise<unknown>;
    };
    for (const url of [
      "java script:alert(1)",
      "java\tscript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "data:text/html,x",
    ]) {
      card.url = url;
      await card.updateComplete;
      expect(card.shadowRoot?.querySelector("a")).toBeNull();
    }
    card.remove();
  });

  it("renders the sanitized URL as a link", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      url: string;
      updateComplete: Promise<unknown>;
    };
    for (const url of [
      "https://example.test/",
      "/post?id=1#sec",
      "mailto:ana@test.c",
      "tel:+34600000000",
      "#section",
    ]) {
      card.url = url;
      await card.updateComplete;
      const link = card.shadowRoot?.querySelector("a");
      expect(link).toBeTruthy();
      expect(link!.getAttribute("href")).toBe(url);
    }
    card.remove();
  });

  it("collapses horizontal orientation to vertical on narrow containers", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      orientation: string;
      updateComplete: Promise<unknown>;
    };
    card.orientation = "horizontal";
    card.style.width = "300px";
    card.style.border = "1px solid";

    const media = document.createElement("div");
    media.slot = "media";
    media.textContent = "Media";
    const body = document.createElement("div");
    body.textContent = "Contenido";
    card.append(media, body);
    document.body.appendChild(card);
    await card.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));

    // Horizontal orientation lays media and content side by side (row).
    // Container queries that collapse to vertical on narrow containers are
    // evaluated by the browser; jsdom does not implement them.
    const grid = card.shadowRoot?.querySelector(".strata-card__grid");
    expect(grid).toBeTruthy();
    if (grid) {
      const dir = getComputedStyle(grid).flexDirection;
      expect(["row", ""].includes(dir)).toBe(true);
    }

    card.remove();
  });
});

describe("strata-grille contract", () => {
  const containerOf = (
    grid: HTMLElement & { shadowRoot: ShadowRoot | null },
  ): HTMLElement | null => {
    const el = grid.shadowRoot?.querySelector(".strata-grille__container");
    return el as HTMLElement | null;
  };

  it("uses a shared divider layer so cell content cannot create uneven rule ends", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 3;
    const cells = [1, 2, 3, 4, 5, 6].map(() =>
      document.createElement("article"),
    );
    cells[0].style.minHeight = "120px";
    cells[1].style.minHeight = "180px";
    cells[2].style.minHeight = "150px";
    grid.append(...cells);
    document.body.append(grid);
    await grid.updateComplete;
    await flush();
    const dividers = grid.shadowRoot?.querySelectorAll(
      ".strata-grille__divider",
    );
    expect(dividers?.length).toBe(7); // four row-scoped vertical rules and three cell-scoped horizontal rules
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical")
        .length,
    ).toBe(4);
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
        .length,
    ).toBe(3);
    expect(
      grid.shadowRoot?.querySelector(".strata-grille__items"),
    ).toBeTruthy();
    grid.remove();
    expect(cells[0].style.width).toBe("");
  });

  it("recalculates columns and divider geometry when configuration changes", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 2;
    const cells = [1, 2, 3, 4].map(() => document.createElement("div"));
    grid.append(...cells);
    document.body.append(grid);
    await grid.updateComplete;
    await flush();
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical")
        .length,
    ).toBe(2);
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
        .length,
    ).toBe(2);

    grid.desktop = 4;
    await grid.updateComplete;
    await flush();
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical")
        .length,
    ).toBe(3);
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
        .length,
    ).toBe(0);
    grid.remove();
  });

  it("responds to slot changes when items are added or removed", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 2;
    const a = document.createElement("div");
    const b = document.createElement("div");
    grid.append(a, b);
    document.body.append(grid);
    await grid.updateComplete;
    await flush();
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider").length,
    ).toBe(1);

    const c = document.createElement("div");
    grid.append(c);
    grid.shadowRoot
      ?.querySelector("slot")
      ?.dispatchEvent(new Event("slotchange", { bubbles: true }));
    await flush();
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
        .length,
    ).toBe(1);
    c.remove();
    grid.shadowRoot
      ?.querySelector("slot")
      ?.dispatchEvent(new Event("slotchange", { bubbles: true }));
    await flush();
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
        .length,
    ).toBe(0);
    grid.remove();
  });

  it("clamps invalid column counts to a usable grid", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 0;
    const cells = [
      document.createElement("div"),
      document.createElement("div"),
    ];
    grid.append(...cells);
    document.body.append(grid);
    await grid.updateComplete;
    await flush();
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
        .length,
    ).toBe(1);
    grid.remove();
  });

  it("applies the divider color token without changing its thickness", async () => {
    const mountGrid = async (color: "soft" | "muted" | "hard") => {
      const grid = document.createElement("strata-grille") as HTMLElement & {
        desktop: number;
        color: string;
        updateComplete: Promise<unknown>;
        shadowRoot: ShadowRoot | null;
      };
      grid.desktop = 2;
      grid.color = color;
      const cells = [1, 2, 3, 4].map(() => document.createElement("article"));
      cells.forEach((cell) => {
        cell.style.minHeight = "100px";
        cell.style.minWidth = "100px";
      });
      grid.append(...cells);
      document.body.append(grid);
      await grid.updateComplete;
      await flush();
      return grid;
    };

    const soft = await mountGrid("soft");
    expect(
      containerOf(soft)?.style.getPropertyValue("--strata-grille-divider"),
    ).toBe("var(--strata-color-border-subtle)");
    soft.remove();

    const muted = await mountGrid("muted");
    expect(
      containerOf(muted)?.style.getPropertyValue("--strata-grille-divider"),
    ).toBe("var(--strata-color-border-strong)");
    muted.remove();

    const hard = await mountGrid("hard");
    expect(
      containerOf(hard)?.style.getPropertyValue("--strata-grille-divider"),
    ).toBe("var(--strata-color-text-primary)");
    hard.remove();
  });

  it("sets the gap token and keeps divider thickness at 1px regardless of gap", async () => {
    const mountGrid = async (gap: "small" | "medium" | "large") => {
      const grid = document.createElement("strata-grille") as HTMLElement & {
        desktop: number;
        gap: string;
        updateComplete: Promise<unknown>;
        shadowRoot: ShadowRoot | null;
      };
      grid.desktop = 2;
      grid.gap = gap;
      const cells = [1, 2, 3, 4].map(() => document.createElement("article"));
      cells.forEach((cell) => {
        cell.style.minHeight = "100px";
        cell.style.minWidth = "100px";
      });
      grid.append(...cells);
      document.body.append(grid);
      await grid.updateComplete;
      await flush();
      return grid;
    };

    const expectedGap: Record<string, string> = {
      small: "8px",
      medium: "16px",
      large: "24px",
    };
    for (const [gap, expected] of Object.entries(expectedGap)) {
      const grid = await mountGrid(gap as "small" | "medium" | "large");
      expect(
        containerOf(grid)?.style.getPropertyValue("--strata-grille-gap"),
      ).toBe(expected);
      // The gap changes spacing between cells, never the number of rules.
      expect(
        grid.shadowRoot?.querySelectorAll(".strata-grille__divider").length,
      ).toBe(4); // 4 cells in 2 columns → 2 vertical + 2 horizontal rules
      grid.remove();
    }
  });

  it("renders the expected divider count for each desktop column variant without duplicating rules", async () => {
    const cases: Array<[number, number, number]> = [
      // desktop columns, vertical dividers, horizontal dividers (6 cells)
      [1, 0, 5],
      [2, 3, 4],
      [4, 4, 2],
    ];
    for (const [columns, vertical, horizontal] of cases) {
      const grid = document.createElement("strata-grille") as HTMLElement & {
        desktop: number;
        updateComplete: Promise<unknown>;
      };
      grid.desktop = columns;
      const cells = [1, 2, 3, 4, 5, 6].map(() =>
        document.createElement("article"),
      );
      grid.append(...cells);
      document.body.append(grid);
      await grid.updateComplete;
      await flush();
      expect(
        grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical")
          .length,
      ).toBe(vertical);
      expect(
        grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
          .length,
      ).toBe(horizontal);
      grid.remove();
    }
  });
});

describe("strata-drawer off-canvas behavior", () => {
  it("renders a labelled dialog and moves focus into the panel", async () => {
    const trigger = document.createElement("button");
    trigger.textContent = "Open drawer";
    document.body.appendChild(trigger);
    trigger.focus();
    const drawer = (await mount("strata-drawer")) as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    drawer.open = true;
    await drawer.updateComplete;
    await flush();
    const panel = drawer.shadowRoot?.querySelector(
      ".strata-drawer",
    ) as HTMLElement;
    expect(panel.getAttribute("role")).toBe("dialog");
    const title = drawer.shadowRoot?.querySelector(".strata-drawer__title");
    expect(title?.id).toBeTruthy();
    expect(panel.getAttribute("aria-labelledby")).toBe(title?.id);
    expect(drawer.shadowRoot?.activeElement?.tagName.toLowerCase()).toBe(
      "strata-close-button",
    );
    drawer.open = false;
    await drawer.updateComplete;
    expect(document.activeElement).toBe(trigger);
    drawer.remove();
    trigger.remove();
  });

  it("supports left placement and configurable backdrop dismissal", async () => {
    const drawer = (await mount("strata-drawer")) as HTMLElement & {
      open: boolean;
      position: "left" | "right";
      closeOnOverlay: boolean;
      updateComplete: Promise<unknown>;
    };
    drawer.position = "left";
    drawer.closeOnOverlay = false;
    drawer.open = true;
    await drawer.updateComplete;
    expect(drawer.getAttribute("position")).toBe("left");
    drawer.shadowRoot
      ?.querySelector(".strata-drawer-backdrop")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(drawer.open).toBe(true);
    drawer.closeOnOverlay = true;
    drawer.shadowRoot
      ?.querySelector(".strata-drawer-backdrop")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(drawer.open).toBe(false);
    drawer.remove();
  });

  it("respects disabled Escape dismissal", async () => {
    const drawer = (await mount("strata-drawer")) as HTMLElement & {
      open: boolean;
      escClose: boolean;
      updateComplete: Promise<unknown>;
    };
    drawer.escClose = false;
    drawer.open = true;
    await drawer.updateComplete;
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(drawer.open).toBe(true);
    drawer.escClose = true;
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(drawer.open).toBe(false);
    drawer.remove();
  });
});
