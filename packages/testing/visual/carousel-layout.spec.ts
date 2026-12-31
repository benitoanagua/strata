import { test, expect } from "@playwright/test";

for (const scenario of [
  { name: "compact", width: 400, expectedRatio: 1, tolerance: 0.08 },
  { name: "standard", width: 640, expectedRatio: 0.45, tolerance: 0.08 },
  { name: "expanded", width: 1000, expectedRatio: 0.28, tolerance: 0.08 },
]) {
  test(`carousel uses the ${scenario.name} container composition`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: scenario.width + 160,
      height: 900,
    });
    await page.goto("/#/carousel", { waitUntil: "domcontentloaded" });

    const stage = page.locator(".preview-stage");
    await expect(stage).toBeVisible();
    await stage.evaluate((element, width) => {
      element.innerHTML = `
          <div id="carousel-probe" style="width:${width}px;max-width:none;flex:none">
            <strata-carousel navigation="none">
              <article>One</article>
              <article>Two</article>
              <article>Three</article>
            </strata-carousel>
          </div>
        `;
    }, scenario.width);

    const carousel = stage.locator("#carousel-probe strata-carousel");
    await expect(carousel).toBeAttached();
    await carousel.evaluate((element) => {
      return (element as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;
    });
    await page.waitForTimeout(100);

    const metrics = await carousel.evaluate((element) => {
      const container =
        element.shadowRoot!.querySelector<HTMLElement>(".carousel")!;
      const track = element.shadowRoot!.querySelector<HTMLElement>(".track")!;
      const firstCard = element.querySelector<HTMLElement>("article")!;
      return {
        containerWidth: container.getBoundingClientRect().width,
        trackWidth: track.getBoundingClientRect().width,
        cardWidth: firstCard.getBoundingClientRect().width,
      };
    });

    expect(metrics.containerWidth).toBeGreaterThan(0);
    expect(metrics.trackWidth).toBeGreaterThanOrEqual(
      metrics.containerWidth - 20,
    );
    const ratio = metrics.cardWidth / metrics.containerWidth;
    expect(ratio).toBeGreaterThan(scenario.expectedRatio - scenario.tolerance);
    expect(ratio).toBeLessThan(scenario.expectedRatio + scenario.tolerance);
  });
}

test("carousel loop wraps seamlessly with multiple visible items", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#/carousel", { waitUntil: "domcontentloaded" });

  const stage = page.locator(".preview-stage");
  await expect(stage).toBeVisible();
  await stage.evaluate((element) => {
    element.innerHTML = `
      <div id="loop-probe" style="width:900px;max-width:none;flex:none">
        <strata-carousel loop navigation="arrows-dots" gap="medium">
          <article>Item 1</article>
          <article>Item 2</article>
          <article>Item 3</article>
          <article>Item 4</article>
          <article>Item 5</article>
          <article>Item 6</article>
        </strata-carousel>
      </div>`;
  });

  const carousel = stage.locator("#loop-probe strata-carousel");
  await expect(carousel).toBeAttached();
  await carousel.evaluate((element) => {
    return (element as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
  });
  await page.waitForTimeout(150);

  // The layout must fit several cards per view, so the loop needs one clone
  // per visible card on each edge — not a single clone.
  const geometry = await carousel.evaluate((element) => {
    const carouselEl = element as HTMLElement & {
      shadowRoot: ShadowRoot | null;
    };
    const container =
      carouselEl.shadowRoot!.querySelector<HTMLElement>(".carousel")!;
    const first = element.querySelector<HTMLElement>("article")!;
    const cloneCount =
      carouselEl.shadowRoot!.querySelectorAll("[data-clone]").length;
    const itemWidth = first.getBoundingClientRect().width;
    const containerWidth = container.getBoundingClientRect().width;
    const gap = 16; // gap="medium"
    const visible = Math.max(
      1,
      Math.floor((containerWidth + gap) / (itemWidth + gap)),
    );
    return { cloneCount, visible, itemWidth, containerWidth };
  });
  expect(geometry.visible).toBeGreaterThan(1);
  expect(geometry.cloneCount).toBe(2 * Math.min(geometry.visible, 6));

  const activeIndex = () =>
    carousel.evaluate((element) => {
      const dots = Array.from(
        (element as HTMLElement).shadowRoot!.querySelectorAll<HTMLElement>(
          ".strata-carousel__dot",
        ),
      );
      return dots.findIndex((dot) => dot.hasAttribute("data-active"));
    });
  const itemOffsetFromViewport = (position: number) =>
    carousel.evaluate((element, index) => {
      const viewport = (
        element as HTMLElement
      ).shadowRoot!.querySelector<HTMLElement>(".viewport")!;
      const item = element.querySelectorAll<HTMLElement>("article")[index]!;
      return Math.abs(
        item.getBoundingClientRect().left -
          viewport.getBoundingClientRect().left,
      );
    }, position);

  const nextButton = carousel.locator(".strata-carousel__arrow").last();
  const previousButton = carousel.locator(".strata-carousel__arrow").first();

  // Resting offset includes the viewport's scroll-padding; a seamless wrap
  // must reproduce the exact same offset, not necessarily zero.
  const restingOffset0 = await itemOffsetFromViewport(0);

  // Walk to the last real item (index = count - 1).
  for (let i = 0; i < 5; i++) {
    await nextButton.click();
    await page.waitForTimeout(120);
  }
  expect(await activeIndex()).toBe(5);
  const restingOffset5 = await itemOffsetFromViewport(5);

  // One more "next" must wrap to the first item and land back at the start.
  await nextButton.click();
  await expect.poll(async () => activeIndex(), { timeout: 2000 }).toBe(0);
  await expect
    .poll(async () => itemOffsetFromViewport(0), { timeout: 2000 })
    .toBeCloseTo(restingOffset0, 0);

  // "Previous" from the first item wraps to the last real item.
  await previousButton.click();
  await expect.poll(async () => activeIndex(), { timeout: 2000 }).toBe(5);
  await expect
    .poll(async () => itemOffsetFromViewport(5), { timeout: 2000 })
    .toBeCloseTo(restingOffset5, 0);
});
