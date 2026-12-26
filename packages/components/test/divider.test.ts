import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

type El = HTMLElement & { variant: string; updateComplete: Promise<unknown> };

async function mount(attrs: Record<string, string> = {}) {
  const el = document.createElement("strata-divider") as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

describe("<strata-divider>", () => {
  it("renders a native separator rule", async () => {
    const el = await mount();
    const hr = el.shadowRoot!.querySelector("hr.strata-divider") as HTMLElement;
    expect(hr).toBeTruthy();
    expect(hr.getAttribute("role")).toBe("separator");
  });

  it("defaults to solid variant", async () => {
    const el = await mount();
    expect(el.variant).toBe("solid");
    expect(el.getAttribute("variant")).toBe("solid");
  });

  it("reflects variant changes", async () => {
    const el = await mount({ variant: "double" });
    expect(el.variant).toBe("double");
    el.variant = "dashed";
    await el.updateComplete;
    expect(el.getAttribute("variant")).toBe("dashed");
  });
});
