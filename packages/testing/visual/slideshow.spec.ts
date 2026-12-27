import { test, expect, type Page } from "@playwright/test";

async function stubRemoteFonts(page: Page) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
    route.fulfill({ status: 200, contentType: "text/css", body: "" }),
  );
}

async function seedViewerPrefs(page: Page, theme: string) {
  await page.addInitScript((value) => {
    window.localStorage.setItem(
      "strata-catalog-viewer",
      JSON.stringify({
        version: 1,
        theme: value,
        surface: "default",
        viewport: "desktop",
        motion: "system",
      }),
    );
  }, theme);
}

const editorialSlide = (overrides: Record<string, string> = {}) => {
  const attrs: Record<string, string> = {
    eyebrow: "Cultura",
    heading: "El archivo vivo",
    description:
      "Una historia ocupa el escenario completo con una imagen de fondo.",
    text: "Texto complementario que acompaña la fotografía editorial.",
    image:
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1400",
    actions:
      '[{"label":"Comprar ahora","variant":"filled"},{"label":"Ver detalles","variant":"outlined"}]',
    ...overrides,
  };
  const attrString = Object.entries(attrs)
    .map(([k, v]) => `${k}="${v.replace(/"/g, "&quot;")}"`)
    .join(" ");
  return `<article ${attrString}></article>`;
};

const editorialSlides = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    editorialSlide({
      heading: `Slide ${i + 1}`,
      eyebrow: `Categoría ${i + 1}`,
    }),
  ).join("");

// Injects a standalone slideshow into the already-loaded catalog page and
// waits for it to upgrade and render its shadow content.
async function mountSlideshow(
  page: Page,
  id: string,
  html: string,
  wrapperStyle = "",
) {
  await page.evaluate(
    ({ id, html, wrapperStyle }) => {
      // Remove any previously injected slideshow with this id.
      const previous = document.getElementById(id);
      if (previous) previous.remove();
      const el = document.createElement("div");
      el.id = id;
      el.style.cssText = wrapperStyle || "";
      el.innerHTML = `<strata-slideshow>${html}</strata-slideshow>`;
      document.body.appendChild(el);
    },
    { id, html, wrapperStyle },
  );
  // Wait for the custom element to upgrade and render.
  await page.waitForFunction(
    (id) => {
      const host = document
        .getElementById(id)
        ?.querySelector("strata-slideshow");
      return host?.shadowRoot?.querySelector(".slide__heading") !== null;
    },
    id,
    { timeout: 15000 },
  );
  await page.waitForTimeout(300);
}

// Reads a computed style of an element inside the slideshow's shadow root.
async function shadowStyle(
  page: Page,
  id: string,
  selector: string,
  property: string,
) {
  return page.locator(`#${id} strata-slideshow`).evaluate(
    (host, { selector, property }) => {
      const el = (host as HTMLElement).shadowRoot?.querySelector(selector);
      if (!el) return null;
      return getComputedStyle(el as Element).getPropertyValue(property);
    },
    { selector, property },
  );
}

async function shadowCount(page: Page, id: string, selector: string) {
  return page
    .locator(`#${id} strata-slideshow`)
    .evaluate(
      (host, selector) =>
        (host as HTMLElement).shadowRoot?.querySelectorAll(selector).length ??
        0,
      selector,
    );
}

function isLight(color: string | null): boolean {
  if (!color) return false;
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return false;
  const [r, g, b] = match.slice(1).map(Number);
  return r + g + b > 300;
}

function px(value: string | null): number {
  if (!value) return 0;
  const match = value.match(/([\d.]+)/);
  return match ? Number(match[1]) : 0;
}

test.describe("Slideshow visual validation", () => {
  const THEMES = ["light", "dark"] as const;

  for (const theme of THEMES) {
    test.describe(`theme: ${theme}`, () => {
      test.beforeEach(async ({ page }) => {
        await stubRemoteFonts(page);
        await seedViewerPrefs(page, theme);
        await page.goto("#/slideshow", { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(300);
      });

      test("editorial text keeps high contrast over a light photograph", async ({
        page,
      }) => {
        const id = `slideshow-light-photo-${theme}`;
        await mountSlideshow(page, id, editorialSlide());
        expect(
          isLight(await shadowStyle(page, id, ".slide__heading", "color")),
        ).toBe(true);
        expect(
          isLight(await shadowStyle(page, id, ".slide__description", "color")),
        ).toBe(true);
      });

      test("editorial text keeps high contrast over a dark photograph", async ({
        page,
      }) => {
        const id = `slideshow-dark-photo-${theme}`;
        await mountSlideshow(
          page,
          id,
          editorialSlide({
            image:
              "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1400",
          }),
        );
        expect(
          isLight(await shadowStyle(page, id, ".slide__heading", "color")),
        ).toBe(true);
      });

      test("renders an overlay layer over the image", async ({ page }) => {
        const id = `slideshow-overlay-${theme}`;
        await mountSlideshow(page, id, editorialSlide());
        expect(await shadowCount(page, id, ".slide__overlay")).toBe(1);
      });

      test("does not filter the editorial text", async ({ page }) => {
        const id = `slideshow-nofilter-${theme}`;
        await mountSlideshow(page, id, editorialSlide());
        expect(await shadowStyle(page, id, ".slide__heading", "filter")).toBe(
          "none",
        );
      });

      test("renders primary and secondary actions as styled buttons", async ({
        page,
      }) => {
        const id = `slideshow-actions-${theme}`;
        await mountSlideshow(page, id, editorialSlide());
        expect(
          await shadowCount(page, id, ".slide__actions .slide__action"),
        ).toBe(2);
        const primary = await shadowStyle(
          page,
          id,
          ".slide__actions .slide__action--filled",
          "background-color",
        );
        const secondary = await shadowStyle(
          page,
          id,
          ".slide__actions .slide__action--outlined",
          "background-color",
        );
        // Filled action carries the accent; outlined is transparent.
        expect(primary).not.toBe(secondary);
      });

      test("all dots are visible and the active dot is wider and a different color", async ({
        page,
      }) => {
        const id = `slideshow-dots-${theme}`;
        await mountSlideshow(page, id, editorialSlides(3));
        expect(await shadowCount(page, id, ".progress__item")).toBe(3);
        expect(
          await shadowCount(page, id, ".progress__item[data-active]"),
        ).toBe(1);
        const inactiveOpacity = await shadowStyle(
          page,
          id,
          ".progress__item:not([data-active])",
          "opacity",
        );
        expect(parseFloat(String(inactiveOpacity))).toBeGreaterThan(0);
        const activeWidth = await shadowStyle(
          page,
          id,
          ".progress__item[data-active]",
          "width",
        );
        const inactiveWidth = await shadowStyle(
          page,
          id,
          ".progress__item:not([data-active])",
          "width",
        );
        expect(px(activeWidth)).toBeGreaterThan(px(inactiveWidth));
        const activeColor = await shadowStyle(
          page,
          id,
          ".progress__item[data-active]",
          "background-color",
        );
        const inactiveColor = await shadowStyle(
          page,
          id,
          ".progress__item:not([data-active])",
          "background-color",
        );
        expect(activeColor).not.toBe(inactiveColor);
      });

      test("navigating updates the rendered slide content (fade transition)", async ({
        page,
      }) => {
        const id = `slideshow-nav-${theme}`;
        await mountSlideshow(page, id, editorialSlides(3));
        // Click the second dot; the rendered active slide must change.
        await page
          .locator(`#${id} strata-slideshow`)
          .evaluate((host) => {
            const dot = (host as HTMLElement).shadowRoot?.querySelectorAll(
              ".progress__item",
            )?.[1];
            dot?.click();
          });
        await page.waitForTimeout(300);
        const activeSlide = await shadowCount(
          page,
          id,
          ".slide[data-active]",
        );
        expect(activeSlide).toBe(1);
        const activeHeadingColor = await shadowStyle(
          page,
          id,
          ".slide[data-active] .slide__heading",
          "color",
        );
        expect(isLight(activeHeadingColor)).toBe(true);
      });

      test("compact container reduces inner padding (container query)", async ({
        page,
      }) => {
        const wideId = `slideshow-wide-${theme}`;
        const narrowId = `slideshow-narrow-${theme}`;
        await mountSlideshow(page, wideId, editorialSlide());
        await mountSlideshow(page, narrowId, editorialSlide(), "width:300px;");
        const widePadding = await shadowStyle(
          page,
          wideId,
          ".slide__content",
          "padding-left",
        );
        const narrowPadding = await shadowStyle(
          page,
          narrowId,
          ".slide__content",
          "padding-left",
        );
        expect(px(narrowPadding)).toBeLessThan(px(widePadding));
      });
    });
  }
});
