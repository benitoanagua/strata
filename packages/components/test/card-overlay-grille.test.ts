import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";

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
    const card = (await mount("strata-card")) as HTMLElement & { title: string; tag_name: string; author_name: string; published_at: string; reading_time: string; updateComplete: Promise<unknown> };
    card.title = "Metadata card"; card.tag_name = "Reportaje"; card.tag_url = "/category/reportaje"; card.author_name = "Ana"; card.published_at = "2026-01-01"; card.reading_time = "4 min";
    await card.updateComplete;
    expect(card.querySelector(".strata-card__category-link")?.getAttribute("href")).toBe("/category/reportaje");
    expect(card.querySelector(".strata-card__author")?.textContent).toContain("Ana");
    expect([...card.querySelectorAll(".strata-card__meta-item")].map((item) => item.textContent)).toEqual(["2026-01-01", "4 min"]);
    card.published_at = ""; card.reading_time = ""; await card.updateComplete;
    expect(card.querySelector(".strata-card__meta")).toBeNull();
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

  it("keeps media icon and shade bounded by the image frame", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      is_media: boolean;
      feature_image: string;
      icon: string;
      updateComplete: Promise<unknown>;
    };
    card.is_media = true;
    card.feature_image = "/sample.jpg";
    for (const icon of ["photo", "video", "gallery"]) {
      card.icon = icon;
      await card.updateComplete;
      const figure = card.querySelector("figure.strata-card__figure");
      expect(figure?.querySelector("img.strata-card__image")).not.toBeNull();
      expect(figure?.querySelector(".strata-card__media-shade")).not.toBeNull();
      expect(figure?.querySelector(".strata-card__media-icon")).not.toBeNull();
      expect(figure?.parentElement?.classList.contains("strata-card__container--responsive-row")).toBe(true);
    }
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
  });});

describe("strata-overlay contract", () => {
  it("aligns Overlay text and metadata with the selected horizontal alignment", async () => {
    const overlay = (await mount("strata-overlay")) as HTMLElement & { align: string; updateComplete: Promise<unknown> };
    const root = overlay.querySelector(".strata-overlay")!;
    for (const align of ["start", "center", "end"]) {
      overlay.align = align;
      await overlay.updateComplete;
      expect(root.classList.contains(`strata-overlay--align-${align}`)).toBe(true);
    }
    overlay.remove();
  });
  it("always keeps the contrast scrim and inherits the active token theme", async () => {
    const overlay = (await mount("strata-overlay")) as HTMLElement & { title: string; updateComplete: Promise<unknown> };
    overlay.title = "Hero";
    await overlay.updateComplete;
    const root = overlay.querySelector(".strata-overlay")!;
    expect(root.classList.contains("strata-overlay--fill-full")).toBe(true);
    expect(root.className).not.toContain("fill-none");
    expect(root.className).not.toContain("theme-light");
    expect(root.className).not.toContain("theme-dark");
    overlay.remove();
  });
  it("renders category and each metadata value automatically when supplied", async () => {
    const overlay = (await mount("strata-overlay")) as HTMLElement & { tag_name: string; author_name: string; published_at: string; reading_time: string; updateComplete: Promise<unknown> };
    overlay.tag_name = "Reportaje"; overlay.tag_url = "/category/reportaje"; overlay.author_name = "Ana"; overlay.published_at = "2026-01-01"; overlay.reading_time = "4 min";
    await overlay.updateComplete;
    expect(overlay.querySelector(".strata-overlay__category-link")?.getAttribute("href")).toBe("/category/reportaje");
    expect([...overlay.querySelectorAll(".strata-overlay__meta-item")].map((item) => item.textContent)).toEqual(["Ana", "2026-01-01", "4 min"]);
    overlay.author_name = "";
    await overlay.updateComplete;
    expect([...overlay.querySelectorAll(".strata-overlay__meta-item")].map((item) => item.textContent)).toEqual(["2026-01-01", "4 min"]);
    overlay.remove();
  });
  it("keeps grayscale on the image layer and supports informative/decorative alternatives", async () => {
    const overlay = (await mount("strata-overlay")) as HTMLElement & { feature_image: string; image_alt: string; monochrome: boolean; updateComplete: Promise<unknown> };
    overlay.feature_image = "/sample.jpg"; await overlay.updateComplete;
    expect(overlay.querySelector("img.strata-overlay__image")?.getAttribute("alt")).toBe("");
    expect(overlay.querySelector(".strata-overlay")?.classList.contains("strata-overlay--monochrome")).toBe(true);
    overlay.image_alt = "Landscape"; overlay.monochrome = false; await overlay.updateComplete;
    expect(overlay.querySelector("img")?.getAttribute("alt")).toBe("Landscape");
    expect(overlay.querySelector(".strata-overlay")?.classList.contains("strata-overlay--monochrome")).toBe(false);
    overlay.remove();
  });
});

describe("strata-grille contract", () => {
  it("uses a shared divider layer so cell content cannot create uneven rule ends", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 3;
    const cells = [1, 2, 3, 4, 5, 6].map(() => document.createElement("article"));
    cells[0].style.minHeight = "120px";
    cells[1].style.minHeight = "180px";
    cells[2].style.minHeight = "150px";
    grid.append(...cells);
    document.body.append(grid);
    await grid.updateComplete;
    await flush();
    const dividers = grid.shadowRoot?.querySelectorAll(".strata-grille__divider");
    expect(dividers?.length).toBe(7); // four row-scoped vertical rules and three cell-scoped horizontal rules
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical").length).toBe(4);
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal").length).toBe(3);
    expect(grid.shadowRoot?.querySelector(".strata-grille__items")).toBeTruthy();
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
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical").length).toBe(2);
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal").length).toBe(2);

    grid.desktop = 4;
    await grid.updateComplete;
    await flush();
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical").length).toBe(3);
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal").length).toBe(0);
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
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider").length).toBe(1);

    const c = document.createElement("div");
    grid.append(c);
    grid.shadowRoot?.querySelector("slot")?.dispatchEvent(new Event("slotchange", { bubbles: true }));
    await flush();
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal").length).toBe(1);
    c.remove();
    grid.shadowRoot?.querySelector("slot")?.dispatchEvent(new Event("slotchange", { bubbles: true }));
    await flush();
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal").length).toBe(0);
    grid.remove();
  });

  it("clamps invalid column counts to a usable grid", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 0;
    const cells = [document.createElement("div"), document.createElement("div")];
    grid.append(...cells);
    document.body.append(grid);
    await grid.updateComplete;
    await flush();
    expect(grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal").length).toBe(1);
    grid.remove();
  });
});


describe("strata-overlay accessibility", () => {
  it("renders a semantic article and omits unsafe title links", async () => {
    const overlay = (await mount("strata-overlay")) as HTMLElement & { title: string; url: string; updateComplete: Promise<unknown> };
    overlay.title = "Accessible headline";
    overlay.url = "javascript:alert(1)";
    await overlay.updateComplete;
    expect(overlay.querySelector("article.strata-overlay")).not.toBeNull();
    expect(overlay.querySelector("h2")?.textContent).toBe("Accessible headline");
    expect(overlay.querySelector(".strata-overlay__title-link")).toBeNull();
    overlay.remove();
  });
  it("supports informative and decorative feature image alternatives", async () => {
    const overlay = (await mount("strata-overlay")) as HTMLElement & { feature_image: string; image_alt: string; updateComplete: Promise<unknown> };
    overlay.feature_image = "/cover.jpg";
    await overlay.updateComplete;
    expect(overlay.querySelector("img")?.getAttribute("alt")).toBe("");
    overlay.image_alt = "A river crossing a wide valley";
    await overlay.updateComplete;
    expect(overlay.querySelector("img")?.getAttribute("alt")).toBe("A river crossing a wide valley");
    overlay.remove();
  });
  it("labels metadata as a list", async () => {
    const overlay = (await mount("strata-overlay")) as HTMLElement & { author_name: string; updateComplete: Promise<unknown> };
    overlay.author_name = "Ana Ríos";
    await overlay.updateComplete;
    expect(overlay.querySelector('ul[aria-label="Article metadata"] li')?.textContent).toBe("Ana Ríos");
    overlay.remove();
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
    const panel = drawer.shadowRoot?.querySelector(".strata-drawer") as HTMLElement;
    expect(panel.getAttribute("role")).toBe("dialog");
    expect(panel.getAttribute("aria-labelledby")).toBe("strata-drawer-title");
    expect(drawer.shadowRoot?.activeElement?.tagName.toLowerCase()).toBe("strata-close-button");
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
    drawer.shadowRoot?.querySelector(".strata-drawer-backdrop")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    expect(drawer.open).toBe(true);
    drawer.closeOnOverlay = true;
    drawer.shadowRoot?.querySelector(".strata-drawer-backdrop")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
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
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(drawer.open).toBe(true);
    drawer.escClose = true;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(drawer.open).toBe(false);
    drawer.remove();
  });
});


describe("strata-card editorial layout", () => {
  it("keeps category, author, title, excerpt and metadata in a consistent content column", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string; feature_image: string; tag_name: string; author_name: string;
      excerpt: string; published_at: string; reading_time: string;
      media_width: string; aspect_ratio: string; updateComplete: Promise<unknown>;
    };
    card.title = "Editorial headline";
    card.feature_image = "/feature.jpg";
    card.tag_name = "Reportaje";
    card.author_name = "Ana Ríos";
    card.excerpt = "A supporting description for the story.";
    card.published_at = "12 Nov 2026";
    card.reading_time = "5 min read";
    card.media_width = "is-one-third";
    card.aspect_ratio = "video";
    await card.updateComplete;
    expect(card.querySelector(".strata-card__content")).toBeTruthy();
    expect(card.querySelector(".strata-card__category")).toBeTruthy();
    expect(card.querySelector(".strata-card__author")).toBeTruthy();
    expect(card.querySelector(".strata-card__title-link h3")?.textContent).toBe("Editorial headline");
    expect(card.querySelector(".strata-card__excerpt")?.textContent).toContain("supporting description");
    expect(card.querySelectorAll(".strata-card__meta-item")).toHaveLength(2);
    expect(card.querySelector(".strata-card__figure--one-third")).toBeTruthy();
    expect(card.querySelector("figure.strata-card__figure--ratio-video")).toBeTruthy();
    card.remove();
  });

  it("keeps optional metadata absent when no values are supplied", async () => {
    const card = (await mount("strata-card")) as HTMLElement & { updateComplete: Promise<unknown> };
    expect(card.querySelector(".strata-card__category")).toBeNull();
    expect(card.querySelector(".strata-card__author")).toBeNull();
    expect(card.querySelector(".strata-card__meta")).toBeNull();
    card.remove();
  });
});

describe("strata-card variant consistency", () => {
  it("maps horizontal, reversed and bottom media placements without losing orientation", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      feature_image: string; media_align: string; media_width: string;
      inline_mobile: boolean; updateComplete: Promise<unknown>;
    };
    card.feature_image = "/feature.jpg";
    const cases = [
      ["left", "is-one-third", false, "strata-card__container--responsive-row", "strata-card__figure--one-third"],
      ["right", "is-one-quarter", false, "strata-card__container--responsive-row-reverse", "strata-card__figure--one-quarter"],
      ["left", "is-half", true, "strata-card__container--row", "strata-card__figure--one-half"],
      ["right", "is-two-fifths", true, "strata-card__container--row-reverse", "strata-card__figure--two-fifths"],
      ["bottom", "is-half", false, "strata-card__container--column-reverse", "strata-card__figure--flexible"],
      ["left", "is-full", false, "strata-card__container--column", "strata-card__figure--full"],
      ["bottom", "is-full", false, "strata-card__container--column-reverse", "strata-card__figure--full"],
    ] as const;
    for (const [align, width, inline, containerClass, figureClass] of cases) {
      card.media_align = align;
      card.media_width = width;
      card.inline_mobile = inline;
      await card.updateComplete;
      expect(card.querySelector(".strata-card__container")?.classList.contains(containerClass)).toBe(true);
      expect(card.querySelector("figure")?.classList.contains(figureClass)).toBe(true);
    }
    card.remove();
  });

  it("applies every size and density modifier and keeps optional surface treatments independent", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      size: string; density: string; bordered: boolean; elevation: boolean;
      updateComplete: Promise<unknown>;
    };
    for (const size of ["small", "medium", "large", "hero"]) {
      card.size = size; await card.updateComplete;
      expect(card.querySelector(".strata-card")?.classList.contains(`strata-card--size-${size}`)).toBe(true);
    }
    for (const density of ["normal", "compact", "minimal"]) {
      card.density = density; await card.updateComplete;
      expect(card.querySelector(".strata-card")?.classList.contains(`strata-card--density-${density}`)).toBe(true);
    }
    card.bordered = true; card.elevation = true; await card.updateComplete;
    expect(card.querySelector(".strata-card")?.classList.contains("strata-card--bordered")).toBe(true);
    expect(card.querySelector(".strata-card")?.classList.contains("strata-card--elevated")).toBe(true);
    card.remove();
  });

  it("sets aspect ratio on the frame and accepts a dedicated alternative description", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      feature_image: string; image_alt: string; aspect_ratio: string;
      updateComplete: Promise<unknown>;
    };
    card.feature_image = "/feature.jpg"; card.image_alt = "Fence across a field";
    for (const ratio of ["monitor", "square", "video"]) {
      card.aspect_ratio = ratio; await card.updateComplete;
      expect(card.querySelector("figure")?.classList.contains(`strata-card__figure--ratio-${ratio}`)).toBe(true);
    }
    expect(card.querySelector("img")?.getAttribute("alt")).toBe("Fence across a field");
    card.remove();
  });
});
