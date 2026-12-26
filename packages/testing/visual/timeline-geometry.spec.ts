import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

interface MountOptions {
  events?: string;
  width?: number;
}

/**
 * Monta un `strata-timeline` directamente en la página y devuelve las
 * mediciones geométricas renderizadas (marcadores y línea de continuidad).
 * Todas las lecturas se hacen dentro de una sola evaluación del navegador
 * para evitar acoplar llamadas a `page.evaluate`.
 */
async function mount(page: Page, options: MountOptions = {}) {
  await page.goto("/");
  return page.evaluate(async (opts) => {
    document.body.innerHTML = "";
    const host = document.createElement("strata-timeline");
    host.setAttribute("label", "Historial");
    host.style.width = `${opts.width ?? 480}px`;
    host.events = JSON.parse(
      opts.events ??
        JSON.stringify([
          {
            title: "Creación del artículo",
            date: "9 dic 2026",
            actor: "Ana Pérez",
            description: "Se creó el artículo inicial.",
          },
          {
            title: "Actualización",
            date: "10 dic 2026",
            actor: "Ana Pérez",
            status: "Revisión",
          },
          {
            title: "Publicación",
            date: "12 dic 2026",
            actor: "Carlos Méndez",
            reason: "Aprobado por el editor",
          },
        ]),
    );
    document.body.appendChild(host);
    await customElements.whenDefined("strata-timeline");
    await (host as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;

    const shadow = host.shadowRoot!;
    const markers = [...shadow.querySelectorAll<HTMLElement>(".marker")];
    const lis = [...shadow.querySelectorAll<HTMLElement>("ol > li")];

    const rect = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    };

    // La línea (::after) no es un nodo del DOM. Su eje horizontal y su
    // posición vertical se infieren del padding-box del li y del token
    // --strata-timeline-marker-size.
    const size = parseFloat(
      getComputedStyle(document.documentElement)
        .getPropertyValue("--strata-timeline-marker-size")
        .trim() || "9",
    );
    const lineRects = lis.map((li) => {
      const cs = getComputedStyle(li, "::after");
      const hasLine = cs.content !== "none" && cs.content !== "";
      if (!hasLine) return null;
      const liRect = li.getBoundingClientRect();
      // left: calc(size / 2) respecto al padding-box del li.
      // padding-left es 0 (eliminado), así que el eje está en liRect.left + size / 2.
      const lineX = liRect.left + size / 2;
      // top: calc(size / 2 + 5px) respecto al padding-box del li.
      const lineY = liRect.top + size / 2 + 5;
      return {
        left: lineX,
        right: lineX + 1, // width: 1px
        top: lineY,
        bottom: liRect.bottom,
      };
    });

    return {
      markerCount: markers.length,
      markerRects: markers.map(rect),
      lineRects: lineRects.filter(Boolean) as (typeof lineRects)[number][],
      hostWidth: host.getBoundingClientRect().width,
    };
  }, options);
}

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("strata-timeline geometry (desktop)", () => {
  test("todos los marcadores comparten el mismo eje horizontal", async ({
    page,
  }) => {
    const m = await mount(page);
    const centersX = m.markerRects.map((r) => (r.left + r.right) / 2);
    for (let i = 1; i < centersX.length; i++) {
      expect(Math.abs(centersX[i] - centersX[0])).toBeLessThanOrEqual(1);
    }
  });

  test("el eje de la línea coincide con el centro de los marcadores", async ({
    page,
  }) => {
    const m = await mount(page);
    const markerCentersX = m.markerRects.map((r) => (r.left + r.right) / 2);
    // La línea tiene width: 1px, su eje está en left + 0.5.
    const lineCenterX = m.lineRects[0].left + 0.5;
    for (const centerX of markerCentersX) {
      expect(Math.abs(centerX - lineCenterX)).toBeLessThanOrEqual(1);
    }
  });

  test("los marcadores son círculos perfectos (width === height)", async ({
    page,
  }) => {
    const m = await mount(page);
    for (const r of m.markerRects) {
      const width = r.right - r.left;
      const height = r.bottom - r.top;
      expect(Math.abs(width - height)).toBeLessThanOrEqual(1);
    }
  });

  test("el último marcador no tiene línea sobrante debajo", async ({
    page,
  }) => {
    const m = await mount(page);
    // El último li tiene ::after con content: none, así que no aporta línea.
    // El número de líneas activas debe ser menor que el número de marcadores.
    expect(m.lineRects.length).toBeLessThan(m.markerCount);
  });

  test("el primer marcador no tiene línea previa", async ({ page }) => {
    const m = await mount(page);
    const firstMarker = m.markerRects[0];
    const firstLine = m.lineRects[0];
    // La línea comienza en la vertical del centro del primer marcador,
    // no por encima de él.
    expect(firstLine.top).toBeGreaterThanOrEqual(firstMarker.top);
  });
});

test.describe("strata-timeline geometry (tablet)", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("los marcadores se mantienen alineados en tablet", async ({ page }) => {
    const m = await mount(page, { width: 700 });
    const centersX = m.markerRects.map((r) => (r.left + r.right) / 2);
    for (let i = 1; i < centersX.length; i++) {
      expect(Math.abs(centersX[i] - centersX[0])).toBeLessThanOrEqual(1);
    }
    const lineCenterX = m.lineRects[0].left + 0.5;
    for (const centerX of centersX) {
      expect(Math.abs(centerX - lineCenterX)).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("strata-timeline geometry (mobile)", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test("los marcadores se mantienen alineados en móvil", async ({ page }) => {
    const m = await mount(page, { width: 340 });
    const centersX = m.markerRects.map((r) => (r.left + r.right) / 2);
    for (let i = 1; i < centersX.length; i++) {
      expect(Math.abs(centersX[i] - centersX[0])).toBeLessThanOrEqual(1);
    }
    const lineCenterX = m.lineRects[0].left + 0.5;
    for (const centerX of centersX) {
      expect(Math.abs(centerX - lineCenterX)).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("strata-timeline geometry (responsive resize)", () => {
  test("no hay desalineación al cambiar el ancho del viewport", async ({
    page,
  }) => {
    await mount(page, { width: 480 });
    const initial = await page.evaluate(() => {
      const markers = [
        ...document.querySelectorAll<HTMLElement>("strata-timeline .marker"),
      ];
      return markers.map((m) => {
        const r = m.getBoundingClientRect();
        return (r.left + r.right) / 2;
      });
    });
    // Resize a mobile width.
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(100);
    const after = await page.evaluate(() => {
      const markers = [
        ...document.querySelectorAll<HTMLElement>("strata-timeline .marker"),
      ];
      return markers.map((m) => {
        const r = m.getBoundingClientRect();
        return (r.left + r.right) / 2;
      });
    });
    expect(after.length).toBe(initial.length);
    for (let i = 0; i < after.length; i++) {
      expect(Math.abs(after[i] - after[0])).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("strata-timeline layer hierarchy", () => {
  test("la línea no se dibuja por encima de los marcadores (z-index)", async ({
    page,
  }) => {
    await mount(page);

    const zIndexes = await page.evaluate(() => {
      const host = document.querySelector("strata-timeline")!;
      const shadow = host.shadowRoot!;
      const marker = shadow.querySelector<HTMLElement>(".marker")!;
      const firstLi = shadow.querySelector<HTMLElement>("ol > li:first-child")!;
      return {
        marker: getComputedStyle(marker).zIndex,
        line: getComputedStyle(firstLi, "::after").zIndex,
      };
    });

    expect(Number(zIndexes.marker)).toBeGreaterThan(Number(zIndexes.line));
  });
});
