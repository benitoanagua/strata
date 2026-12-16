import { describe, it, expect, afterEach } from "vitest";
import "../src/extras/tile.js";

type TileEl = HTMLElement & {
  src: string;
  title: string;
  href: string;
  alt: string;
  updateComplete: Promise<unknown>;
};

async function mount(): Promise<TileEl> {
  const el = document.createElement("strata-tile") as TileEl;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-tile", () => {
  it("renders a background image with an overlaid title and scrim", async () => {
    const tile = await mount();
    tile.src = "https://example.test/hero.jpg";
    tile.title = "Reportaje";
    await tile.updateComplete;
    const root = tile.shadowRoot!.querySelector(".strata-tile")!;
    const image = tile.shadowRoot!.querySelector<HTMLImageElement>(
      ".strata-tile__image",
    )!;
    expect(image.getAttribute("src")).toBe("https://example.test/hero.jpg");
    expect(image.getAttribute("alt")).toBe("");
    expect(
      tile.shadowRoot!.querySelector(".strata-tile__title")?.textContent,
    ).toBe("Reportaje");
    expect(tile.shadowRoot!.querySelector(".strata-tile__scrim")).toBeTruthy();
    expect(root.classList.contains("strata-tile")).toBe(true);
    tile.remove();
  });

  it("renders a plain container when no href is set", async () => {
    const tile = await mount();
    tile.title = "Solo";
    await tile.updateComplete;
    expect(tile.shadowRoot!.querySelector("div.strata-tile")).toBeTruthy();
    expect(tile.shadowRoot!.querySelector("a")).toBeNull();
    tile.remove();
  });

  it("renders an accessible anchor when href is set", async () => {
    const tile = await mount();
    tile.title = "Leer más";
    tile.href = "/article/1";
    await tile.updateComplete;
    const link = tile.shadowRoot!.querySelector("a.strata-tile")!;
    expect(link.getAttribute("href")).toBe("/article/1");
    expect(link.textContent).toContain("Leer más");
    tile.remove();
  });

  it("marks informative images with alt text", async () => {
    const tile = await mount();
    tile.src = "https://example.test/hero.jpg";
    tile.alt = "Vista del puerto";
    await tile.updateComplete;
    const image = tile.shadowRoot!.querySelector<HTMLImageElement>(
      ".strata-tile__image",
    )!;
    expect(image.getAttribute("alt")).toBe("Vista del puerto");
    tile.remove();
  });

  it("renders without an image element when src is empty", async () => {
    const tile = await mount();
    tile.title = "Fallback";
    await tile.updateComplete;
    expect(tile.shadowRoot!.querySelector(".strata-tile__image")).toBeNull();
    expect(tile.shadowRoot!.querySelector(".strata-tile")).toBeTruthy();
    tile.remove();
  });

  it("supports slotted supporting text", async () => {
    const tile = await mount();
    tile.title = "Guía";
    const note = document.createElement("span");
    note.slot = "";
    note.textContent = "5 min";
    tile.appendChild(note);
    await tile.updateComplete;
    expect(tile.shadowRoot!.querySelector("slot")).toBeTruthy();
    tile.remove();
  });
});
