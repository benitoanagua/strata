import { test, expect } from "@playwright/test";

/**
 * Container-query contract for strata-carousel. The carousel is its own named
 * query container, so responsive rules must target descendants (the track),
 * never the query container itself. Measure rendered card widths at three
 * container sizes to catch regressions that DOM-only tests cannot observe.
 */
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
        <div id="carousel-probe" style="width:${width}px;max-width:none">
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
    await carousel.evaluate(
      (element) =>
        (element as HTMLElement & { updateComplete: Promise<unknown> })
          .updateComplete,
    );
    await page.waitForTimeout(100);

    const metrics = await carousel.evaluate((element) => {
      const container = element.shadowRoot!.querySelector<HTMLElement>(
        ".carousel",
      )!;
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
    expect(ratio).toBeGreaterThan(
      scenario.expectedRatio - scenario.tolerance,
    );
    expect(ratio).toBeLessThan(
      scenario.expectedRatio + scenario.tolerance,
    );
  });
}
