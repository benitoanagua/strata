import { test, expect, type Page } from "@playwright/test";

async function stubRemoteFonts(page: Page) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
    route.fulfill({ status: 200, contentType: "text/css", body: "" }),
  );
}

async function seedTheme(page: Page, theme: string) {
  await page.addInitScript((value) => {
    document.documentElement.setAttribute("data-theme", value);
  }, theme);
}

async function mountGallery(
  page: Page,
  id: string,
  {
    width,
    layout = "masonry",
    columns = 3,
    lightbox = true,
  }: { width: number; layout?: string; columns?: number; lightbox?: boolean },
) {
  await page.evaluate(
    ({ id, width, layout, columns, lightbox }) => {
      const previous = document.getElementById(id);
      if (previous) previous.remove();
      const wrapper = document.createElement("div");
      wrapper.id = id;
      wrapper.style.cssText = `width:${width}px;max-width:100%;`;
      const grid = document.createElement("strata-gallery");
      grid.setAttribute("layout", layout);
      grid.setAttribute("columns", String(columns));
      if (!lightbox) grid.setAttribute("lightbox", "false");
      grid.innerHTML =
        '<figure><img alt="Montañas al amanecer" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Montañas al amanecer</figcaption></figure>' +
        '<figure><img alt="Costa rocosa" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Costa rocosa</figcaption></figure>' +
        '<figure><img alt="Bosque nebuloso" src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=640"><figcaption>Bosque nebuloso</figcaption></figure>' +
        '<figure><img alt="Desierto al atardecer" src="https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900"><figcaption>Desierto al atardecer</figcaption></figure>' +
        '<figure><img alt="Lago de montaña" src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=640"><figcaption>Lago de montaña</figcaption></figure>' +
        '<figure><img alt="Valle escondido" src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900"><figcaption>Valle escondido</figcaption></figure>';
      wrapper.appendChild(grid);
      document.body.appendChild(wrapper);
    },
    { id, width, layout, columns, lightbox },
  );
  const host = page.locator(`#${id} strata-gallery`);
  await host.waitFor({ state: "visible" });
  // Wait for all images to finish loading so natural dimensions are known.
  await page.evaluate((id) => {
    const host = document.getElementById(id);
    if (!host) return;
    const imgs = host.querySelectorAll("img");
    return Promise.all(
      Array.from(imgs).map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      }),
    );
  }, id);
  await page.waitForTimeout(300);
  return host;
}

/** Reads computed metrics from the gallery's slotted images and captions. */
async function galleryMetrics(page: Page, id: string) {
  return page.locator(`#${id} strata-gallery`).evaluate((host) => {
    const figures = Array.from(host.querySelectorAll<HTMLElement>("figure"));
    const images = Array.from(host.querySelectorAll<HTMLImageElement>("img"));
    const captions = Array.from(
      host.querySelectorAll<HTMLElement>("figcaption"),
    );
    return {
      figureCount: figures.length,
      imageCount: images.length,
      captionCount: captions.length,
      images: images.map((img) => {
        const s = getComputedStyle(img);
        const r = img.getBoundingClientRect();
        return {
          width: Math.round(r.width),
          height: Math.round(r.height),
          objectFit: s.objectFit,
          aspectRatio: s.aspectRatio,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        };
      }),
      captions: captions.map((c) => c.textContent?.trim() ?? ""),
    };
  });
}

function isIntegerPx(value: string): boolean {
  const num = parseFloat(value);
  return Number.isFinite(num) && Number.isInteger(num);
}

test.describe("Gallery visual validation", () => {
  const THEMES = ["light", "dark"] as const;

  for (const theme of THEMES) {
    test.describe(`theme: ${theme}`, () => {
      test.beforeEach(async ({ page }) => {
        await stubRemoteFonts(page);
        await seedTheme(page, theme);
        await page.goto("/", { waitUntil: "domcontentloaded" });
      });

      test("renders images with captions and preserved aspect ratios", async ({
        page,
      }) => {
        const id = `gallery-images-${theme}`;
        await mountGallery(page, id, { width: 800, layout: "masonry" });
        const m = await galleryMetrics(page, id);
        expect(m.figureCount).toBe(6);
        expect(m.imageCount).toBe(6);
        expect(m.captionCount).toBe(6);
        expect(m.captions).toContain("Montañas al amanecer");
        expect(m.captions).toContain("Costa rocosa");
        for (const img of m.images) {
          expect(img.objectFit).toBe("cover");
          expect(img.naturalWidth).toBeGreaterThan(0);
          expect(img.naturalHeight).toBeGreaterThan(0);
          // Width and height should be positive real pixels.
          expect(img.width).toBeGreaterThan(0);
          expect(img.height).toBeGreaterThan(0);
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("uniform layout forces consistent aspect ratio cells", async ({
        page,
      }) => {
        const id = `gallery-uniform-${theme}`;
        await mountGallery(page, id, { width: 800, layout: "uniform" });
        const m = await galleryMetrics(page, id);
        expect(m.figureCount).toBe(6);
        for (const img of m.images) {
          // All images in uniform layout should fill their cell (cover).
          expect(img.objectFit).toBe("cover");
          expect(img.width).toBeGreaterThan(0);
          expect(img.height).toBeGreaterThan(0);
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("grid layout renders all images without distortion", async ({
        page,
      }) => {
        const id = `gallery-grid-${theme}`;
        await mountGallery(page, id, { width: 800, layout: "grid" });
        const m = await galleryMetrics(page, id);
        expect(m.figureCount).toBe(6);
        expect(m.imageCount).toBe(6);
        for (const img of m.images) {
          expect(img.objectFit).toBe("cover");
          expect(img.width).toBeGreaterThan(0);
          expect(img.height).toBeGreaterThan(0);
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("mosaic layout respects data-size variants", async ({ page }) => {
        const id = `gallery-mosaic-${theme}`;
        await page.evaluate(
          ({ id }) => {
            const previous = document.getElementById(id);
            if (previous) previous.remove();
            const wrapper = document.createElement("div");
            wrapper.id = id;
            wrapper.style.cssText = `width:800px;max-width:100%;`;
            const grid = document.createElement("strata-gallery");
            grid.setAttribute("layout", "mosaic");
            grid.setAttribute("columns", "4");
            grid.innerHTML =
              '<figure data-size="large"><img alt="Montañas al amanecer" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Montañas al amanecer</figcaption></figure>' +
              '<figure data-size="small"><img alt="Costa rocosa" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Costa rocosa</figcaption></figure>' +
              '<figure data-size="medium"><img alt="Bosque nebuloso" src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=640"><figcaption>Bosque nebuloso</figcaption></figure>' +
              '<figure data-size="small"><img alt="Desierto al atardecer" src="https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900"><figcaption>Desierto al atardecer</figcaption></figure>';
            wrapper.appendChild(grid);
            document.body.appendChild(wrapper);
          },
          { id },
        );
        const host = page.locator(`#${id} strata-gallery`);
        await host.waitFor({ state: "visible" });
        await page.waitForTimeout(300);
        const m = await galleryMetrics(page, id);
        expect(m.figureCount).toBe(4);
        for (const img of m.images) {
          expect(img.objectFit).toBe("cover");
          expect(img.width).toBeGreaterThan(0);
          expect(img.height).toBeGreaterThan(0);
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("lightbox opens and shows the selected image", async ({ page }) => {
        const id = `gallery-lightbox-${theme}`;
        await mountGallery(page, id, { width: 800, lightbox: true });
        // Click the second figure.
        await page.locator(`#${id} figure`).nth(1).click();
        await page.waitForTimeout(300);
        const dialog = page.locator(`#${id} strata-gallery dialog`);
        await expect(dialog).toHaveAttribute("open", "");
        const counter = page.locator(`#${id} strata-gallery .counter`);
        await expect(counter).toHaveText("2 / 6");
        // Caption should be visible in the lightbox.
        const caption = page.locator(`#${id} strata-gallery .caption`);
        await expect(caption).toHaveText("Costa rocosa");
        await page.locator(`#${id}`).screenshot();
      });

      test("closes lightbox with close button", async ({ page }) => {
        const id = `gallery-close-${theme}`;
        await mountGallery(page, id, { width: 800, lightbox: true });
        await page.locator(`#${id} figure`).first().click();
        await page.waitForTimeout(300);
        await expect(
          page.locator(`#${id} strata-gallery dialog`),
        ).toHaveAttribute("open", "");
        await page.locator(`#${id} strata-gallery .close`).click();
        await page.waitForTimeout(300);
        await expect(
          page.locator(`#${id} strata-gallery dialog`),
        ).not.toHaveAttribute("open");
      });

      test("images have lazy loading in the lightbox", async ({ page }) => {
        const id = `gallery-lazy-${theme}`;
        await mountGallery(page, id, { width: 800, lightbox: true });
        // Open lightbox to render lightbox images with loading attributes.
        await page.locator(`#${id} figure`).first().click();
        await page.waitForTimeout(300);
        const lightboxImg = page.locator(`#${id} strata-gallery .stage img`);
        await expect(lightboxImg).toHaveAttribute("loading", "lazy");
        await expect(lightboxImg).toHaveAttribute("decoding", "async");
      });

      test("all images visible in both themes with natural dimensions", async ({
        page,
      }) => {
        const id = `gallery-visibility-${theme}`;
        await mountGallery(page, id, { width: 800, layout: "masonry" });
        const m = await galleryMetrics(page, id);
        // No image should be missing (all should be present in DOM).
        expect(m.imageCount).toBe(6);
        for (const img of m.images) {
          expect(img.naturalWidth).toBeGreaterThan(0);
          expect(img.naturalHeight).toBeGreaterThan(0);
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("mosaic layout does not compress secondary elements", async ({
        page,
      }) => {
        const id = `gallery-mosaic-compression-${theme}`;
        await page.evaluate(
          ({ id }) => {
            const previous = document.getElementById(id);
            if (previous) previous.remove();
            const wrapper = document.createElement("div");
            wrapper.id = id;
            wrapper.style.cssText = `width:800px;max-width:100%;`;
            const grid = document.createElement("strata-gallery");
            grid.setAttribute("layout", "mosaic");
            grid.setAttribute("columns", "4");
            grid.innerHTML =
              '<figure data-size="large"><img alt="Montañas al amanecer" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Montañas al amanecer</figcaption></figure>' +
              '<figure data-size="small"><img alt="Costa rocosa" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Costa rocosa</figcaption></figure>' +
              '<figure data-size="medium"><img alt="Bosque nebuloso" src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=640"><figcaption>Bosque nebuloso</figcaption></figure>' +
              '<figure data-size="small"><img alt="Desierto al atardecer" src="https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900"><figcaption>Desierto al atardecer</figcaption></figure>';
            wrapper.appendChild(grid);
            document.body.appendChild(wrapper);
          },
          { id },
        );
        const host = page.locator(`#${id} strata-gallery`);
        await host.waitFor({ state: "visible" });
        await page.evaluate((id) => {
          const host = document.getElementById(id);
          if (!host) return;
          const imgs = host.querySelectorAll("img");
          return Promise.all(
            Array.from(imgs).map((img) => {
              if (img.complete) return Promise.resolve();
              return new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
              });
            }),
          );
        }, id);
        await page.waitForTimeout(300);
        // Verify no figure collapses to near-zero height.
        const minHeights = await page
          .locator(`#${id} figure`)
          .evaluateAll((els) =>
            els.map((el) => {
              const s = getComputedStyle(el);
              return parseFloat(s.minHeight) || 0;
            }),
          );
        for (const mh of minHeights) {
          expect(mh).toBeGreaterThanOrEqual(120);
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("uniform layout shows captions without clipping", async ({
        page,
      }) => {
        const id = `gallery-uniform-caption-${theme}`;
        await page.evaluate(
          ({ id }) => {
            const previous = document.getElementById(id);
            if (previous) previous.remove();
            const wrapper = document.createElement("div");
            wrapper.id = id;
            wrapper.style.cssText = `width:800px;max-width:100%;`;
            const grid = document.createElement("strata-gallery");
            grid.setAttribute("layout", "uniform");
            grid.setAttribute("columns", "3");
            grid.innerHTML =
              '<figure><img alt="Largo" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900"><figcaption>Un título muy largo que debe mostrarse completamente sin ser recortado por el contenedor de la imagen, incluso en celdas pequeñas de la cuadrícula uniforme.</figcaption></figure>' +
              '<figure><img alt="Corto" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=640"><figcaption>Corto</figcaption></figure>';
            wrapper.appendChild(grid);
            document.body.appendChild(wrapper);
          },
          { id },
        );
        const host = page.locator(`#${id} strata-gallery`);
        await host.waitFor({ state: "visible" });
        await page.waitForTimeout(300);
        const captions = page.locator(`#${id} figcaption`);
        await expect(captions).toHaveCount(2);
        for (const cap of await captions.all()) {
          // Caption should not be truncated by max-height.
          const maxHeight = await cap.evaluate((el) => {
            const s = getComputedStyle(el);
            return s.maxHeight;
          });
          expect(maxHeight).toBe("none");
        }
        await page.locator(`#${id}`).screenshot();
      });
    });
  }
});
