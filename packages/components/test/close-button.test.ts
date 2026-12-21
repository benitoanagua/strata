import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";

async function mount() {
  const el = document.createElement("strata-close-button");
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el as HTMLElement & {
    label: string;
    focus(): void;
    updateComplete: Promise<unknown>;
  };
}

describe("strata-close-button", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("renders a native type=button named by aria-label with a decorative icon", async () => {
    const close = await mount();
    const button =
      close.shadowRoot?.querySelector<HTMLButtonElement>("button")!;
    expect(button.type).toBe("button");
    expect(button.getAttribute("aria-label")).toBe("Close");
    const icon = close.shadowRoot?.querySelector("iconify-icon");
    expect(icon).toBeTruthy();
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(icon?.getAttribute("icon")).toBe("carbon:close");
    close.remove();
  });

  it("accepts a custom label", async () => {
    const close = await mount();
    close.label = "Cerrar panel";
    await close.updateComplete;
    const button =
      close.shadowRoot?.querySelector<HTMLButtonElement>("button")!;
    expect(button.getAttribute("aria-label")).toBe("Cerrar panel");
    close.remove();
  });

  it("emits a composed, bubbling strata-close event on click", async () => {
    const close = await mount();
    const events: string[] = [];
    close.addEventListener("strata-close", (e) => {
      events.push(
        `detail=${(e as CustomEvent).detail} bubbles=${e.bubbles} composed=${e.composed}`,
      );
    });
    const button =
      close.shadowRoot?.querySelector<HTMLButtonElement>("button")!;
    button.click();
    await close.updateComplete;
    expect(events).toHaveLength(1);
    expect(events[0]).toContain("bubbles=true");
    expect(events[0]).toContain("composed=true");
    close.remove();
  });

  it("exposes a focus() method and a focusable inner button", async () => {
    const close = await mount();
    const button =
      close.shadowRoot?.querySelector<HTMLButtonElement>("button")!;
    expect(typeof close.focus).toBe("function");
    expect(button.type).toBe("button");
    expect(button.disabled).toBe(false);
    expect(button.tabIndex).toBeGreaterThanOrEqual(0);
    close.focus();
    close.remove();
  });

  it("tiene dimensiones proporcionadas (control-height-small, 32px) y uso de icono real", async () => {
    const close = await mount();
    const css = [...(close.shadowRoot?.querySelectorAll("style") ?? [])]
      .map((s) => s.textContent ?? "")
      .join("\n");
    // El botón usa control-height-small (32px), no medium (40px)
    expect(css).toContain("width: var(--strata-control-height-small)");
    expect(css).toContain("height: var(--strata-control-height-small)");
    expect(css).not.toContain("width: var(--strata-control-height-medium)");
    // Icono real de Carbon, nunca carácter ASCII
    const icon = close.shadowRoot?.querySelector("iconify-icon");
    expect(icon?.getAttribute("icon")).toBe("carbon:close");
    close.remove();
  });

  it("carries no detail payload in the close event", async () => {
    const close = await mount();
    let detail: unknown = undefined;
    close.addEventListener("strata-close", (e) => {
      detail = (e as CustomEvent).detail;
    });
    close.shadowRoot?.querySelector<HTMLButtonElement>("button")?.click();
    await close.updateComplete;
    expect(detail).toBeNull();
    close.remove();
  });
});
