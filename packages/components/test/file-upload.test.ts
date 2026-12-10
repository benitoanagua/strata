import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

describe("FileUpload", () => {
  it("emits strata-change with selected file names", async () => {
    const el = await mount<HTMLElement>("strata-file-upload");
    const input = el.shadowRoot?.querySelector("input");
    expect(input).toBeTruthy();
    const file = new File(["x"], "notes.pdf", { type: "application/pdf" });
    Object.defineProperty(input, "files", {
      value: [file],
      configurable: true,
    });
    const events: unknown[] = [];
    el.addEventListener("strata-change", (e) =>
      events.push((e as CustomEvent).detail.value),
    );
    input?.dispatchEvent(new Event("change", { bubbles: true }));
    await flush();
    expect(events).toEqual([["notes.pdf"]]);
    expect(
      el.shadowRoot?.querySelector(".strata-file-upload__files li")
        ?.textContent,
    ).toBe("notes.pdf");
    el.remove();
  });
});
