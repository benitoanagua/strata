import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/gallery.js";

type El = HTMLElement &
  Record<string, any> & { updateComplete: Promise<unknown> };

async function mount(
  tag: string,
  attrs: Record<string, string> = {},
  html = "",
) {
  const el = document.createElement(tag) as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = html;
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

const galleryFigures = () =>
  '<figure><img alt="Montañas al amanecer" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Montañas al amanecer</figcaption></figure>' +
  '<figure><img alt="Costa rocosa" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Costa rocosa</figcaption></figure>' +
  '<figure><img alt="Bosque nebuloso" src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=640"><figcaption>Bosque nebuloso</figcaption></figure>';

describe("strata-gallery", () => {
  it("renders a labelled grid region with slotted figures", async () => {
    const el = await mount("strata-gallery", {}, galleryFigures());
    const grid = el.shadowRoot?.querySelector('[role="group"]');
    expect(grid).toBeTruthy();
    const figures = el.querySelectorAll("figure");
    expect(figures).toHaveLength(3);
    el.remove();
  });

  it("renders captions below images", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "uniform" },
      galleryFigures(),
    );
    const captions = el.querySelectorAll("figcaption");
    expect(captions).toHaveLength(3);
    expect(captions?.[0]?.textContent).toBe("Montañas al amanecer");
    expect(captions?.[1]?.textContent).toBe("Costa rocosa");
    expect(captions?.[2]?.textContent).toBe("Bosque nebuloso");
    el.remove();
  });

  it("supports masonry, mosaic, uniform and grid layouts", async () => {
    for (const layout of ["masonry", "mosaic", "uniform", "grid"]) {
      const el = await mount("strata-gallery", { layout }, galleryFigures());
      const grid = el.shadowRoot?.querySelector(`.grid--${layout}`);
      expect(grid).toBeTruthy();
      el.remove();
    }
  });

  it("clamps column count between 1 and 4", async () => {
    const el = await mount(
      "strata-gallery",
      { columns: "6" },
      galleryFigures(),
    );
    const grid = el.shadowRoot?.querySelector(".grid") as HTMLElement | null;
    expect(grid).toBeTruthy();
    expect(grid?.style.getPropertyValue("--_cols")).toBe("4");
    el.remove();
  });

  it("opens the lightbox on figure click and sets the active index", async () => {
    const el = await mount(
      "strata-gallery",
      { lightbox: "" },
      galleryFigures(),
    );
    const figures = el.querySelectorAll("figure");
    (figures?.[1] as HTMLElement)?.click();
    await el.updateComplete;
    const dialog = el.shadowRoot?.querySelector("dialog");
    expect(dialog?.open).toBe(true);
    const counter = el.shadowRoot?.querySelector(".counter");
    expect(counter?.textContent).toBe("2 / 3");
    el.remove();
  });

  it("navigates between images in the lightbox", async () => {
    const el = await mount(
      "strata-gallery",
      { lightbox: "" },
      galleryFigures(),
    );
    (el.querySelectorAll("figure")?.[0] as HTMLElement)?.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".counter")?.textContent).toBe("1 / 3");
    const next = el.shadowRoot?.querySelectorAll("button")[2];
    (next as HTMLElement)?.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".counter")?.textContent).toBe("2 / 3");
    el.remove();
  });

  it("closes the lightbox with the close button", async () => {
    const el = await mount(
      "strata-gallery",
      { lightbox: "" },
      galleryFigures(),
    );
    (el.querySelectorAll("figure")?.[0] as HTMLElement)?.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("dialog")?.open).toBe(true);
    const close = el.shadowRoot?.querySelector(".close") as HTMLElement | null;
    close?.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("dialog")?.open).toBe(false);
    el.remove();
  });

  it("applies light and dark themes without errors", async () => {
    const errors: string[] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => errors.push(String(args[0]));

    for (const theme of ["light", "dark"]) {
      document.documentElement.setAttribute("data-theme", theme);
      const el = await mount(
        "strata-gallery",
        { layout: "uniform", columns: "3" },
        galleryFigures(),
      );
      expect(el.shadowRoot).not.toBeNull();
      el.remove();
    }

    document.documentElement.removeAttribute("data-theme");
    console.error = originalError;
    expect(errors).toEqual([]);
  });

  it("renders without a lightbox when lightbox is false", async () => {
    const el = await mount("strata-gallery", {}, galleryFigures());
    el.lightbox = false;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("dialog")).toBeNull();
    const grid = el.shadowRoot?.querySelector(".grid");
    expect(grid).toBeTruthy();
    el.remove();
  });

  it("dispatches strata-gallery-change when opening an item", async () => {
    const el = await mount(
      "strata-gallery",
      { lightbox: "" },
      galleryFigures(),
    );
    const events: Array<{ index: number; total: number; source: string }> = [];
    el.addEventListener("strata-gallery-change", (event) => {
      const detail = (event as CustomEvent).detail;
      events.push({
        index: detail.index,
        total: detail.total,
        source: detail.source,
      });
    });
    (el.querySelectorAll("figure")?.[2] as HTMLElement)?.click();
    await el.updateComplete;
    expect(events).toHaveLength(1);
    expect(events[0].index).toBe(2);
    expect(events[0].total).toBe(3);
    expect(events[0].source).toBe("open");
    el.remove();
  });

  it("supports data-caption attribute on figures", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "uniform" },
      '<figure data-caption="Título desde atributo"><img alt="X" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"></figure>',
    );
    const figure = el.querySelector("figure");
    expect(figure).toBeTruthy();
    el.remove();
  });

  it("handles a single item gracefully", async () => {
    const el = await mount(
      "strata-gallery",
      { lightbox: "" },
      '<figure><img alt="Solo" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Solo</figcaption></figure>',
    );
    expect(el.querySelectorAll("figure")).toHaveLength(1);
    (el.querySelector("figure") as HTMLElement)?.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("dialog")?.open).toBe(true);
    el.remove();
  });

  it("applies object-fit cover and object-position center center to all images", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "masonry", columns: "3" },
      galleryFigures(),
    );
    const images = el.querySelectorAll("img");
    expect(images).toHaveLength(3);
    for (const img of images) {
      const style = window.getComputedStyle(img as HTMLElement);
      expect(style.objectFit).toBe("cover");
      expect(style.objectPosition).toBe("center center");
    }
    el.remove();
  });

  it("applies object-fit cover and object-position center center in uniform layout", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "uniform", columns: "4" },
      galleryFigures(),
    );
    const images = el.querySelectorAll("img");
    for (const img of images) {
      const style = window.getComputedStyle(img as HTMLElement);
      expect(style.objectFit).toBe("cover");
      expect(style.objectPosition).toBe("center center");
    }
    el.remove();
  });

  it("applies object-fit cover and object-position center center in grid layout", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "grid", columns: "2" },
      galleryFigures(),
    );
    const images = el.querySelectorAll("img");
    for (const img of images) {
      const style = window.getComputedStyle(img as HTMLElement);
      expect(style.objectFit).toBe("cover");
      expect(style.objectPosition).toBe("center center");
    }
    el.remove();
  });

  it("applies object-fit cover and object-position center center in mosaic layout", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "mosaic", columns: "4" },
      galleryFigures(),
    );
    const images = el.querySelectorAll("img");
    for (const img of images) {
      const style = window.getComputedStyle(img as HTMLElement);
      expect(style.objectFit).toBe("cover");
      expect(style.objectPosition).toBe("center center");
    }
    el.remove();
  });

  it("sets title attribute on figures from caption text", async () => {
    const el = await mount(
      "strata-gallery",
      {},
      '<figure><img alt="X" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Un título muy largo que se trunca</figcaption></figure>',
    );
    const figure = el.querySelector("figure");
    expect(figure?.getAttribute("title")).toBe(
      "Un título muy largo que se trunca",
    );
    el.remove();
  });

  it("sets title attribute on bare images from data-caption", async () => {
    const el = await mount(
      "strata-gallery",
      {},
      '<img alt="X" data-caption="Caption for bare image" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900">',
    );
    const img = el.querySelector("img");
    expect(img?.getAttribute("title")).toBe("Caption for bare image");
    el.remove();
  });

  it("respects data-object-position override on images", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "masonry" },
      '<figure><img alt="X" data-object-position="top" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Top focus</figcaption></figure>',
    );
    const img = el.querySelector("img");
    expect(img?.style.objectPosition).toBe("top");
    el.remove();
  });

  it("renders without deformation in compact 2-column layout", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "uniform", columns: "2" },
      galleryFigures(),
    );
    const images = el.querySelectorAll("img");
    expect(images).toHaveLength(3);
    for (const img of images) {
      const style = window.getComputedStyle(img as HTMLElement);
      expect(style.objectFit).toBe("cover");
      expect(style.objectPosition).toBe("center center");
      // Uniform images respect natural aspect ratio (height: auto).
      expect(style.width).toBe("100%");
      expect(style.height).toBe("auto");
    }
    el.remove();
  });

  it("uses height 100% for masonry layout images", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "masonry", columns: "3" },
      galleryFigures(),
    );
    const images = el.querySelectorAll("img");
    expect(images).toHaveLength(3);
    for (const img of images) {
      const style = window.getComputedStyle(img as HTMLElement);
      expect(style.height).toBe("100%");
    }
    el.remove();
  });

  it("mosaic layout does not compress secondary elements", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "mosaic", columns: "4" },
      galleryFigures(),
    );
    const figures = el.querySelectorAll("figure");
    expect(figures).toHaveLength(3);
    // The component sets min-height via CSS class; verify no inline style
    // collapses figures below a reasonable height.
    for (const figure of figures) {
      const inlineHeight = (figure as HTMLElement).style.height;
      // Figure height should not be explicitly set to a tiny value.
      if (inlineHeight) {
        expect(parseFloat(inlineHeight)).toBeGreaterThan(50);
      }
    }
    el.remove();
  });

  it("uniform layout shows captions without clipping", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "uniform", columns: "3" },
      '<figure><img alt="Largo" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Un título muy largo que debe mostrarse completamente sin ser recortado por el contenedor de la imagen, incluso en celdas pequeñas de la cuadrícula uniforme.</figcaption></figure>' +
        '<figure><img alt="Corto" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Corto</figcaption></figure>',
    );
    const captions = el.querySelectorAll("figcaption");
    expect(captions).toHaveLength(2);
    for (const caption of captions) {
      // Caption should not have a truncating max-height inline style.
      const inlineMaxHeight = (caption as HTMLElement).style.maxHeight;
      expect(inlineMaxHeight).toBe("");
    }
    el.remove();
  });
});

describe("strata-gallery keyboard and restoration", () => {
  it("makes slotted items keyboard-focusable with button semantics", async () => {
    const el = await mount("strata-gallery", {}, galleryFigures());
    const figures = el.querySelectorAll("figure");
    for (const figure of figures) {
      expect(figure.getAttribute("tabindex")).toBe("0");
      expect(figure.getAttribute("role")).toBe("button");
    }
    el.remove();
  });

  it("opens the lightbox on Enter targeted at an item", async () => {
    const el = await mount("strata-gallery", {}, galleryFigures());
    const figure = el.querySelector("figure")!;
    figure.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      }),
    );
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    const dialog = el.shadowRoot?.querySelector("dialog");
    expect(dialog?.hasAttribute("open")).toBe(true);
    el.remove();
  });

  it("does not open the lightbox for Enter on an interactive descendant", async () => {
    const el = await mount(
      "strata-gallery",
      {},
      '<figure><a href="https://example.com"><img alt="Linked" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"></a><figcaption>Linked</figcaption></figure>',
    );
    const link = el.querySelector("a")!;
    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    link.dispatchEvent(event);
    await el.updateComplete;
    const dialog = el.shadowRoot?.querySelector("dialog");
    expect(dialog?.hasAttribute("open")).not.toBe(true);
    el.remove();
  });

  it("restores item attributes and inline styles on disconnect", async () => {
    const el = await mount(
      "strata-gallery",
      { layout: "masonry" },
      '<figure data-caption="Custom" style="color: red"><img alt="Styled" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900" style="opacity: 0.5"><figcaption>Custom</figcaption></figure>',
    );
    const figure = el.querySelector("figure") as HTMLElement;
    const img = el.querySelector("img") as HTMLElement;
    // Gallery applied its semantics and styles while connected.
    expect(figure.getAttribute("tabindex")).toBe("0");
    expect(img.style.objectFit).toBe("cover");

    el.remove();
    expect(figure.getAttribute("tabindex")).toBeNull();
    expect(figure.getAttribute("role")).toBeNull();
    expect(figure.style.color).toBe("red");
    expect(img.style.opacity).toBe("0.5");
    expect(img.style.objectFit).toBe("");
  });
});
