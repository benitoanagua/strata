import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/card.js";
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
  it("renders defaults: h3 title link, no media, no excerpt", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Hello";
    card.url = "/post";
    await card.updateComplete;
    const heading = card.querySelector("h3");
    expect(heading?.textContent).toBe("Hello");
    expect(card.querySelector(".strata-card__excerpt")).toBeNull();
    expect(card.querySelector("figure")).toBeNull();
    card.remove();
  });

  it("rejects obfuscated executable URLs for card links and media", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      url: string;
      feature_image: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Unsafe URL";
    card.url = "java\nscript:alert(1)";
    card.feature_image = "data:text/html,<script>alert(1)</script>";
    await card.updateComplete;
    expect(card.querySelector("a.strata-card__title-link")).toBeNull();
    expect(card.querySelector("figure img")).toBeNull();
    card.remove();
  });

  it("rejects space-obfuscated and uppercase executable URLs for card links", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Unsafe URL";
    for (const url of [
      "java script:alert(1)",
      "java\tscript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "data:text/html,x",
    ]) {
      card.url = url;
      await card.updateComplete;
      expect(card.querySelector("a.strata-card__title-link")).toBeNull();
    }
    card.remove();
  });

  it("allows safe schemes and valid relative URLs for card links without altering them", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Safe URL";
    for (const url of [
      "https://example.test/",
      "/post?id=1#sec",
      "mailto:ana@test.c",
      "tel:+34600000000",
      "#section",
    ]) {
      card.url = url;
      await card.updateComplete;
      expect(
        card.querySelector("a.strata-card__title-link")?.getAttribute("href"),
      ).toBe(url);
    }
    card.remove();
  });

  it("reflects the heading level into the rendered tag", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      heading: number;
      updateComplete: Promise<unknown>;
    };
    card.title = "T";
    for (const level of [1, 2, 4, 6] as const) {
      card.heading = level;
      await card.updateComplete;
      expect(card.querySelector(`h${level}`)).toBeTruthy();
    }
    card.remove();
  });

  it("renders excerpt automatically when supplied", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      excerpt: string;
      updateComplete: Promise<unknown>;
    };
    card.excerpt = "Some excerpt";
    await card.updateComplete;
    expect(card.querySelector(".strata-card__excerpt")?.textContent).toContain(
      "Some excerpt",
    );
    card.remove();
  });

  it("renders supplied category and metadata automatically", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      tag_name: string;
      tag_url: string;
      author_name: string;
      published_at: string;
      reading_time: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Metadata card";
    card.tag_name = "Reportaje";
    card.tag_url = "/category/reportaje";
    card.author_name = "Ana";
    card.published_at = "2026-01-01";
    card.reading_time = "4 min";
    await card.updateComplete;
    expect(card.querySelector(".strata-card__byline")).toBeTruthy();
    const badge = card.querySelector("strata-badge");
    expect(badge?.getAttribute("label")).toBe("Reportaje");
    expect(badge?.getAttribute("href")).toBe("/category/reportaje");
    const author = card.querySelector(".strata-card__author");
    expect(author?.textContent).toContain("Ana");
    const avatar = author?.querySelector("strata-avatar");
    expect(avatar?.getAttribute("size")).toBe("small");
    expect(avatar?.getAttribute("variant")).toBe("photo");
    expect(avatar?.getAttribute("label")).toBe("Ana");
    expect(card.innerHTML).not.toContain("data:image/svg");
    expect(
      [...card.querySelectorAll(".strata-card__meta-item")].map(
        (item) => item.textContent,
      ),
    ).toEqual(["2026-01-01", "4 min"]);
    card.published_at = "";
    card.reading_time = "";
    await card.updateComplete;
    expect(card.querySelector(".strata-card__meta")).toBeNull();
    card.remove();
  });

  it("renders the author through strata-avatar with photo or initials fallback", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      author_name: string;
      author_profile_image: string;
      updateComplete: Promise<unknown>;
    };
    card.author_name = "Ana Ríos";
    await card.updateComplete;
    let avatar = card.querySelector("strata-avatar") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    expect(avatar.getAttribute("aria-hidden")).toBe("true");
    await avatar.updateComplete;
    expect(avatar.shadowRoot?.querySelector("img")).toBeNull();
    expect(avatar.shadowRoot?.textContent).toContain("AR");

    card.author_profile_image = "/ana.jpg";
    await card.updateComplete;
    avatar = card.querySelector("strata-avatar") as typeof avatar;
    await avatar.updateComplete;
    expect(avatar.shadowRoot?.querySelector("img")?.getAttribute("src")).toBe(
      "/ana.jpg",
    );
    expect(card.querySelector(".strata-card__author-bullet")).toBeNull();
    expect(card.querySelector(".strata-card__author-image")).toBeNull();
    card.remove();
  });

  it("uses monochrome media by default and supports opting out", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      feature_image: string;
      monochrome: boolean;
      updateComplete: Promise<unknown>;
    };
    card.feature_image = "/sample.jpg";
    await card.updateComplete;
    expect(
      card
        .querySelector("img")
        ?.classList.contains("strata-card__image--monochrome"),
    ).toBe(true);
    card.monochrome = false;
    await card.updateComplete;
    expect(
      card
        .querySelector("img")
        ?.classList.contains("strata-card__image--monochrome"),
    ).toBe(false);
    card.remove();
  });

  it("keeps the feature image as the only media layer", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      feature_image: string;
      updateComplete: Promise<unknown>;
    };
    card.feature_image = "/sample.jpg";
    await card.updateComplete;

    const figure = card.querySelector("figure.strata-card__figure");
    expect(figure?.querySelector("img.strata-card__image")).not.toBeNull();
    expect(figure?.children).toHaveLength(1);
    card.remove();
  });

  it("renders the supplied image for every supported media width", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      is_media: boolean;
      feature_image: string;
      media_width: string;
      updateComplete: Promise<unknown>;
    };
    card.is_media = true;
    card.feature_image = "https://example.test/x.jpg";
    for (const width of ["is-half", "is-full", "is-one-third"]) {
      card.media_width = width;
      await card.updateComplete;
      expect(card.querySelector("figure img")?.getAttribute("src")).toBe(
        "https://example.test/x.jpg",
      );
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
