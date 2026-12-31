import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { CSSResult } from "lit";
import { installFormInternalsPolyfill } from "./helpers/form-internals-polyfill.js";
import "../src/elements/index.js";
import { StrataSearchField } from "../src/elements/SearchField/SearchField.js";
import { StrataTextField } from "../src/elements/TextField/TextField.js";

beforeAll(() => {
  installFormInternalsPolyfill();
});

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("lang");
});

type SearchFieldEl = StrataSearchField & {
  updateComplete: Promise<unknown>;
  shadowRoot: ShadowRoot;
};

async function mount<T extends HTMLElement = SearchFieldEl>(
  markup: string,
): Promise<T> {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as T;
  const elements = [el, ...Array.from(el.querySelectorAll("*"))];
  await Promise.all(
    elements.map(
      (node) =>
        (node as unknown as { updateComplete?: Promise<unknown> })
          .updateComplete,
    ),
  );
  return el;
}

function inner(sf: SearchFieldEl) {
  return {
    input: sf.shadowRoot.querySelector("input") as HTMLInputElement,
    clear: sf.shadowRoot.querySelector(
      ".strata-search-field__clear",
    ) as HTMLButtonElement | null,
    searchIcon: sf.shadowRoot.querySelector(
      'iconify-icon[icon="carbon:search"]',
    ),
  };
}

describe("strata-search-field clear button", () => {
  it("keeps the decorative search icon visible with and without a value", async () => {
    const empty = await mount(`<strata-search-field></strata-search-field>`);
    expect(inner(empty).searchIcon).toBeTruthy();
    empty.remove();

    const filled = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    expect(inner(filled).searchIcon).toBeTruthy();
    filled.remove();
  });

  it("hides the clear button when empty and shows it when a value exists", async () => {
    const sf = await mount(`<strata-search-field></strata-search-field>`);
    expect(inner(sf).clear).toBeNull();

    sf.value = "wiki";
    await sf.updateComplete;
    expect(inner(sf).clear).toBeTruthy();

    sf.value = "";
    await sf.updateComplete;
    expect(inner(sf).clear).toBeNull();
    sf.remove();
  });

  it("renders a type=button with a localized accessible name and carbon:close icon", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    const clear = inner(sf).clear!;
    expect(clear.tagName).toBe("BUTTON");
    expect(clear.type).toBe("button");
    expect(clear.getAttribute("aria-label")).toBe("Clear search");
    expect(clear.textContent?.trim()).toBe("");
    const icon = clear.querySelector("iconify-icon");
    expect(icon?.getAttribute("icon")).toBe("carbon:close");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    sf.remove();
  });

  it("localizes the clear button name", async () => {
    document.documentElement.setAttribute("lang", "es");
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    expect(inner(sf).clear?.getAttribute("aria-label")).toBe("Borrar búsqueda");
    sf.remove();
  });

  it("clears the value, syncs form state and emits strata-input + strata-change", async () => {
    const form = await mount<HTMLFormElement>(`
      <form>
        <strata-search-field name="q" value="wiki" required></strata-search-field>
      </form>
    `);
    const sf = form.querySelector("strata-search-field") as SearchFieldEl;
    await sf.updateComplete;

    const events: string[] = [];
    const details: unknown[] = [];
    sf.addEventListener("strata-input", (e) => {
      events.push("strata-input");
      details.push((e as CustomEvent).detail.value);
    });
    sf.addEventListener("strata-change", (e) => {
      events.push("strata-change");
      details.push((e as CustomEvent).detail.value);
    });

    const { clear, input } = inner(sf);
    clear!.click();
    await sf.updateComplete;

    expect(sf.value).toBe("");
    expect(input.value).toBe("");
    expect(new FormData(form).get("q")).toBe("");
    expect(events).toEqual(["strata-input", "strata-change"]);
    expect(details).toEqual(["", ""]);
    sf.remove();
    form.remove();
  });

  it("returns focus to the input after clearing", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    const { clear, input } = inner(sf);
    clear!.focus();
    clear!.click();
    await sf.updateComplete;
    expect(sf.shadowRoot.activeElement).toBe(input);
    sf.remove();
  });

  it("does not submit the parent form", async () => {
    const form = await mount<HTMLFormElement>(`
      <form>
        <strata-search-field name="q" value="wiki"></strata-search-field>
        <button type="submit">Go</button>
      </form>
    `);
    const sf = form.querySelector("strata-search-field") as SearchFieldEl;
    await sf.updateComplete;

    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    inner(sf).clear!.click();
    await sf.updateComplete;

    expect(onSubmit).not.toHaveBeenCalled();
    sf.remove();
    form.remove();
  });

  it("disabled field renders a disabled clear button that does nothing", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki" disabled></strata-search-field>`,
    );
    const clear = inner(sf).clear!;
    expect(clear.disabled).toBe(true);

    const onInput = vi.fn();
    const onChange = vi.fn();
    sf.addEventListener("strata-input", onInput);
    sf.addEventListener("strata-change", onChange);

    clear.click();
    await sf.updateComplete;

    expect(sf.value).toBe("wiki");
    expect(inner(sf).input.value).toBe("wiki");
    expect(onInput).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    sf.remove();
  });

  it("suppresses the native browser search cancel decoration", () => {
    const cssText = (StrataSearchField.styles as unknown as CSSResult[])
      .map((style) => style.cssText)
      .join("\n");
    expect(cssText).toContain("::-webkit-search-cancel-button");
    expect(cssText).toContain("appearance: none");
  });

  it("keeps input accessible name and validation behavior", async () => {
    const sf = await mount(
      `<strata-search-field label="Site search" value="wiki" required></strata-search-field>`,
    );
    const { input } = inner(sf);
    expect(input.getAttribute("aria-label")).toBe("Site search");
    expect(input.getAttribute("type")).toBe("search");

    sf.value = "";
    await sf.updateComplete;
    expect(sf.checkValidity()).toBe(false);
    expect(sf.validity.valueMissing).toBe(true);
    sf.remove();
  });
});

describe("strata-search-field vs strata-text-field alignment", () => {
  function shadowCss(el: HTMLElement & { shadowRoot: ShadowRoot }) {
    return Array.from(el.shadowRoot.querySelectorAll("style"))
      .map((s) => s.textContent ?? "")
      .join("\n");
  }

  async function mountPair(
    value = "wiki",
  ): Promise<[SearchFieldEl, StrataTextField & { shadowRoot: ShadowRoot }]> {
    const sf = await mount(
      `<strata-search-field value="${value}"></strata-search-field>`,
    );
    const tf = (await mount(
      `<strata-text-field value="${value}"></strata-text-field>`,
    )) as StrataTextField & { shadowRoot: ShadowRoot };
    return [sf, tf];
  }

  it("shares the control height token with TextField", async () => {
    const [sf, tf] = await mountPair();
    const sfCss = shadowCss(sf);
    const tfCss = shadowCss(tf);
    expect(sfCss).toContain("control-height-medium");
    expect(tfCss).toContain("control-height-medium");
    sf.remove();
    tf.remove();
  });

  it("shares the border token and radius with TextField", async () => {
    const [sf, tf] = await mountPair();
    const sfCss = shadowCss(sf);
    const tfCss = shadowCss(tf);
    for (const css of [sfCss, tfCss]) {
      expect(css).toContain("border-strong");
      expect(css).toContain("radius-medium");
    }
    sf.remove();
    tf.remove();
  });

  it("uses the same focus contract as TextField (focus ring, offset, tokens)", async () => {
    const [sf, tf] = await mountPair();
    const sfCss = shadowCss(sf);
    const tfCss = shadowCss(tf);

    // TextField applies the focus ring on the input; SearchField applies the
    // identical token contract on the field container via :focus-within so a
    // single indicator is shown whether the input or the clear button is focused.
    expect(tfCss).toContain("border-color: var(--strata-color-focus-ring)");
    expect(tfCss).toContain("outline-offset: 1px");
    expect(tfCss).toContain(
      "color-mix(in srgb, var(--strata-color-focus-ring)",
    );
    expect(sfCss).toContain("border-color: var(--strata-color-focus-ring)");
    expect(sfCss).toContain("outline-offset: 1px");
    expect(sfCss).toContain(
      "color-mix(in srgb, var(--strata-color-focus-ring)",
    );
    expect(sfCss).toContain(":focus-within");
    sf.remove();
    tf.remove();
  });

  it("keeps a single focus indicator when the clear button is focused", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    const { clear } = inner(sf);
    clear!.focus();
    await sf.updateComplete;
    // Focusing the clear button keeps the field focused: the focus indicator
    // is not lost. SearchField exposes a single field-level :focus-within
    // ring (the input keeps outline: 0 and has no per-input focus ring).
    const css = shadowCss(sf);
    expect(css).toContain(".strata-field:focus-within");
    expect(css).toContain("border-color: var(--strata-color-focus-ring)");
    expect(css).not.toContain("input:focus");
    sf.remove();
  });

  it("error state colors the field border in both components", async () => {
    const [sf, tf] = await mountPair();
    sf.error = true;
    tf.error = true;
    await Promise.all([sf.updateComplete, tf.updateComplete]);
    expect(shadowCss(sf)).toContain("status-error");
    expect(shadowCss(tf)).toContain("status-error");
    sf.remove();
    tf.remove();
  });

  it("disabled state reduces opacity in both components", async () => {
    const [sf, tf] = await mountPair();
    sf.disabled = true;
    tf.disabled = true;
    await Promise.all([sf.updateComplete, tf.updateComplete]);
    expect(shadowCss(sf)).toContain("opacity: 0.45");
    expect(shadowCss(tf)).toContain("opacity: 0.45");
    sf.remove();
    tf.remove();
  });

  it("field height does not grow when the clear button appears", async () => {
    const empty = await mount(`<strata-search-field></strata-search-field>`);
    const emptyHeight = (
      empty.shadowRoot.querySelector(".strata-field") as HTMLElement
    ).getBoundingClientRect().height;
    empty.remove();

    const filled = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    const filledHeight = (
      filled.shadowRoot.querySelector(".strata-field") as HTMLElement
    ).getBoundingClientRect().height;
    expect(filledHeight).toBe(emptyHeight);
    filled.remove();
  });

  it("the search icon and clear button do not alter the input alignment", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    const { input, clear } = inner(sf);
    expect(clear).toBeTruthy();
    // The input stays a flex: 1 child of the field (it shrinks to make room
    // for the clear button instead of shifting its text alignment).
    const inputCss = shadowCss(sf);
    expect(inputCss).toContain(".strata-field input {");
    expect(inputCss).toContain("flex: 1;");
    // The input keeps its natural left alignment (no align attribute).
    expect(input.getAttribute("align")).toBeNull();
    sf.remove();
  });
});
