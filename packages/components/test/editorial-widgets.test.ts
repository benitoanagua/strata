import { describe, expect, it, vi } from "vitest";
import "../src/elements/index.ts";

async function mount(
  tag: string,
  props: Record<string, unknown> = {},
  slot?: string,
) {
  const el = document.createElement(tag) as any;
  Object.assign(el, props);
  if (slot) el.innerHTML = slot;
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe("strata-code-block", () => {
  it("renders code as inert text, never markup", async () => {
    const el = await mount("strata-code-block", {
      code: "<script>alert(1)</script>",
      language: "html",
    });
    expect(el.shadowRoot.querySelector("script")).toBeNull();
    expect(el.shadowRoot.textContent).toContain("<script>alert(1)</script>");
    el.remove();
  });

  it("copies the code using strata-button and emits strata-copy", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const el = await mount("strata-code-block", { code: "x = 1" });
    const copied = vi.fn();
    el.addEventListener("strata-copy", copied);
    const button = el.shadowRoot.querySelector("strata-button");
    expect(button).toBeTruthy();
    // The copy action is the real strata-button, placed directly in the
    // header; there is no parallel native <button> for Copy.
    expect(el.shadowRoot.querySelector(".head > strata-button")).toBeTruthy();
    expect(el.shadowRoot.querySelector(".head > button")).toBeNull();
    button.click();
    await Promise.resolve();
    await Promise.resolve();
    await el.updateComplete;
    expect(writeText).toHaveBeenCalledWith("x = 1");
    expect(copied).toHaveBeenCalledOnce();
    expect(el.shadowRoot.querySelector(".status").textContent).toContain(
      "Copied",
    );
    el.remove();
  });

  it("hides the copy button when copyable=false", async () => {
    const el = await mount("strata-code-block", {
      code: "x",
      copyable: false,
    });
    expect(el.shadowRoot.querySelector("strata-button")).toBeNull();
    expect(el.shadowRoot.querySelector("button")).toBeNull();
    el.remove();
  });

  it("shows error feedback when the clipboard fails", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("boom"));
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const el = await mount("strata-code-block", { code: "x = 1" });
    const button = el.shadowRoot.querySelector("strata-button")!;
    button.click();
    await Promise.resolve();
    await Promise.resolve();
    await el.updateComplete;
    const status = el.shadowRoot.querySelector(".status");
    expect(status).toBeTruthy();
    expect(status.textContent).toContain("Could not copy");
    expect(status.classList.contains("status--error")).toBe(true);
    el.remove();
  });

  it("disables the strata-button while a copy is pending (no double activation)", async () => {
    let resolveCopy: (value?: unknown) => void = () => {};
    const writeText = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCopy = resolve;
        }),
    );
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const el = await mount("strata-code-block", { code: "x = 1" });
    const button = el.shadowRoot.querySelector("strata-button")!;
    button.click();
    await el.updateComplete;
    // While the copy is pending the real button is disabled.
    expect(button.hasAttribute("disabled")).toBe(true);
    // A second click must not trigger another clipboard write.
    button.click();
    expect(writeText).toHaveBeenCalledTimes(1);
    resolveCopy();
    await el.updateComplete;
    await el.updateComplete;
    expect(button.hasAttribute("disabled")).toBe(false);
    el.remove();
  });
});

describe("strata-correction", () => {
  it("renders an aside landmark with heading, indicator and joined metadata", async () => {
    const el = await mount(
      "strata-correction",
      { date: "10 dic 2026", author: "Redacción", dateTime: "2026-12-10" },
      "<p>Texto corregido.</p>",
    );
    const aside = el.shadowRoot.querySelector("aside.panel");
    expect(aside).toBeTruthy();
    expect(aside.getAttribute("aria-label")).toBe("Correction");
    const mark = el.shadowRoot.querySelector(
      ".strata-status-indicator[data-status='warning']",
    );
    expect(mark).toBeTruthy();
    expect(mark.getAttribute("aria-hidden")).toBe("true");
    expect(
      el.shadowRoot.querySelector(".meta time")?.getAttribute("datetime"),
    ).toBe("2026-12-10");
    expect(el.shadowRoot.querySelector(".meta").textContent).toContain(
      "10 dic 2026 · Redacción",
    );
    el.remove();
  });

  it("hides the before/after record and reference footer when slots are empty", async () => {
    const el = await mount("strata-correction", {}, "<p>Rectificación.</p>");
    await el.updateComplete;
    expect(el.shadowRoot.querySelector(".compare").hasAttribute("hidden")).toBe(
      true,
    );
    expect(el.shadowRoot.querySelector(".foot").hasAttribute("hidden")).toBe(
      true,
    );
    el.remove();
  });

  it("renders previous/corrected slots with accessible labels", async () => {
    const el = await mount(
      "strata-correction",
      {},
      "<p>Se rectificó la fecha de publicación.</p>" +
        '<span slot="previous">12 de marzo</span>' +
        '<span slot="corrected">14 de marzo</span>',
    );
    await el.updateComplete;
    await el.updateComplete;
    const compare = el.shadowRoot.querySelector(".compare");
    expect(compare.hasAttribute("hidden")).toBe(false);
    const labels = [...el.shadowRoot.querySelectorAll(".compare-label")].map(
      (n) => n.textContent,
    );
    expect(labels).toEqual(["Previous information", "Corrected information"]);
    // Slotted values live in light DOM; assert they are assigned to the
    // corrected slot rather than duplicated into the shadow tree.
    const correctedSlot = el.shadowRoot.querySelector('slot[name="corrected"]');
    const assigned = correctedSlot.assignedNodes({ flatten: true });
    expect(
      assigned.some((n: Node) => n.textContent?.includes("14 de marzo")),
    ).toBe(true);
    el.remove();
  });

  it("shows only the populated side of the comparison", async () => {
    const el = await mount(
      "strata-correction",
      {},
      '<span slot="corrected">14 de marzo</span>',
    );
    await el.updateComplete;
    await el.updateComplete;
    expect(
      el.shadowRoot
        .querySelector(".compare-item--previous")
        .hasAttribute("hidden"),
    ).toBe(true);
    expect(
      el.shadowRoot
        .querySelector(".compare-item--corrected")
        .hasAttribute("hidden"),
    ).toBe(false);
    el.remove();
  });

  it("renders the href as a labelled reference link and drops unsafe hrefs", async () => {
    const el = await mount("strata-correction", {
      href: "/wiki/articulo#fecha",
    });
    await el.updateComplete;
    await el.updateComplete;
    const link = el.shadowRoot.querySelector(".foot a");
    expect(link?.getAttribute("href")).toBe("/wiki/articulo#fecha");
    expect(link?.textContent).toBe("View affected content");
    el.remove();

    const unsafe = await mount("strata-correction", {
      href: "javascript:alert(1)",
    });
    await unsafe.updateComplete;
    expect(unsafe.shadowRoot.querySelector(".foot a")).toBeNull();
    expect(
      unsafe.shadowRoot.querySelector(".foot").hasAttribute("hidden"),
    ).toBe(true);
    unsafe.remove();
  });

  it("lets the reference slot override the href convenience prop", async () => {
    const el = await mount(
      "strata-correction",
      { href: "/wiki/articulo" },
      '<a slot="reference" href="/wiki/seccion">Artículo afectado</a>',
    );
    await el.updateComplete;
    await el.updateComplete;
    const foot = el.shadowRoot.querySelector(".foot");
    expect(foot.querySelector("a")).toBeNull();
    expect(foot.textContent).not.toContain("View affected content");
    el.remove();
  });
});

describe("strata-stat / strata-stat-group", () => {
  it("renders value, label and detail; links only safe hrefs", async () => {
    const linked = await mount("strata-stat", {
      label: "Pendientes",
      value: "37",
      detail: "3 urgentes",
      href: "/admin/pending",
    });
    const anchor = linked.shadowRoot.querySelector("a.stat");
    expect(anchor?.getAttribute("href")).toBe("/admin/pending");
    expect(linked.shadowRoot.querySelector(".value").textContent).toBe("37");
    linked.remove();

    const unsafe = await mount("strata-stat", {
      label: "X",
      value: "1",
      href: "javascript:alert(1)",
    });
    expect(unsafe.shadowRoot.querySelector("a.stat")).toBeNull();
    expect(unsafe.shadowRoot.querySelector(".stat")).toBeTruthy();
    unsafe.remove();
  });

  it("groups stats in a labelled section with optional heading", async () => {
    const el = await mount(
      "strata-stat-group",
      { label: "Resumen", heading: "Resumen editorial" },
      '<strata-stat label="A" value="1"></strata-stat>',
    );
    const section = el.shadowRoot.querySelector("section");
    expect(section.getAttribute("aria-label")).toBe("Resumen");
    expect(el.shadowRoot.querySelector("h2.heading").textContent).toBe(
      "Resumen editorial",
    );
    expect(el.querySelector("strata-stat")).toBeTruthy();
    el.remove();
  });
});

describe("strata-editor-frame", () => {
  it("shows text status for dirty and saving states", async () => {
    const dirty = await mount("strata-editor-frame", {
      title: "Editar artículo",
      dirty: true,
    });
    expect(dirty.shadowRoot.querySelector(".status").textContent).toContain(
      "Unsaved changes",
    );
    dirty.remove();

    const saving = await mount("strata-editor-frame", {
      title: "Editar artículo",
      dirty: true,
      saving: true,
    });
    expect(saving.shadowRoot.querySelector(".status").textContent).toContain(
      "Saving",
    );
    saving.remove();

    const clean = await mount("strata-editor-frame", { title: "X" });
    expect(clean.shadowRoot.querySelector(".status")).toBeNull();
    clean.remove();
  });

  it("exposes the actions slot and labelled section", async () => {
    const el = await mount(
      "strata-editor-frame",
      { title: "Editor" },
      '<button slot="actions" type="button">Guardar</button><p>Cuerpo</p>',
    );
    const section = el.shadowRoot.querySelector("section.frame");
    expect(section.getAttribute("aria-label")).toBe("Editor");
    const slot = el.shadowRoot.querySelector('slot[name="actions"]');
    expect(slot.assignedElements().length).toBe(1);
    el.remove();
  });

  it("accepts strata-button in the actions slot and keeps its variant", async () => {
    const el = await mount(
      "strata-editor-frame",
      { title: "Editar artículo", dirty: true },
      '<strata-button slot="actions" variant="filled" color="primary" label="Guardar" type="submit"></strata-button><p>Editor del host aquí.</p>',
    );
    const slotted = el.querySelector("strata-button") as HTMLElement & {
      variant: string;
      color: string;
      type: string;
    };
    expect(slotted).toBeTruthy();
    expect(slotted.variant).toBe("filled");
    expect(slotted.color).toBe("primary");
    expect(slotted.type).toBe("submit");
    const slot = el.shadowRoot.querySelector('slot[name="actions"]');
    expect(slot.assignedElements()).toContain(slotted);
    // The compat rule must not hijack custom elements: only the `button`
    // type selector is styled, never `strata-button`.
    const styleText = Array.from(
      el.shadowRoot!.querySelectorAll("style") as NodeListOf<Element>,
    )
      .map((s) => s.textContent)
      .join("\n");
    expect(styleText).toContain("::slotted(button)");
    expect(styleText).not.toContain("::slotted(strata-button)");
    el.remove();
  });
});
