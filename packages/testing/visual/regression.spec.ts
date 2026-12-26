import { test, expect } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("STRATA responsive layout", () => {
  test("catalog canvas remains usable at mobile width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(
      page.getByRole("navigation", { name: "Component navigation" }),
    ).toBeVisible();
    await expect(page.locator(".preview-stage strata-button")).toBeVisible();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  });

  test("Quick view lists every story and selects into the shared preview", async ({
    page,
  }) => {
    await page.goto("/#/button");
    const gallery = page.locator(".quick-view-gallery");
    await expect(gallery).toBeVisible();
    const cards = gallery.locator(".quick-view-card");
    const count = await cards.count();
    const label = await gallery
      .locator(".quick-view-gallery-count")
      .textContent();
    expect(count).toBe(Number(label?.match(/\d+/)?.[0]));
    expect(count).toBeGreaterThan(1);
    const first = cards.first().locator(".quick-view-card-select");
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await first.click();
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".preview-stage > strata-button")).toBeAttached();
  });

  // Quick view click works from a neutral starting component, and the shared
  // preview remounts when switching components via hash.
  for (const [fromId, toId] of [
    ["button", "card"],
    ["card", "grille"],
    ["avatar", "tile"],
  ]) {
    test(`Quick view selection switches the shared preview from ${fromId} to ${toId}`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      await page.goto(`/#/${fromId}`);
      await page.waitForTimeout(300);
      const cards = page.locator(".quick-view-card");
      await expect(cards.first()).toBeVisible();
      const target = cards
        .nth(Math.min(1, (await cards.count()) - 1))
        .locator(".quick-view-card-select");
      await target.click();
      await expect(target).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.locator(`.preview-stage > strata-${fromId}`),
      ).toBeAttached();

      await page.evaluate((hash) => (location.hash = hash), `#/${toId}`);
      await page.waitForTimeout(300);
      await expect(
        page.locator(`.preview-stage > strata-${toId}`),
      ).toBeAttached();
    });
  }

  test("Carousel main preview measures its host and displays slotted items", async ({
    page,
  }) => {
    await page.goto("/#/carousel");
    const carousel = page.locator(".preview-stage > strata-carousel");
    await expect(carousel).toBeAttached();

    const viewport = carousel.locator(".viewport");
    await expect(viewport).toBeVisible();

    const items = carousel.locator(":scope > article");
    await expect(items).toHaveCount(4);
    await expect(items.first()).toBeVisible();
    await expect(items.first()).toContainText("Editorial story");

    const layout = await page.evaluate(() => {
      const host = document.querySelector(".preview-stage > strata-carousel");
      const viewport = host?.shadowRoot?.querySelector(".viewport");
      const item = host?.querySelector(":scope > article");
      const hostBox = host?.getBoundingClientRect();
      const viewportBox = viewport?.getBoundingClientRect();
      const itemBox = item?.getBoundingClientRect();
      return {
        hostWidth: hostBox?.width ?? 0,
        viewportWidth: viewportBox?.width ?? 0,
        itemWidth: itemBox?.width ?? 0,
        itemHeight: itemBox?.height ?? 0,
      };
    });

    expect(layout.hostWidth).toBeGreaterThan(0);
    expect(layout.viewportWidth).toBeGreaterThan(0);
    expect(layout.itemWidth).toBeGreaterThan(100);
    expect(layout.itemHeight).toBeGreaterThan(100);
  });

  test("Carousel desktop item count matches the visible columns in Quick view", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/#/carousel");

    const story = page.locator(".quick-view-card").filter({
      hasText: "Desktop items · 2",
    });
    await expect(story).toBeVisible();
    await expect(story).toHaveClass(/wide/);
    await story.locator(".quick-view-card-select").click();

    const carousel = page.locator(".preview-stage > strata-carousel");
    await expect(carousel).toBeAttached();
    const measurements = await carousel.evaluate(async (element) => {
      const component = element as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      await component.updateComplete;
      const viewport = component.shadowRoot?.querySelector(
        ".viewport",
      ) as HTMLElement;
      const items = [...component.querySelectorAll(":scope > article")];
      const viewportRect = viewport.getBoundingClientRect();
      const first = items[0].getBoundingClientRect();
      const second = items[1].getBoundingClientRect();
      return {
        viewportWidth: viewport.clientWidth,
        firstWidth: first.width,
        secondWidth: second.width,
        secondRight: second.right,
        viewportRight: viewportRect.right,
      };
    });

    expect(measurements.viewportWidth).toBeGreaterThan(720);
    expect(measurements.firstWidth).toBeGreaterThan(300);
    expect(measurements.secondWidth).toBeGreaterThan(300);
    expect(measurements.secondRight).toBeLessThanOrEqual(
      measurements.viewportRight + 2,
    );
  });

  test("Carousel gap zero places adjacent items edge to edge", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/#/carousel");
    const story = page
      .locator(".quick-view-card")
      .filter({ hasText: "Gap · 0" });
    await expect(story).toHaveClass(/wide/);
    await story.locator(".quick-view-card-select").click();

    const carousel = page.locator(".preview-stage > strata-carousel");
    await expect(carousel).toBeAttached();
    const gap = await carousel.evaluate((element) => {
      const viewport = element.shadowRoot?.querySelector(".viewport");
      const items = [...element.querySelectorAll(":scope > article")];
      const first = items[0].getBoundingClientRect();
      const second = items[1].getBoundingClientRect();
      return {
        cssGap: viewport ? getComputedStyle(viewport).gap : "",
        distance: second.left - first.right,
      };
    });
    expect(gap.cssGap).toBe("0px");
    expect(Math.abs(gap.distance)).toBeLessThanOrEqual(1);
  });

  test("Carousel dot navigation uses circular indicators", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/#/carousel");
    const story = page
      .locator(".quick-view-card")
      .filter({
        has: page
          .locator(".quick-view-card-select")
          .filter({ hasText: /^Navigation · Dots$/ }),
      })
      .first();
    await expect(story).toHaveClass(/wide/);
    await story.locator(".quick-view-card-select").click();

    // Playwright's CSS engine pierces shadow DOM by default.
    const dots = page
      .locator(".preview-stage > strata-carousel")
      .locator(".strata-carousel__dot");
    await expect(dots.first()).toBeVisible();
    await expect(dots.nth(1)).toBeVisible();
    const activeDot = dots.first();
    const inactiveDot = dots.nth(1);
    await expect(activeDot).toBeVisible();
    await expect(inactiveDot).toBeVisible();
    // The interactive button is 32 × 32 px; the visible mark is an
    // 8 × 8 px circular indicator centered within it.
    await expect(activeDot).toHaveCSS("border-radius", "50%");
    await expect(activeDot).toHaveCSS("width", "32px");
    await expect(activeDot).toHaveCSS("height", "32px");
    const mark = await inactiveDot.evaluate((el) => {
      const style = window.getComputedStyle(el, "::before");
      return {
        width: style.width,
        height: style.height,
        borderRadius: style.borderRadius,
        backgroundColor: style.backgroundColor,
        opacity: style.opacity,
      };
    });
    expect(mark.width).toBe("8px");
    expect(mark.height).toBe("8px");
    expect(mark.borderRadius).toBe("50%");
    expect(mark.opacity).toBe("0.55");
  });

  test("Slideshow keeps its ratio and adapts controls to its container", async ({
    page,
  }) => {
    await page.goto("/#/slideshow");
    const metrics = await page.evaluate(async () => {
      const slideshow = document.createElement(
        "strata-slideshow",
      ) as HTMLElement & {
        navigation: "none" | "dots" | "arrows-dots";
        updateComplete: Promise<unknown>;
      };
      slideshow.style.width = "720px";
      slideshow.setAttribute("navigation", "arrows-dots");
      slideshow.innerHTML =
        "<article>First slide</article>" +
        "<article>Second slide</article>" +
        "<article>Third slide</article>";
      document.body.append(slideshow);
      await slideshow.updateComplete;
      slideshow.shadowRoot
        ?.querySelector("slot")
        ?.dispatchEvent(new Event("slotchange"));
      await slideshow.updateComplete;
      await customElements.whenDefined("strata-icon-button");
      // Wait for the arrow controls to render inside the viewport.
      let arrows = slideshow.shadowRoot?.querySelectorAll(
        "strata-icon-button",
      );
      for (let i = 0; !arrows || arrows.length < 2 && i < 50; i++) {
        await new Promise((resolve) => setTimeout(resolve, 50));
        arrows = slideshow.shadowRoot?.querySelectorAll(
          "strata-icon-button",
        );
      }
      const arrow = arrows?.[1] as HTMLElement;
      const viewport = slideshow.shadowRoot?.querySelector(
        ".viewport",
      ) as HTMLElement;
      const slide = slideshow.querySelector("article") as HTMLElement;
      const desktop = {
        width: viewport.getBoundingClientRect().width,
        height: viewport.getBoundingClientRect().height,
        arrowWidth: getComputedStyle(arrow).width,
        slideOverflow: getComputedStyle(slide).overflow,
      };
      slideshow.style.width = "360px";
      await new Promise((resolve) =>
        requestAnimationFrame(() => resolve(null)),
      );
      const mobileArrowWidth = getComputedStyle(arrow).width;
      slideshow.navigation = "none";
      await slideshow.updateComplete;
      const navigationHidden =
        !slideshow.shadowRoot?.querySelector(".controls");
      slideshow.remove();
      return { desktop, mobileArrowWidth, navigationHidden };
    });

    expect(metrics.desktop.width).toBe(720);
    expect(metrics.desktop.height).toBeCloseTo(405, 0);
    expect(metrics.desktop.arrowWidth).toBe("36px");
    expect(metrics.desktop.slideOverflow).toBe("hidden");
    expect(metrics.mobileArrowWidth).toBe("36px");
    expect(metrics.navigationHidden).toBe(true);
  });

  test("card keeps a consistent gap between media and content in every layout", async ({
    page,
  }) => {
    await page.goto("/#/card");
    const launcher = page.locator(".preview-stage > .preview-launch");
    if (await launcher.count()) await launcher.click();

    const card = page.locator(".preview-stage > strata-card");
    await expect(card).toBeAttached();

    for (const viewport of [
      { width: 1280, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);

      for (const layout of [
        { align: "left", width: "is-half" },
        { align: "right", width: "is-half" },
        { align: "bottom", width: "is-half" },
        { align: "left", width: "is-full" },
      ]) {
        const gap = await card.evaluate(async (element, config) => {
          const component = element as HTMLElement & {
            feature_image: string;
            media_align: string;
            media_width: string;
            elevation: boolean;
            updateComplete: Promise<unknown>;
          };
          component.feature_image =
            "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
          component.media_align = config.align;
          component.media_width = config.width;
          component.elevation = true;
          await component.updateComplete;
          const container = component.querySelector(".strata-card__container")!;
          return Number.parseFloat(getComputedStyle(container).gap);
        }, layout);

        expect(
          gap,
          `media/content gap for ${layout.align} / ${layout.width} at ${viewport.width}px`,
        ).toBeGreaterThan(0);
      }
    }
  });

  test("modal preview mounts its overlay content", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/#/modal");
    await page.locator(".preview-stage > .preview-launch").click();
    await page.waitForTimeout(300);
    // Modal renders its dialog content inside the shared preview stage.
    await expect(page.locator(".preview-stage > strata-modal")).toBeAttached();
    await expect(
      page.locator(".preview-stage > strata-modal [role=dialog]"),
    ).toBeAttached();
  });

  test("modal title keeps clearance from the close control on mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/modal");
    await page.locator(".preview-stage > .preview-launch").click();

    const modal = page.locator(".preview-stage > strata-modal");
    await expect(modal).toBeAttached();
    const header = modal.locator(".strata-modal__header");
    await expect(header).toBeVisible();

    const paddingRight = await header.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).paddingRight),
    );
    expect(paddingRight).toBeGreaterThanOrEqual(48);
  });

  test("tile preview mounts its content", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/#/tile");
    await page.waitForTimeout(300);
    await expect(page.locator(".preview-stage > strata-tile")).toBeAttached();
    await expect(
      page.locator(".preview-stage > strata-tile .strata-tile"),
    ).toBeAttached();
  });

  test("Quick view first card keeps the shared preview for grille", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.goto("/#/grille");
    await page
      .locator(".quick-view-card")
      .first()
      .locator(".quick-view-card-select")
      .click();
    await expect(
      page.locator(".preview-stage strata-grille article").first(),
    ).toBeAttached();
  });

  test("Playground collapse handle remains visible and aligned at 320px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/#/button");
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
    const handle = page.locator(".edge-handle");
    await handle.click();
    const panel = page.locator(".playground-popover");
    await expect(panel).toBeVisible();
    await expect(handle).toBeVisible();
    const panelBox = await panel.boundingBox();
    const handleBox = await handle.boundingBox();
    expect(panelBox).not.toBeNull();
    expect(handleBox).not.toBeNull();
    expect(handleBox!.x).toBeGreaterThanOrEqual(0);
    expect(handleBox!.x).toBeLessThanOrEqual(panelBox!.x);
    expect(handleBox!.x + handleBox!.width).toBeGreaterThan(panelBox!.x);
  });

  test("catalog retains the workspace at desktop width", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await expect(page.locator(".sidebar")).toBeVisible();
    await page.getByRole("button", { name: "Open Playground" }).click();
    await expect(
      page.locator(".playground-popover .controls-panel"),
    ).toBeVisible();
    await expect(page.locator(".preview-block")).toBeVisible();
  });
});
