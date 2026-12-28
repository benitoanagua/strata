import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";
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

describe("URL safety contract", () => {
  it("strata-card does not render a link for unsafe URLs", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.url = "javascript:alert(1)";
    await card.updateComplete;

    // An unsafe scheme is dropped by safeHref, so the root stays a section,
    // never an anchor carrying a javascript: URL.
    expect(card.shadowRoot?.querySelector("section")).toBeTruthy();
    expect(card.shadowRoot?.querySelector("a[href^='javascript']")).toBeNull();
    card.remove();
  });

  it("strata-card renders the sanitized URL as a link", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.url = "/docs/guide";
    await card.updateComplete;
    const link = card.shadowRoot?.querySelector("a");
    expect(link).toBeTruthy();
    expect(link!.getAttribute("href")).toBe("/docs/guide");

    card.url = "https://example.test/x";
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector("a")!.getAttribute("href")).toBe(
      "https://example.test/x",
    );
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
