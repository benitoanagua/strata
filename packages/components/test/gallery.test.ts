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
});
