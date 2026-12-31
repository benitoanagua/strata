import { afterEach, describe, expect, it } from "vitest";
import "../src/main.js";

afterEach(() => {
  document.body.innerHTML = "";
});

function mountGuarded() {
  document.body.innerHTML = `
    <form data-strata-dirty-guard>
      <input name="q" />
      <button type="submit">Save</button>
    </form>`;
  return document.querySelector("form")!;
}

describe("strata-dirty-guard", () => {
  it("marks the form dirty on native input and clears on submit", async () => {
    const form = mountGuarded();
    const input = form.querySelector("input")!;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(form.getAttribute("data-dirty")).toBe("1");
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await Promise.resolve();
    expect(form.getAttribute("data-dirty")).toBeNull();
  });

  it("ignores forms without the opt-in attribute", () => {
    document.body.innerHTML = `<form><input name="q" /></form>`;
    const form = document.querySelector("form")!;
    form
      .querySelector("input")!
      .dispatchEvent(new Event("input", { bubbles: true }));
    expect(form.getAttribute("data-dirty")).toBeNull();
  });

  it("clears on reset", async () => {
    const form = mountGuarded();
    const input = form.querySelector("input")!;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(form.getAttribute("data-dirty")).toBe("1");
    form.dispatchEvent(new Event("reset", { bubbles: true }));
    await Promise.resolve();
    expect(form.getAttribute("data-dirty")).toBeNull();
  });

  it("keeps dirty when the reset is canceled", async () => {
    const form = mountGuarded();
    const input = form.querySelector("input")!;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(form.getAttribute("data-dirty")).toBe("1");
    const resetEvent = new Event("reset", { bubbles: true, cancelable: true });
    resetEvent.preventDefault();
    form.dispatchEvent(resetEvent);
    await Promise.resolve();
    expect(form.getAttribute("data-dirty")).toBe("1");
  });

  it("reacts to strata-change from STRATA controls", () => {
    const form = mountGuarded();
    form.dispatchEvent(
      new CustomEvent("strata-change", { bubbles: true, composed: true }),
    );
    expect(form.getAttribute("data-dirty")).toBe("1");
  });
});
