import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

/**
 * Contract for strata-tooltip: capsule geometry, dark overlay surface,
 * four-side positioning with viewport flip/clamp, and — critically — the
 * bubble renders in a body-level floating layer so no ancestor overflow,
 * transform or contain box can clip it.
 */

async function gotoTooltip(page: Page) {
  await stubRemoteFonts(page);
  await page.goto("/#/tooltip", { waitUntil: "domcontentloaded" });
  const launcher = page.locator(".preview-stage > .preview-launch");
  if (await launcher.count()) await launcher.click();
  const tip = page.locator(".preview-stage > strata-tooltip");
  await expect(tip).toBeAttached();
  await page.waitForTimeout(300);
  return tip;
}

async function openBubble(page: Page) {
  const bubble = page.locator(".strata-tooltip__bubble[data-open='true']");
  await expect(bubble).toBeVisible();
  return bubble;
}

for (const theme of ["light", "dark"] as const) {
  test(`capsule bubble with dark surface and light text (${theme})`, async ({
    page,
  }) => {
    const tip = await gotoTooltip(page);
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
    }, theme);
    await tip.locator(".strata-tooltip").hover();
    const bubble = await openBubble(page);

    const metrics = await bubble.evaluate((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        radius: parseFloat(style.borderTopLeftRadius) || 0,
        height: rect.height,
        width: rect.width,
        background: style.backgroundColor,
        color: style.color,
      };
    });
    // Capsule: radius reaches at least half the height; compact box.
    expect(metrics.radius).toBeGreaterThanOrEqual(metrics.height / 2);
    expect(metrics.height).toBeLessThanOrEqual(40);
    expect(metrics.width).toBeLessThanOrEqual(256); // max-width 16rem
    // Dark surface + light text in BOTH themes (overlay roles).
    const lum = (rgb: string) => {
      const m = rgb.match(/[\d.]+/g)!.map(Number);
      const [r, g, b] = m.slice(0, 3).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const bg = lum(metrics.background);
    const fg = lum(metrics.color);
    const ratio = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    expect(bg).toBeLessThan(fg); // dark bubble, light text
  });
}

test("positions on all four sides and flips near the viewport edge", async ({
  page,
}) => {
  const tip = await gotoTooltip(page);
  const inner = tip.locator(".strata-tooltip");

  for (const position of ["top", "bottom", "left", "right"] as const) {
    await tip.evaluate(async (el, pos) => {
      const tooltip = el as HTMLElement & {
        position: string;
        updateComplete: Promise<unknown>;
      };
      tooltip.position = pos;
      await tooltip.updateComplete;
    }, position);
    await inner.hover();
    const bubble = await openBubble(page);
    await expect(bubble).toHaveAttribute("data-side", position);
    const [b, t] = await Promise.all([
      bubble.boundingBox(),
      inner.boundingBox(),
    ]);
    expect(b).toBeTruthy();
    expect(t).toBeTruthy();
    // Bubble sits on the requested side of the trigger.
    if (position === "top") expect(b!.y + b!.height).toBeLessThanOrEqual(t!.y);
    if (position === "bottom")
      expect(b!.y).toBeGreaterThanOrEqual(t!.y + t!.height);
    if (position === "left") expect(b!.x + b!.width).toBeLessThanOrEqual(t!.x);
    if (position === "right")
      expect(b!.x).toBeGreaterThanOrEqual(t!.x + t!.width);
    // Inside the viewport.
    expect(b!.x).toBeGreaterThanOrEqual(0);
    expect(b!.y).toBeGreaterThanOrEqual(0);
    expect(b!.x + b!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
    expect(b!.y + b!.height).toBeLessThanOrEqual(
      page.viewportSize()!.height + 1,
    );
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
  }
});

test("flips to the opposite side when the preferred side lacks room", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 500 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  // A trigger pinned to the top edge: "top" has no room, so the bubble must
  // flip to "bottom".
  await page.evaluate(async () => {
    const clip = document.createElement("div");
    clip.style.cssText = "position:fixed;left:200px;top:4px;";
    const tip = document.createElement("strata-tooltip");
    tip.setAttribute("text", "Flipped");
    tip.setAttribute("position", "top");
    (tip as HTMLElement & { delay: number }).delay = 0;
    tip.innerHTML = '<button id="flip-trigger" type="button">Target</button>';
    clip.appendChild(tip);
    document.body.appendChild(clip);
    await (tip as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    (document.getElementById("flip-trigger") as HTMLElement).focus();
  });
  const bubble = page.locator(".strata-tooltip__bubble[data-open='true']");
  await expect(bubble).toBeVisible({ timeout: 3000 });
  await expect(bubble).toHaveAttribute("data-side", "bottom");
});

test("is not clipped by overflow, transform or contain ancestors", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.evaluate(async () => {
    // A pathological clipping box: overflow hidden + transform (which would
    // trap a naive position:fixed descendant) + contain.
    const clip = document.createElement("div");
    clip.id = "clip-box";
    clip.style.cssText =
      "position:fixed;left:40px;top:120px;width:120px;height:60px;overflow:hidden;transform:translateZ(0);contain:layout paint;";
    const tip = document.createElement("strata-tooltip");
    tip.setAttribute("text", "Escaped");
    tip.setAttribute("position", "bottom");
    (tip as HTMLElement & { delay: number }).delay = 0;
    tip.innerHTML = '<button id="clip-trigger" type="button">Target</button>';
    clip.appendChild(tip);
    document.body.appendChild(clip);
    await (tip as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    (document.getElementById("clip-trigger") as HTMLElement).focus();
  });
  const bubble = page.locator(".strata-tooltip__bubble[data-open='true']");
  await expect(bubble).toBeVisible({ timeout: 3000 });
  const metrics = await bubble.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return {
      // null proves the fixed bubble is viewport-anchored: a trapped fixed
      // element reports its transformed/contained ancestor as offsetParent.
      offsetParent: (el as HTMLElement).offsetParent
        ? (el as HTMLElement).offsetParent!.tagName
        : null,
      inLayer: Boolean(el.closest("[data-strata-floating]")),
      box: { x: rect.x, y: rect.y, right: rect.right, bottom: rect.bottom },
    };
  });
  expect(metrics.offsetParent).toBeNull();
  expect(metrics.inLayer).toBe(true);
  // Sane viewport-anchored geometry despite the clipping ancestor.
  expect(metrics.box.x).toBeGreaterThanOrEqual(0);
  expect(metrics.box.y).toBeGreaterThanOrEqual(0);
  expect(metrics.box.right).toBeLessThanOrEqual(1280 + 1);
  expect(metrics.box.bottom).toBeLessThanOrEqual(900 + 1);
});

test("reduced motion removes the transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const tip = await gotoTooltip(page);
  await tip.locator(".strata-tooltip").hover();
  const bubble = await openBubble(page);
  const transition = await bubble.evaluate(
    (el) => getComputedStyle(el).transitionDuration,
  );
  expect(transition).toBe("0s");
});
