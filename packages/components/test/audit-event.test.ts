import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/AuditEvent/AuditEvent.js";
import "../src/elements/index.js";

async function mount(props?: Record<string, unknown>) {
  const el = document.createElement("strata-audit-event") as HTMLElement & {
    updateComplete: Promise<unknown>;
    shadowRoot: ShadowRoot | null;
  };
  if (props) Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

function componentCss(el: HTMLElement): string {
  return [...(el.shadowRoot?.querySelectorAll("style") ?? [])]
    .map((s) => s.textContent ?? "")
    .join("\n");
}

describe("strata-audit-event", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it(
    "renderiza actor, acción, objetivo, fecha y metadatos con jerarquía visual",
    async () => {
    const el = await mount({
      actor: "Mamaya",
      action: "actualizó",
      target: "el artículo",
      date: "21/12/2026",
      eventId: "evt-001",
      correlationId: "corr-001",
    });
    const actor = el.shadowRoot?.querySelector(".actor");
    const action = el.shadowRoot?.querySelector(".action");
    expect(actor?.textContent).toBe("Mamaya");
    expect(action?.textContent?.trim()).toBe("actualizó");
    expect(action?.getAttribute("data-type")).toBe("info");
    const date = el.shadowRoot?.querySelector("time.date");
    expect(date?.textContent).toBe("21/12/2026");
    const technical = el.shadowRoot?.querySelectorAll(".technical");
    expect(technical).toHaveLength(2);
      el.remove();
    },
  );

  it(
    "usa iconografía oficial de Carbon por tipo de acción (sin sustituir el texto)",
    async () => {
    const cases: Array<[StrataType, string]> = [
      ["create", "carbon:add"],
      ["update", "carbon:edit"],
      ["delete", "carbon:close"],
      ["approve", "carbon:checkmark"],
      ["review", "carbon:information"],
      ["info", "carbon:document"],
    ];
    for (const [type, expectedIcon] of cases) {
      const el = await mount({ actor: "A", action: "B", type });
      const iconEl = el.shadowRoot?.querySelector(
        `.action .action-icon`,
      ) as HTMLElement | null;
      expect(iconEl?.getAttribute("icon")).toBe(expectedIcon);
      expect(iconEl?.getAttribute("aria-hidden")).toBe("true");
      // El texto de la acción se conserva junto al icono.
      expect(el.shadowRoot?.querySelector(".action")?.textContent).toContain(
        "B",
      );
      el.remove();
      }
    },
  );

  it("aplica color semántico por tipo de evento, sin tagHue", async () => {
    const cases: Array<[string, string]> = [
      ["create", "--strata-color-status-success"],
      ["update", "--strata-color-status-info"],
      ["delete", "--strata-color-status-error"],
      ["approve", "--strata-color-status-success"],
      ["review", "--strata-color-status-info"],
      // info / desconocido → tratamiento neutral (texto primario, sin carga cromática)
      ["info", "--strata-color-text-primary"],
    ];
    const css = componentCss(await mount({ actor: "A", action: "B" }));
    for (const [type] of cases) {
      const el = await mount({ actor: "A", action: "B", type });
      expect(
        el.shadowRoot?.querySelector(".action")?.getAttribute("data-type"),
      ).toBe(type);
      el.remove();
    }
    // El contrato cromático por tipo debe estar presente en la hoja de estilos.
    for (const [, expectedVar] of cases) {
      expect(css).toContain(expectedVar);
    }
    expect(css).toContain('.action[data-type="create"]');
    expect(css).toContain('.action[data-type="update"]');
    expect(css).toContain('.action[data-type="delete"]');
    expect(css).toContain('.action[data-type="approve"]');
    expect(css).toContain('.action[data-type="review"]');
    expect(css).toContain('.action[data-type="info"]');
  });

  it(
    "renderiza el objetivo como enlace cuando hay href y como span cuando no",
    async () => {
    const el = await mount({
      actor: "A",
      action: "B",
      target: "Objeto",
      href: "https://example.test/obj",
    });
    const link = el.shadowRoot?.querySelector("a.target");
    expect(link?.textContent).toBe("Objeto");
    expect(link?.getAttribute("href")).toBe("https://example.test/obj");
    el.remove();

    const el2 = await mount({
      actor: "A",
      action: "B",
      target: "Objeto",
    });
    const span = el2.shadowRoot?.querySelector("span.target");
    expect(span?.textContent).toBe("Objeto");
    expect(el2.shadowRoot?.querySelector("a.target")).toBeNull();
    el2.remove();
  });

  it(
    "mantiene actor con mayor jerarquía y fecha/meta con jerarquía secundaria",
    async () => {
    const el = await mount({
      actor: "Mamaya",
      action: "creó",
      date: "21/12/2026",
      details: "Detalle del evento de auditoría.",
    });
    const actor = el.shadowRoot?.querySelector(".actor");
    expect(actor?.textContent).toBe("Mamaya");
    expect(actor?.classList.contains("actor")).toBe(true);
    const details = el.shadowRoot?.querySelector("p.details");
    expect(details?.textContent).toBe("Detalle del evento de auditoría.");
      el.remove();
    },
  );

  it("localizes technical metadata labels from the host language", async () => {
    const el = await mount({
      actor: "A",
      action: "B",
      eventId: "evt-123",
      correlationId: "corr-456",
    });
    el.setAttribute("lang", "es");
    el.requestUpdate();
    await el.updateComplete;
    const labels = [...(el.shadowRoot?.querySelectorAll(".meta-label") ?? [])]
      .map((node) => node.textContent?.trim());
    expect(labels).toEqual(["ID del evento", "ID de correlación"]);
    el.remove();
  });

  it(
    "renderiza identificadores técnicos en monoespaciado sobre superficie neutra",
    async () => {
    const el = await mount({
      actor: "A",
      action: "B",
      eventId: "evt_123",
      correlationId: "corr_456",
    });
    const technical = el.shadowRoot?.querySelectorAll(".technical");
    expect(technical).toHaveLength(2);
    expect(el.shadowRoot?.querySelector("code")?.textContent).toBe("evt_123");
    const lastCode = el.shadowRoot?.querySelectorAll("code")[1];
    expect(lastCode?.textContent).toBe("corr_456");
    el.remove();
  });

  it("oculta la descripción en variante compact y la muestra en detailed", async () => {
    const compact = await mount({
      actor: "A",
      action: "B",
      details: "Descripción extensa del evento.",
      variant: "compact",
    });
    const compactCss = componentCss(compact);
    // La descripción existe en el DOM pero queda oculta visualmente en compact.
    expect(compact.shadowRoot?.querySelector("p.details")).not.toBeNull();
    expect(compactCss).toContain(".strata-audit-event--compact .details");
    expect(compactCss).toContain("display: none");
    compact.remove();

    const detailed = await mount({
      actor: "A",
      action: "B",
      details: "Descripción extensa del evento.",
      variant: "detailed",
    });
    const detailedDetails = detailed.shadowRoot?.querySelector("p.details");
    expect(detailedDetails).not.toBeNull();
    const detailedCss = componentCss(detailed);
    expect(detailedCss).toContain(".strata-audit-event--detailed .details");
    detailed.remove();
  });

  it("aplica las clases de variante al artículo", async () => {
    const el = await mount({ actor: "A", action: "B", variant: "compact" });
    const article = el.shadowRoot?.querySelector("article");
    expect(article?.classList.contains("strata-audit-event--compact")).toBe(
      true,
    );
    el.remove();
  });

  it("usa el valor por defecto de variante (default) y tipo (info)", async () => {
    const el = await mount({ actor: "A", action: "B" });
    const article = el.shadowRoot?.querySelector("article");
    expect(article?.classList.contains("strata-audit-event--default")).toBe(
      true,
    );
    expect(
      el.shadowRoot?.querySelector(".action")?.getAttribute("data-type"),
    ).toBe("info");
      el.remove();
    },
  );
});

type StrataType =
  "create" | "update" | "delete" | "approve" | "review" | "info";
