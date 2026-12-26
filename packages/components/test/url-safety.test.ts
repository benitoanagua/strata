import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/tile.js";
import "../src/extras/card.js";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("URL safety contract", () => {
  it("strata-card strips javascript: URLs from title, media, author and tag links", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      url: string;
      feature_image: string;
      author_name: string;
      author_url: string;
      tag_name: string;
      tag_url: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Unsafe";
    card.url = "javascript:alert(1)";
    card.feature_image = "https://example.test/a.jpg";
    card.author_name = "Author";
    card.author_url = "/author/author";
    card.tag_name = "Tag";
    card.tag_url = "/tag/tag";
    await card.updateComplete;

    const hrefs = [...card.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs.length).toBeGreaterThanOrEqual(1);
    for (const href of hrefs) {
      expect(href ?? "").not.toMatch(/^\s*javascript:/i);
    }
    // Unsafe destinations are not rendered as empty or dangerous links.
    expect(card.querySelector("a.strata-card__title-link")).toBeNull();
    expect(card.querySelector("figure a")).toBeNull();
    card.remove();
  });

  it("strata-card omits unsafe image sources and renders an unlinked image safely", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      feature_image: string;
      image_alt: string;
      author_profile_image: string;
      author_name: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Unsafe media";
    card.feature_image = "javascript:alert(1)";
    card.author_name = "Author";
    card.author_profile_image = "data:image/svg+xml,<svg/>";
    await card.updateComplete;
    expect(card.querySelector(".strata-card__figure")).toBeNull();
    const avatar = card.querySelector("strata-avatar");
    expect(avatar).toBeTruthy();
    expect(avatar?.getAttribute("src") ?? "").not.toMatch(/^data:/i);

    card.feature_image = "https://example.test/safe.jpg";
    card.image_alt = "Landscape photograph";
    await card.updateComplete;
    expect(card.querySelector("img")?.getAttribute("src")).toBe(
      "https://example.test/safe.jpg",
    );
    expect(card.querySelector("img")?.getAttribute("alt")).toBe(
      "Landscape photograph",
    );
    expect(card.querySelector(".strata-card__figure a")).toBeNull();
    card.remove();
  });

  it("strata-card keeps safe and relative URLs", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      title: string;
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.title = "Safe";
    card.url = "/docs/guide";
    await card.updateComplete;
    expect(
      card.querySelector("a.strata-card__title-link")?.getAttribute("href"),
    ).toBe("/docs/guide");
    card.url = "https://example.test/x";
    await card.updateComplete;
    expect(
      card.querySelector("a.strata-card__title-link")?.getAttribute("href"),
    ).toBe("https://example.test/x");
    card.remove();
  });

  it("strata-tile strips javascript: urls and tag urls", async () => {
    const tile = (await mount("strata-tile")) as HTMLElement & {
      title: string;
      url: string;
      tag_name: string;
      tag_url: string;
      updateComplete: Promise<unknown>;
    };
    tile.title = "Tile";
    tile.url = "javascript:alert(1)";
    tile.tag_name = "Tag";
    tile.tag_url = "javascript:alert(1)";
    await tile.updateComplete;
    expect(tile.querySelector("a.strata-tile__title-link")).toBeNull();
    expect(tile.querySelector("a.strata-tile__category-link")).toBeNull();
    expect(tile.querySelector(".strata-tile__category-label")).toBeTruthy();
    tile.url = "https://example.test/x";
    await tile.updateComplete;
    expect(
      tile.querySelector("a.strata-tile__title-link")?.getAttribute("href"),
    ).toBe("https://example.test/x");
    tile.remove();
  });

  it("strata-tile renders the feature image as a semantic img", async () => {
    const tile = (await mount("strata-tile")) as HTMLElement & {
      feature_image: string;
      updateComplete: Promise<unknown>;
    };
    tile.feature_image = "https://example.test/hero.jpg";
    await tile.updateComplete;
    const image = tile.querySelector<HTMLImageElement>(
      "img.strata-tile__image",
    );
    expect(image?.getAttribute("src")).toBe("https://example.test/hero.jpg");
    tile.remove();
  });

  it("strata-button falls back to a native button for unsafe hrefs", async () => {
    const button = (await mount("strata-button")) as HTMLElement & {
      label: string;
      href: string;
      updateComplete: Promise<unknown>;
    };
    button.label = "Go";
    button.href = "javascript:alert(1)";
    await button.updateComplete;
    expect(button.querySelector("a")).toBeNull();
    expect(button.querySelector("button")).toBeTruthy();
    button.href = "https://example.test";
    await button.updateComplete;
    expect(button.querySelector("a")?.getAttribute("href")).toBe(
      "https://example.test",
    );
    button.remove();
  });
});
