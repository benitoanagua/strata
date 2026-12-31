import { describe, expect, it, vi } from "vitest";
import "../src/elements/index.ts";
import { floatingLayerRoot } from "../src/utils/floating-layer.js";

describe("Search and activity components", () => {
  it("registers all five missing components", () => {
    for (const tag of [
      "strata-facet-panel",
      "strata-search-result",
      "strata-context-switcher",
      "strata-notification-item",
      "strata-audit-event",
    ]) {
      expect(customElements.get(tag)).toBeTruthy();
    }
  });

  it("renders official facet controls with selected values and safe form action", async () => {
    const el = document.createElement("strata-facet-panel") as any;
    el.action = "javascript:alert(1)";
    el.facets = [
      {
        name: "kind",
        label: "Tipo",
        options: [{ label: "Artículo", value: "article", count: 3 }],
      },
    ];
    el.selected = { kind: ["article"] };
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("form").getAttribute("action")).toBe("");
    const checkbox = el.shadowRoot.querySelector("strata-checkbox");
    expect(checkbox).toBeTruthy();
    expect(checkbox.checked).toBe(true);
    expect(checkbox.getAttribute("name")).toBe("kind");
    expect(checkbox.getAttribute("value")).toBe("article");
    expect(el.shadowRoot.querySelector("fieldset legend").textContent).toBe(
      "Tipo",
    );
    el.remove();
  });

  it("highlights search result text without parsing markup and rejects unsafe links", async () => {
    const el = document.createElement("strata-search-result") as any;
    el.title = "<img src=x onerror=alert(1)> Fuente";
    el.href = "javascript:alert(1)";
    el.excerpt = "La fuente es primaria";
    el.highlight = "fuente";
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("a")).toBeNull();
    expect(el.shadowRoot.querySelector("img")).toBeNull();
    expect(el.shadowRoot.querySelectorAll("mark")).toHaveLength(2);
    expect(el.shadowRoot.textContent).toContain("<img src=x onerror=alert(1)>");
    el.remove();
  });

  it("emits the selected context without navigating or granting access", async () => {
    const el = document.createElement("strata-context-switcher") as any;
    el.value = "wiki";
    el.options = [
      { label: "Wiki", value: "wiki" },
      { label: "Casos", value: "cases" },
    ];
    document.body.append(el);
    await el.updateComplete;
    const changed = vi.fn();
    el.addEventListener("strata-change", changed);
    const select = el.shadowRoot.querySelector("strata-select") as any;
    await select.updateComplete;
    const trigger = select.shadowRoot.querySelector(
      ".strata-select__trigger",
    ) as HTMLButtonElement;
    trigger.click();
    await select.updateComplete;
    const options = Array.from(
      floatingLayerRoot(select)!.querySelectorAll<HTMLElement>(
        ".strata-select__option",
      ),
    );
    options[1].click();
    await select.updateComplete;
    expect(changed).toHaveBeenCalledOnce();
    expect(changed.mock.calls[0][0].detail.value).toBe("cases");
    expect(el.value).toBe("cases");
    el.remove();
  });

  it("renders notification state without state-changing controls", async () => {
    const el = document.createElement("strata-notification-item") as any;
    el.title = "Nueva propuesta";
    el.message = "Requiere revisión";
    el.read = true;
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain("Nueva propuesta");
    expect(el.shadowRoot.querySelector("button,input")).toBeNull();
    expect(el.shadowRoot.querySelector('[data-read="true"]')).toBeTruthy();
    el.remove();
  });

  it("renders audit identifiers as text and rejects unsafe target links", async () => {
    const el = document.createElement("strata-audit-event") as any;
    el.actor = "Ana";
    el.action = "actualizó";
    el.target = "Artículo";
    el.href = "javascript:alert(1)";
    el.eventId = "<script>id</script>";
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("a")).toBeNull();
    expect(el.shadowRoot.querySelector("script")).toBeNull();
    expect(el.shadowRoot.textContent).toContain("<script>id</script>");
    el.remove();
  });
});
