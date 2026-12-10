import { describe, expect, it, vi } from "vitest";
import "../src/elements/index.ts";

describe("Content evidence components", () => {
  it("registers the five public elements", () => {
    const tags = [
      "strata-copy-field",
      "strata-timeline",
      "strata-diff",
      "strata-provenance",
      "strata-review-checklist",
    ];

    for (const tag of tags) {
      expect(customElements.get(tag)).toBeTruthy();
    }
  });

  it("copies the full value and emits strata-copy", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const el = document.createElement("strata-copy-field") as any;
    el.value = "sha256:0123456789abcdef";
    document.body.append(el);
    await el.updateComplete;

    const copied = vi.fn();
    el.addEventListener("strata-copy", copied);
    el.shadowRoot.querySelector("button").click();
    await Promise.resolve();
    await Promise.resolve();

    expect(writeText).toHaveBeenCalledWith("sha256:0123456789abcdef");
    expect(copied).toHaveBeenCalledOnce();
    el.remove();
  });

  it("preserves the server-provided timeline order", async () => {
    const el = document.createElement("strata-timeline") as any;
    el.events = [{ title: "Creada" }, { title: "Revisada" }];
    document.body.append(el);
    await el.updateComplete;

    const rendered = el.shadowRoot.textContent;
    expect(rendered.indexOf("Creada")).toBeLessThan(
      rendered.indexOf("Revisada"),
    );
    el.remove();
  });

  it("renders diff content as text, never as markup", async () => {
    const el = document.createElement("strata-diff") as any;
    el.old = "<img src=x onerror=alert(1)>";
    el.newText = "Texto nuevo";
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector("img")).toBeNull();
    expect(el.shadowRoot.textContent).toContain(
      "<img src=x onerror=alert(1)>",
    );
    el.remove();
  });

  it("rejects unsafe provenance links", async () => {
    const el = document.createElement("strata-provenance") as any;
    el.items = [
      { title: "Origen", href: "javascript:alert(1)" },
      { title: "Documento", href: "/docs/1" },
    ];
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector("a[href^='javascript:']")).toBeNull();
    expect(el.shadowRoot.querySelector("a[href='/docs/1']")).toBeTruthy();
    el.remove();
  });

  it("shows blocking checks without state-changing controls", async () => {
    const el = document.createElement("strata-review-checklist") as any;
    el.items = [{ label: "Privacidad", status: "failed", blocking: true }];
    document.body.append(el);
    await el.updateComplete;

    expect(el.shadowRoot.textContent).toContain("Privacidad");
    expect(el.shadowRoot.querySelector("input,button")).toBeNull();
    el.remove();
  });
});
