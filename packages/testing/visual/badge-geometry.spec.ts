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

const TONE_BADGES = [
  '<strata-badge tone="error" label="Error"></strata-badge>',
  '<strata-badge tone="warning" label="Warning"></strata-badge>',
  '<strata-badge tone="success" label="Success"></strata-badge>',
  '<strata-badge tone="info" label="Info"></strata-badge>',
].join("");

const HUE_BADGES = [
  '<strata-badge hue="red" label="Rojo"></strata-badge>',
  '<strata-badge hue="green" label="Verde"></strata-badge>',
  '<strata-badge hue="blue" label="Azul"></strata-badge>',
].join("");

interface BadgeColors {
  background: string;
  color: string;
}

async function probeColors(page: Page): Promise<BadgeColors[]> {
  return page.locator(".preview-stage strata-badge").evaluateAll((hosts) =>
    hosts.map((host) => {
      const inner = host.shadowRoot?.querySelector(".strata-badge");
      const style = getComputedStyle(inner as Element);
      return { background: style.backgroundColor, color: style.color };
    }),
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function rgbToHex(rgb: string): string {
  const m = rgb.match(/\d+/g)!.map(Number);
  return (
    "#" +
    m
      .slice(0, 3)
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(hexToRgb(a)), luminance(hexToRgb(b))].sort(
    (x, y) => y - x,
  );
  return (l1 + 0.05) / (l2 + 0.05);
}

for (const theme of ["light", "dark"] as const) {
  test(`semantic tones are solid chips, hues stay tinted (${theme})`, async ({
    page,
  }) => {
    await page.goto("/#/badge", { waitUntil: "domcontentloaded" });
    // The preview canvas scopes its own theme: data-theme on .canvas wins
    // over the document root for everything inside the stage.
    await page.locator(".canvas").evaluate((el, t) => {
      el.setAttribute("data-theme", t);
    }, theme);
    await page.locator(".preview-stage").evaluate((stage, html) => {
      stage.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px">' +
        html +
        "</div>";
    }, TONE_BADGES + HUE_BADGES);
    await page.waitForTimeout(300);

    const tones = ["error", "warning", "success", "info"] as const;
    const hues = ["red", "green", "blue"] as const;
    const tokens = await page.locator(".canvas").evaluate(
      (canvas, { tones, hues }) => {
        const cs = getComputedStyle(canvas);
        const read = (name: string) => cs.getPropertyValue(name).trim();
        return {
          solid: Object.fromEntries(
            tones.map((t) => [t, read(`--strata-color-status-${t}-solid`)]),
          ),
          onSolid: Object.fromEntries(
            tones.map((t) => [t, read(`--strata-color-status-${t}-on-solid`)]),
          ),
          tint: Object.fromEntries(
            hues.map((h) => [h, read(`--strata-tag-${h}-tint`)]),
          ),
          ink: Object.fromEntries(
            hues.map((h) => [h, read(`--strata-tag-${h}-ink`)]),
          ),
        };
      },
      { tones: [...tones], hues: [...hues] },
    );

    const colors = await probeColors(page);
    expect(colors).toHaveLength(7);

    tones.forEach((tone, i) => {
      const solid = tokens.solid[tone];
      const onSolid = tokens.onSolid[tone];
      expect(solid, `${tone} solid token`).toMatch(/^#[0-9a-f]{6}$/i);
      // Rendered chip paints exactly the solid token, not a tint.
      expect(rgbToHex(colors[i].background), `${tone} background`).toBe(
        solid.toLowerCase(),
      );
      expect(rgbToHex(colors[i].color), `${tone} foreground`).toBe(
        onSolid.toLowerCase(),
      );
      // WCAG AA on the real rendered pair.
      expect(
        contrast(rgbToHex(colors[i].color), rgbToHex(colors[i].background)),
        `${tone} contrast`,
      ).toBeGreaterThanOrEqual(4.5);
    });

    hues.forEach((hue, i) => {
      const probe = colors[tones.length + i];
      // Category hues keep the tinted editorial treatment.
      expect(rgbToHex(probe.background), `${hue} tint`).toBe(
        tokens.tint[hue].toLowerCase(),
      );
      expect(rgbToHex(probe.color), `${hue} ink`).toBe(
        tokens.ink[hue].toLowerCase(),
      );
    });

    // Semantic/category differentiation: same-family hues never resolve to
    // the status solid fill (red≠error, green≠success, blue≠info).
    const pairs: Array<[number, number, string]> = [
      [0, 4, "red hue vs error solid"],
      [1, 5, "green hue vs success solid"],
      [2, 6, "blue hue vs info solid"],
    ];
    for (const [toneIdx, hueIdx, label] of pairs) {
      expect(colors[hueIdx].background, label).not.toBe(
        colors[toneIdx].background,
      );
    }
  });
}
