import { test, expect, type Page } from "@playwright/test";

/**
 * Capsule contract for strata-badge — validated on the *rendered* geometry,
 * not on the declared CSS value. A capsule has straight sides and
 * semicircular ends: hit-testing proves the corners are fully rounded while
 * the flanks stay straight. `border-radius: 50%` would fail the near-top
 * probe (it produces an ellipse), and any rectangular radius fails the
 * corner probe.
 */

const VARIANTS = [
  '<strata-badge label="Default"></strata-badge>',
  '<strata-badge tone="error" label="Error"></strata-badge>',
  '<strata-badge tone="warning" label="Warning"></strata-badge>',
  '<strata-badge tone="success" label="Success"></strata-badge>',
  '<strata-badge tone="info" label="Info"></strata-badge>',
  '<strata-badge hue="auto" label="Automático"></strata-badge>',
  '<strata-badge hue="red" label="Rojo"></strata-badge>',
  '<strata-badge hue="orange" label="Naranja"></strata-badge>',
  '<strata-badge hue="yellow" label="Amarillo"></strata-badge>',
  '<strata-badge hue="green" label="Verde"></strata-badge>',
  '<strata-badge hue="blue" label="Azul"></strata-badge>',
  '<strata-badge hue="indigo" label="Índigo"></strata-badge>',
  '<strata-badge hue="violet" label="Violeta"></strata-badge>',
  '<strata-badge removable label="Quitar"></strata-badge>',
  '<strata-badge interactive label="Toggle"></strata-badge>',
  '<strata-badge interactive pressed label="Activo"></strata-badge>',
  '<strata-badge href="#/badge" label="Enlace"></strata-badge>',
  '<strata-badge disabled label="Inactivo"></strata-badge>',
].join("");

const VARIANT_COUNT = VARIANTS.split("<strata-badge").length - 1;

interface BadgeProbe {
  index: number;
  width: number;
  height: number;
  radiusPx: number;
  /** Deep corner must be outside the capsule. */
  cornerOutside: boolean;
  /** Just inside the top edge near the rounded end: inside for a capsule,
      outside for a 50% ellipse. */
  nearTopInside: boolean;
  /** Mid-height left flank: inside (straight side). */
  flankInside: boolean;
}

async function probeBadges(page: Page): Promise<BadgeProbe[]> {
  return page.locator(".preview-stage").evaluate((stage) => {
    return Array.from(stage.querySelectorAll("strata-badge"))
      .map((host, index) => {
        const inner = host.shadowRoot?.querySelector(".strata-badge");
        if (!inner) return null;
        const rect = inner.getBoundingClientRect();
        const style = getComputedStyle(inner);
        const radiusPx = parseFloat(style.borderTopLeftRadius) || 0;
        // ShadowRoot.elementFromPoint pierces the shadow boundary, so a hit
        // only counts when it lands on the inner .strata-badge shape itself
        // (or its content). The rectangular host box never counts: outside
        // the painted capsule the probe falls through to the host.
        const shadowRoot = host.shadowRoot as ShadowRoot & {
          elementFromPoint?: (x: number, y: number) => Element | null;
        };
        const at = (fx: number, fy: number) => {
          const hit = shadowRoot.elementFromPoint
            ? shadowRoot.elementFromPoint(rect.left + fx, rect.top + fy)
            : document.elementFromPoint(rect.left + fx, rect.top + fy);
          return hit === inner || inner.contains(hit);
        };
        const h = rect.height;
        return {
          index,
          width: rect.width,
          height: h,
          radiusPx,
          cornerOutside: !at(1.5, 1.5),
          nearTopInside: at(h * 0.45, Math.max(1, h * 0.08)),
          flankInside: at(1.5, h / 2),
        } satisfies BadgeProbe;
      })
      .filter((p): p is BadgeProbe => p !== null);
  });
}

async function mountVariants(page: Page) {
  await page.goto("/#/badge", { waitUntil: "domcontentloaded" });
  await page.locator(".preview-stage").evaluate((stage, html) => {
    stage.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px">' +
      html +
      "</div>";
  }, VARIANTS);
  const badges = page.locator(".preview-stage strata-badge");
  await expect(badges).toHaveCount(VARIANT_COUNT);
  await page.waitForTimeout(300);
  return badges;
}

for (const theme of ["light", "dark"] as const) {
  test(`all badge variants render as real capsules (${theme})`, async ({
    page,
  }) => {
    await mountVariants(page);
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
    }, theme);
    await page.waitForTimeout(100);

    const probes = await probeBadges(page);
    expect(probes).toHaveLength(VARIANT_COUNT);
    for (const probe of probes) {
      const label = `badge ${probe.index}`;
      // Compact horizontal chip: wider than tall, sane height.
      expect(probe.height, label).toBeLessThanOrEqual(30);
      expect(probe.width, label).toBeGreaterThan(probe.height);
      // Rendered radius reaches at least half the height (semicircular end).
      expect(probe.radiusPx, label).toBeGreaterThanOrEqual(probe.height / 2);
      // Hit-test geometry: rounded corner, straight flank, capsule end.
      expect(probe.cornerOutside, `${label} corner is not rounded`).toBe(true);
      expect(probe.nearTopInside, `${label} end is elliptical`).toBe(true);
      expect(probe.flankInside, `${label} flank is not solid`).toBe(true);
    }
  });
}
