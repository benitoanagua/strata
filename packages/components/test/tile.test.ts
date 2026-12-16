import { describe, it, expect, afterEach } from "vitest";
import "../src/extras/tile.js";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-tile contract", () => {
  it("aligns Overlay text and metadata with the selected horizontal alignment", async () => {
    const overlay = (await mount("strata-tile")) as HTMLElement & {
      align: string;
      updateComplete: Promise<unknown>;
    };
    const root = overlay.querySelector(".strata-tile")!;
    for (const align of ["start", "center", "end"]) {
      overlay.align = align;
      await overlay.updateComplete;
      expect(root.classList.contains(`strata-tile--align-${align}`)).toBe(true);
    }
    overlay.remove();
  });
  it("always keeps the contrast scrim and inherits the active token theme", async () => {
    const overlay = (await mount("strata-tile")) as HTMLElement & {
      title: string;
      updateComplete: Promise<unknown>;
    };
    overlay.title = "Hero";
    await overlay.updateComplete;
    const root = overlay.querySelector(".strata-tile")!;
    expect(root.classList.contains("strata-tile--fill-full")).toBe(true);
    expect(root.className).not.toContain("fill-none");
    expect(root.className).not.toContain("theme-light");
    expect(root.className).not.toContain("theme-dark");
    overlay.remove();
  });
  it("renders category and each metadata value automatically when supplied", async () => {
    const overlay = (await mount("strata-tile")) as HTMLElement & {
      tag_name: string;
      tag_url: string;
      author_name: string;
      published_at: string;
      reading_time: string;
      updateComplete: Promise<unknown>;
    };
    overlay.tag_name = "Reportaje";
    overlay.tag_url = "/category/reportaje";
    overlay.author_name = "Ana";
    overlay.published_at = "2026-01-01";
    overlay.reading_time = "4 min";
    await overlay.updateComplete;
    expect(
      overlay
        .querySelector(".strata-tile__category-link")
        ?.getAttribute("href"),
    ).toBe("/category/reportaje");
    expect(
      [...overlay.querySelectorAll(".strata-tile__meta-item")].map(
        (item) => item.textContent,
      ),
    ).toEqual(["Ana", "2026-01-01", "4 min"]);
    overlay.author_name = "";
    await overlay.updateComplete;
    expect(
      [...overlay.querySelectorAll(".strata-tile__meta-item")].map(
        (item) => item.textContent,
      ),
    ).toEqual(["2026-01-01", "4 min"]);
    overlay.remove();
  });
  it("keeps grayscale on the image layer and supports informative/decorative alternatives", async () => {
    const overlay = (await mount("strata-tile")) as HTMLElement & {
      feature_image: string;
      image_alt: string;
      monochrome: boolean;
      updateComplete: Promise<unknown>;
    };
    overlay.feature_image = "/sample.jpg";
    await overlay.updateComplete;
    expect(
      overlay.querySelector("img.strata-tile__image")?.getAttribute("alt"),
    ).toBe("");
    expect(
      overlay
        .querySelector(".strata-tile")
        ?.classList.contains("strata-tile--monochrome"),
    ).toBe(true);
    overlay.image_alt = "Landscape";
    overlay.monochrome = false;
    await overlay.updateComplete;
    expect(overlay.querySelector("img")?.getAttribute("alt")).toBe("Landscape");
    expect(
      overlay
        .querySelector(".strata-tile")
        ?.classList.contains("strata-tile--monochrome"),
    ).toBe(false);
    overlay.remove();
  });
});

describe("strata-tile accessibility", () => {
  it("renders a semantic article and omits unsafe title links", async () => {
    const overlay = (await mount("strata-tile")) as HTMLElement & {
      title: string;
      url: string;
      updateComplete: Promise<unknown>;
    };
    overlay.title = "Accessible headline";
    overlay.url = "javascript:alert(1)";
    await overlay.updateComplete;
    expect(overlay.querySelector("article.strata-tile")).not.toBeNull();
    expect(overlay.querySelector("h2")?.textContent).toBe(
      "Accessible headline",
    );
    expect(overlay.querySelector(".strata-tile__title-link")).toBeNull();
    overlay.remove();
  });
  it("supports informative and decorative feature image alternatives", async () => {
    const overlay = (await mount("strata-tile")) as HTMLElement & {
      feature_image: string;
      image_alt: string;
      updateComplete: Promise<unknown>;
    };
    overlay.feature_image = "/cover.jpg";
    await overlay.updateComplete;
    expect(overlay.querySelector("img")?.getAttribute("alt")).toBe("");
    overlay.image_alt = "A river crossing a wide valley";
    await overlay.updateComplete;
    expect(overlay.querySelector("img")?.getAttribute("alt")).toBe(
      "A river crossing a wide valley",
    );
    overlay.remove();
  });
  it("labels metadata as a list", async () => {
    const overlay = (await mount("strata-tile")) as HTMLElement & {
      author_name: string;
      updateComplete: Promise<unknown>;
    };
    overlay.author_name = "Ana Ríos";
    await overlay.updateComplete;
    expect(
      overlay.querySelector('ul[aria-label="Article metadata"] li')
        ?.textContent,
    ).toBe("Ana Ríos");
    overlay.remove();
  });
});
