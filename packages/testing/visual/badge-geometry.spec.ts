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

interface GroupRow {
  top: number;
  bottom: number;
}

/**
 * Badge groups must share one rhythm: the `.strata-badge-group` contract
 * (flex gap, never line-height) gives an identical row-gap and column-gap at
 * any width, so wrapped rows stay evenly spaced for 1, 2 or 3+ lines.
 */
for (const theme of ["light", "dark"] as const) {
  test(`badge groups keep a constant row/column rhythm (${theme})`, async ({
    page,
  }) => {
    await page.goto("/#/badge", { waitUntil: "domcontentloaded" });
    await page.locator(".canvas").evaluate((el, t) => {
      el.setAttribute("data-theme", t);
    }, theme);
    await page.locator(".preview-stage").evaluate((stage) => {
      stage.innerHTML = `
        <div class="strata-badge-group" id="g1" style="width:340px">
          <strata-badge label="Alpha"></strata-badge>
          <strata-badge label="Una etiqueta considerablemente más larga"></strata-badge>
          <strata-badge hue="green" label="Beta"></strata-badge>
          <strata-badge hue="red" label="Gamma"></strata-badge>
          <strata-badge hue="blue" label="Delta"></strata-badge>
          <strata-badge hue="violet" label="Epsilon"></strata-badge>
        </div>
        <div class="strata-badge-group" id="g2" style="width:560px">
          <strata-badge label="Solo"></strata-badge>
        </div>
        <div class="strata-badge-group" id="g3" style="width:180px">
          <strata-badge label="Uno"></strata-badge>
          <strata-badge label="Dos"></strata-badge>
          <strata-badge label="Tres"></strata-badge>
          <strata-badge label="Cuatro"></strata-badge>
          <strata-badge label="Cinco"></strata-badge>
          <strata-badge label="Seis"></strata-badge>
          <strata-badge label="Siete"></strata-badge>
          <strata-badge label="Ocho"></strata-badge>
        </div>`;
    });
    await page.waitForTimeout(300);
    const gaps = await page.locator(".preview-stage").evaluate((stage) => {
      const measure = (id: string) => {
        const group = stage.querySelector<HTMLElement>(`#${id}`)!;
        const style = getComputedStyle(group);
        const badges = Array.from(group.querySelectorAll("strata-badge")).map(
          (host) => {
            const inner = host.shadowRoot!.querySelector(".strata-badge")!;
            const r = inner.getBoundingClientRect();
            return {
              left: r.left,
              right: r.right,
              top: r.top,
              bottom: r.bottom,
            };
          },
        );
        // Cluster badges into visual rows by vertical overlap.
        const rows: GroupRow[] = [];
        for (const b of badges) {
          const row = rows.find((r) => b.top < r.bottom && b.bottom > r.top);
          if (row) {
            row.top = Math.min(row.top, b.top);
            row.bottom = Math.max(row.bottom, b.bottom);
          } else rows.push({ top: b.top, bottom: b.bottom });
        }
        rows.sort((a, b) => a.top - b.top);
        const rowGaps: number[] = [];
        for (let i = 1; i < rows.length; i++)
          rowGaps.push(rows[i].top - rows[i - 1].bottom);
        const colGaps: number[] = [];
        const byRow = new Map<number, typeof badges>();
        for (const b of badges) {
          const row = rows.findIndex(
            (r) => b.top < r.bottom && b.bottom > r.top,
          );
          const key = rows[row].top;
          (byRow.get(key) ?? byRow.set(key, []).get(key)!).push(b);
        }
        for (const rowBadges of byRow.values()) {
          rowBadges.sort((a, b) => a.left - b.left);
          for (let i = 1; i < rowBadges.length; i++)
            colGaps.push(rowBadges[i].left - rowBadges[i - 1].right);
        }
        return {
          rowCount: rows.length,
          rowGap: parseFloat(style.rowGap) || parseFloat(style.gap) || 0,
          columnGap: parseFloat(style.columnGap) || parseFloat(style.gap) || 0,
          rowGaps,
          colGaps,
        };
      };
      return { g1: measure("g1"), g2: measure("g2"), g3: measure("g3") };
    });

    for (const [id, g] of Object.entries(gaps)) {
      // Row and column gaps resolve to the same token value.
      expect(g.rowGap, `${id} row-gap`).toBe(g.columnGap);
      expect(g.rowGap, `${id} gap magnitude`).toBeGreaterThan(0);
      // Measured separations match the declared gap on every wrapped row.
      for (const gap of g.rowGaps)
        expect(gap, `${id} measured row gap`).toBeCloseTo(g.rowGap, 0);
      for (const gap of g.colGaps)
        expect(gap, `${id} measured column gap`).toBeCloseTo(g.columnGap, 0);
    }
    // The fixture actually exercised 1, 2 and 3+ row wraps.
    expect(gaps.g2.rowCount).toBe(1);
    expect(gaps.g1.rowCount).toBeGreaterThanOrEqual(2);
    expect(gaps.g3.rowCount).toBeGreaterThanOrEqual(3);
  });
}

/**
 * `.strata-stack` gives host-composed sections (header + badge group) a
 * title→content gap that stays clearly larger than the badge row rhythm,
 * so the three levels — rule, title, group — read as separate bands.
 */
test("strata-stack separates a section title from its badge group", async ({
  page,
}) => {
  await page.goto("/#/badge", { waitUntil: "domcontentloaded" });
  await page.locator(".preview-stage").evaluate((stage) => {
    stage.innerHTML = `
      <section class="strata-stack" style="width:340px">
        <div id="hdr">Procedencia</div>
        <div class="strata-badge-group" id="g">
          <strata-badge label="Fuente sintética A" hue="blue"></strata-badge>
          <strata-badge label="Fuente sintética B" hue="green"></strata-badge>
          <strata-badge label="Relación: caso" hue="violet"></strata-badge>
          <strata-badge label="Etiqueta considerablemente más larga" hue="red"></strata-badge>
          <strata-badge label="Fuente sintética C" hue="indigo"></strata-badge>
          <strata-badge label="Fuente sintética D" hue="orange"></strata-badge>
        </div>
      </section>`;
  });
  await page.waitForTimeout(300);
  const m = await page.locator(".preview-stage").evaluate((stage) => {
    const section = stage.querySelector<HTMLElement>(".strata-stack")!;
    const stackGap = parseFloat(getComputedStyle(section).rowGap);
    const headerBottom = stage
      .querySelector<HTMLElement>("#hdr")!
      .getBoundingClientRect().bottom;
    const chips = Array.from(
      stage.querySelectorAll<HTMLElement>("#g strata-badge"),
    ).map((host) =>
      host.shadowRoot!.querySelector(".strata-badge")!.getBoundingClientRect(),
    );
    const firstTop = Math.min(...chips.map((r) => r.top));
    const rows = [...new Set(chips.map((r) => Math.round(r.top)))].sort(
      (a, b) => a - b,
    );
    const rowGaps: number[] = [];
    for (let i = 1; i < rows.length; i++) {
      const prevBottom = Math.max(
        ...chips
          .filter((r) => Math.round(r.top) === rows[i - 1])
          .map((r) => r.bottom),
      );
      rowGaps.push(rows[i] - prevBottom);
    }
    return {
      stackGap,
      titleGap: firstTop - headerBottom,
      rowGaps,
      rowCount: rows.length,
    };
  });
  // The fixture wrapped into multiple badge rows.
  expect(m.rowCount).toBeGreaterThanOrEqual(2);
  // Title→group separation equals the stack token gap…
  expect(m.titleGap).toBeCloseTo(m.stackGap, 0);
  // …and stays clearly larger than every internal badge row gap.
  for (const gap of m.rowGaps) expect(m.titleGap).toBeGreaterThan(gap + 4);
});

/**
 * Semantic tones lead with the shared StatusIndicator: warning=triangle,
 * error=square, success=circle, info=diamond — one primitive, four
 * geometries, identical 8px boxes, optically centered, separated from the
 * label by the chip gap, inked with the chip's on-solid color. Taxonomy
 * (hue) badges carry no indicator.
 */
const STATUS_GEOMETRY: Record<string, { radius?: string; clip?: string }> = {
  warning: { clip: "polygon(50% 0%, 100% 100%, 0% 100%)" },
  error: { radius: "2px" },
  success: { radius: "50%" },
  info: { clip: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" },
};

for (const theme of ["light", "dark"] as const) {
  test(`semantic badges use StatusIndicator geometries (${theme})`, async ({
    page,
  }) => {
    await page.goto("/#/badge", { waitUntil: "domcontentloaded" });
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
    }, theme);
    await page.locator(".preview-stage").evaluate((stage, html) => {
      stage.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px">' +
        html +
        "</div>";
    }, TONE_BADGES + HUE_BADGES);
    await page.waitForTimeout(300);

    const probes = await page.locator(".preview-stage").evaluate((stage) => {
      return Array.from(stage.querySelectorAll("strata-badge")).map((host) => {
        const chip = host.shadowRoot!.querySelector(".strata-badge")!;
        const ind = host.shadowRoot!.querySelector(".strata-status-indicator");
        const chipRect = chip.getBoundingClientRect();
        if (!ind) return { hasInd: false };
        const indRect = ind.getBoundingClientRect();
        const indStyle = getComputedStyle(ind);
        const chipStyle = getComputedStyle(chip);
        // First text node after the indicator is the label.
        const label = Array.from(chip.childNodes).find(
          (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
        ) as Text | undefined;
        let labelLeft = Infinity;
        if (label) {
          const range = document.createRange();
          range.selectNodeContents(label);
          labelLeft = range.getBoundingClientRect().left;
        }
        return {
          hasInd: true,
          status: ind.getAttribute("data-status"),
          ariaHidden: ind.getAttribute("aria-hidden"),
          width: indRect.width,
          height: indRect.height,
          radius: indStyle.borderTopLeftRadius,
          clip: indStyle.clipPath,
          chipCenterY: chipRect.top + chipRect.height / 2,
          indCenterY: indRect.top + indRect.height / 2,
          chipGap: parseFloat(chipStyle.columnGap) || 0,
          textGap: labelLeft - indRect.right,
          indColor: indStyle.color,
          inkColor: chipStyle.color,
        };
      });
    });

    const indProbes = probes.filter((p) => p.hasInd);
    const hueProbes = probes.filter((p) => !p.hasInd);
    // 4 semantic tones carry the indicator; hues carry none.
    expect(indProbes).toHaveLength(4);
    expect(hueProbes.length).toBeGreaterThanOrEqual(3);
    for (const p of indProbes) {
      if (!("width" in p)) continue;
      const expected = STATUS_GEOMETRY[p.status!]!;
      // Identical 8px box for every state — geometry differs, box never does.
      expect(p.width, p.status).toBe(p.height);
      expect(p.width, p.status).toBeCloseTo(8, 0);
      // The right silhouette per state.
      if (expected.clip) expect(p.clip, p.status).toBe(expected.clip);
      if (expected.radius) expect(p.radius, p.status).toBe(expected.radius);
      // Decorative + optically centered on the chip — no transforms.
      expect(p.ariaHidden).toBe("true");
      expect(Math.abs(p.indCenterY - p.chipCenterY)).toBeLessThanOrEqual(1);
      // Indicator→label separation equals the chip gap.
      expect(p.textGap, p.status).toBeCloseTo(p.chipGap, 0);
      // Indicator ink matches the chip text ink (on-solid channel).
      expect(p.indColor, p.status).toBe(p.inkColor);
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
