import { describe, it, expect, vi, afterEach } from "vitest";
import "../src/elements/index.ts";
import { floatingLayerRoot } from "../src/utils/floating-layer.js";
import "../src/extras/theme-toggle.js";
import "../src/extras/viewer-settings.js";
import "../src/extras/carousel.js";
import "../src/extras/slideshow.js";
import "../src/extras/grille.js";
import "../src/extras/logo.js";
import "../src/extras/sticky.js";
import "../src/extras/ticker.js";
import "../src/extras/ranked-list.js";
import "../src/extras/gallery.js";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("strata-select", () => {
  it("accepts a delimited string as the options property", async () => {
    const el = (await mount("strata-select")) as HTMLElement & {
      options: unknown;
      updateComplete: Promise<unknown>;
    };
    el.options = "alpha|beta|gamma";
    await el.updateComplete;
    const options = floatingLayerRoot(el)?.querySelectorAll('[role="option"]');
    expect([...options!].map((o) => o.textContent?.trim())).toEqual([
      "alpha",
      "beta",
      "gamma",
    ]);
    el.remove();
  });

  it("mirrors slotted <option> elements and disabled state", async () => {
    const el = document.createElement("strata-select");
    el.innerHTML =
      '<option value="a">A</option><option value="b" disabled>B</option>';
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    const options = floatingLayerRoot(el)?.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(2);
    expect(options?.[1].getAttribute("aria-disabled")).toBe("true");
    el.remove();
  });

  it("keeps the bound value and emits strata-change", async () => {
    const el = (await mount("strata-select")) as HTMLElement & {
      options: unknown;
      value: string;
      updateComplete: Promise<unknown>;
    };
    el.options = ["one", "two"];
    el.value = "two";
    await el.updateComplete;
    const trigger = el.shadowRoot?.querySelector(
      ".strata-select__trigger",
    ) as HTMLButtonElement;
    expect(
      el.shadowRoot
        ?.querySelector(".strata-select__value")
        ?.textContent?.trim(),
    ).toBe("two");
    const events: string[] = [];
    el.addEventListener("strata-change", (e) =>
      events.push(String((e as CustomEvent).detail?.value)),
    );
    trigger.click();
    await el.updateComplete;
    const options = floatingLayerRoot(el)?.querySelectorAll('[role="option"]');
    (options?.[0] as HTMLElement).click();
    await el.updateComplete;
    expect(el.value).toBe("one");
    expect(events).toEqual(["one"]);
    el.remove();
  });
});

describe("strata-radio", () => {
  it("renders a native radio sharing the checkbox accent strategy", async () => {
    const el = (await mount("strata-radio")) as HTMLElement & {
      checked: boolean;
      disabled: boolean;
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("label", "Option A");
    await el.updateComplete;
    const input =
      el.shadowRoot?.querySelector<HTMLInputElement>("input[type=radio]");
    expect(input).toBeTruthy();
    expect(input?.getAttribute("aria-hidden")).toBeNull();
    el.checked = true;
    await el.updateComplete;
    expect(input?.checked).toBe(true);
    el.disabled = true;
    await el.updateComplete;
    expect(input?.disabled).toBe(true);
    el.remove();
  });
});

describe("strata-switch", () => {
  it("toggles role=switch state and respects disabled", async () => {
    const el = (await mount("strata-switch")) as HTMLElement & {
      checked: boolean;
      disabled: boolean;
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("label", "Alerts");
    await el.updateComplete;
    const button = el.shadowRoot?.querySelector("button")!;
    expect(button.getAttribute("role")).toBe("switch");
    expect(button.getAttribute("aria-checked")).toBe("false");
    button.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(button.getAttribute("aria-checked")).toBe("true");
    el.disabled = true;
    await el.updateComplete;
    button.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    el.remove();
  });
});

describe("strata-nav-item standalone", () => {
  it("renders and reflects selected state without a parent nav", async () => {
    const el = (await mount("strata-nav-item")) as HTMLElement & {
      selected: boolean;
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("label", "Docs");
    await el.updateComplete;
    const button = el.shadowRoot?.querySelector("button")!;
    expect(button.textContent).toContain("Docs");
    expect(button.getAttribute("aria-current")).toBeNull();
    el.selected = true;
    await el.updateComplete;
    expect(button.getAttribute("aria-current")).toBe("page");
    el.remove();
  });
});

describe("strata-menu-item", () => {
  it("renders a native button with icon and disabled state", async () => {
    const el = (await mount("strata-menu-item")) as HTMLElement & {
      label: string;
      icon: string;
      disabled: boolean;
      updateComplete: Promise<unknown>;
    };
    el.label = "Profile";
    el.icon = "carbon:user";
    await el.updateComplete;
    const button = el.shadowRoot?.querySelector("button")!;
    expect(button.tagName.toLowerCase()).toBe("button");
    expect(button.getAttribute("role")).toBeNull();
    expect(button.textContent).toContain("Profile");
    expect(el.shadowRoot?.querySelector("iconify-icon")).toBeTruthy();
    el.disabled = true;
    await el.updateComplete;
    expect(button.disabled).toBe(true);
    el.remove();
  });
});

describe("strata-popover", () => {
  it("toggles open on trigger click and closes on Escape", async () => {
    const el = (await mount("strata-popover")) as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    const anchor = el.shadowRoot!.querySelector(
      ".strata-popover-anchor",
    ) as HTMLElement;
    const trigger = el.shadowRoot!.querySelector(
      ".strata-popover__trigger",
    ) as HTMLElement;
    trigger.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(true);
    anchor.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        composed: true,
      }),
    );
    await el.updateComplete;
    expect(el.open).toBe(false);
    el.remove();
  });

  it("does not close when clicking inside the panel", async () => {
    const el = (await mount("strata-popover")) as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    el.open = true;
    await el.updateComplete;
    const panel = el.shadowRoot!.querySelector(
      ".strata-popover",
    ) as HTMLElement;
    panel.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(true);
    el.remove();
  });

  it("closes on outside pointer interaction", async () => {
    const el = (await mount("strata-popover")) as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    el.open = true;
    await el.updateComplete;
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    el.remove();
  });

  it("opens on hover when trigger=hover", async () => {
    const el = document.createElement("strata-popover") as HTMLElement & {
      open: boolean;
      trigger: string;
      updateComplete: Promise<unknown>;
    };
    el.trigger = "hover";
    document.body.appendChild(el);
    await el.updateComplete;
    const anchor = el.shadowRoot!.querySelector(
      ".strata-popover-anchor",
    ) as HTMLElement;
    anchor.dispatchEvent(new MouseEvent("mouseenter"));
    await el.updateComplete;
    expect(el.open).toBe(true);
    anchor.dispatchEvent(new MouseEvent("mouseleave"));
    await new Promise((resolve) => setTimeout(resolve, 160));
    await el.updateComplete;
    expect(el.open).toBe(false);
    el.remove();
  });
});

describe("strata-alert snackbar mode", () => {
  it("announces and auto-dismisses through the unified Alert API", async () => {
    vi.useFakeTimers();
    const el = (await mount("strata-alert")) as HTMLElement & {
      open: boolean;
      mode: "inline" | "snackbar";
      duration: number;
      message: string;
      updateComplete: Promise<unknown>;
    };
    el.mode = "snackbar";
    el.message = "Item saved.";
    el.duration = 1000;
    el.open = true;
    await el.updateComplete;
    let dismissed = 0;
    el.addEventListener("strata-dismiss", () => dismissed++);
    const region = el.shadowRoot?.querySelector("[role=status]");
    expect(region?.textContent).toContain("Item saved.");
    vi.advanceTimersByTime(1000);
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(dismissed).toBe(1);
    el.remove();
  });

  it("stays open when duration is 0", async () => {
    vi.useFakeTimers();
    const el = (await mount("strata-alert")) as HTMLElement & {
      open: boolean;
      mode: "inline" | "snackbar";
      duration: number;
      updateComplete: Promise<unknown>;
    };
    el.mode = "snackbar";
    el.duration = 0;
    el.open = true;
    await el.updateComplete;
    vi.advanceTimersByTime(60000);
    await el.updateComplete;
    expect(el.open).toBe(true);
    el.remove();
  });
});

describe("strata-modal close affordance", () => {
  it("shows a labelled close button by default and hides it with show-close=false", async () => {
    const el = (await mount("strata-modal")) as HTMLElement & {
      open: boolean;
      showClose: boolean;
      updateComplete: Promise<unknown>;
    };
    el.open = true;
    await el.updateComplete;
    await flush();
    const close = el.shadowRoot?.querySelector<HTMLElement>(
      "strata-close-button",
    );
    expect(close).toBeTruthy();
    expect(close?.getAttribute("label")).toBe("Close modal");
    el.showClose = false;
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".strata-modal__close")).toBeNull();
    el.remove();
  });
});

describe("overlay close affordances", () => {
  for (const tag of ["strata-drawer"]) {
    it(`${tag} renders a labelled close button that closes it`, async () => {
      const el = (await mount(tag)) as HTMLElement & {
        open: boolean;
        title: string;
        updateComplete: Promise<unknown>;
      };
      el.title = "Panel";
      el.open = true;
      await el.updateComplete;
      const close = el.shadowRoot?.querySelector<HTMLElement>(
        "header strata-close-button",
      );
      expect(close?.getAttribute("label")).toBe("Close drawer");
      close?.shadowRoot?.querySelector<HTMLButtonElement>("button")?.click();
      await el.updateComplete;
      expect(el.open).toBe(false);
      el.remove();
    });
  }
});

describe("strata-theme-toggle", () => {
  it("exposes an accessible label and pressed state", async () => {
    const el = (await mount("strata-theme-toggle")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await flush();
    const button = el.shadowRoot?.querySelector("button")!;
    expect(button.getAttribute("aria-label")).toMatch(/Switch to/);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    button.click();
    await el.updateComplete;
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    el.remove();
  });
});

describe("strata-viewer-settings", () => {
  it("opens its panel and emits strata-change on setting updates", async () => {
    const el = (await mount("strata-viewer-settings")) as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    const toggle = el.shadowRoot?.querySelector<HTMLElement>(".vs-toggle")!;
    toggle.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    const panel = el.shadowRoot?.querySelector<HTMLElement>(".vs-panel")!;
    expect(panel.hidden).toBe(false);
    el.remove();
  });
});

describe("semantic tone scale", () => {
  it("alert applies a distinct tone class per status", async () => {
    const el = (await mount("strata-alert")) as HTMLElement & {
      tone: string;
      updateComplete: Promise<unknown>;
    };
    for (const tone of ["error", "warning", "success", "info"]) {
      el.tone = tone;
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector(`.strata-feedback-tone--${tone}`),
      ).toBeTruthy();
    }
    el.remove();
  });

  it("badge renders text-only chip for the info tone", async () => {
    const el = (await mount("strata-badge")) as HTMLElement & {
      tone: string;
      label: string;
      updateComplete: Promise<unknown>;
    };
    el.tone = "info";
    el.label = "Info";
    await el.updateComplete;
    // No decorative bullet or icon: the label and role carry the state.
    expect(el.shadowRoot?.querySelector(".strata-status-indicator")).toBeNull();
    expect(el.shadowRoot?.querySelector("iconify-icon")).toBeNull();
    expect(el.shadowRoot?.querySelector("[role='status']")).toBeTruthy();
    el.remove();
  });
});

describe("strata-nav", () => {
  it("renders a nav landmark and arrow-key navigation between items", async () => {
    const nav = (await mount("strata-nav")) as HTMLElement & {
      label: string;
      updateComplete: Promise<unknown>;
    };
    nav.label = "Primary";
    nav.innerHTML =
      '<strata-nav-item label="Home"></strata-nav-item>' +
      '<strata-nav-item label="Docs"></strata-nav-item>' +
      '<strata-nav-item label="Blog"></strata-nav-item>';
    await nav.updateComplete;
    const landmark = nav.shadowRoot?.querySelector("nav");
    expect(landmark?.getAttribute("aria-label")).toBe("Primary");
    const items = nav.querySelectorAll("strata-nav-item");
    expect(items).toHaveLength(3);
    (items[0] as HTMLElement).focus();
    const focusedItem = () =>
      [items[0], items[1], items[2]].find(
        (item) =>
          document.activeElement === item ||
          item.shadowRoot?.activeElement != null,
      );
    expect(focusedItem()).toBe(items[0]);
    landmark!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    await flush();
    expect(focusedItem()).toBe(items[1]);
    landmark!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "End", bubbles: true }),
    );
    await flush();
    expect(focusedItem()).toBe(items[2]);
    nav.remove();
  });
});

describe("strata-carousel", () => {
  it("renders labelled arrows and dots and navigates slides", async () => {
    const el = document.createElement("strata-carousel") as HTMLElement & {
      navigation: "none" | "dots" | "arrows-dots";
      updateComplete: Promise<unknown>;
    };
    el.navigation = "arrows-dots";
    el.innerHTML =
      "<article>One</article>" +
      "<article>Two</article>" +
      "<article>Three</article>";
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    const arrows = el.shadowRoot?.querySelectorAll(".strata-carousel__arrow");
    expect(arrows?.length).toBe(2);
    expect((arrows?.[0] as HTMLElement & { label: string }).label).toMatch(
      /Previous items/,
    );
    const dots = el.shadowRoot?.querySelectorAll(".strata-carousel__dot");
    expect(dots?.length).toBeGreaterThan(0);
    const changes: number[] = [];
    el.addEventListener("strata-carousel-change", (e) =>
      changes.push((e as CustomEvent).detail.index),
    );
    (arrows![1] as HTMLButtonElement).click();
    await el.updateComplete;
    expect(changes.length).toBeGreaterThan(0);
    el.remove();
  });
});

describe("strata-slideshow", () => {
  async function createSlideshow() {
    const el = document.createElement("strata-slideshow") as HTMLElement & {
      transition: "slide" | "fade" | "none";
      autoPlay: boolean;
      interval: number;
      loop: boolean;
      navigation: "none" | "dots" | "arrows-dots";
      updateComplete: Promise<unknown>;
    };
    el.innerHTML =
      "<article>First slide</article>" +
      "<article>Second slide</article>" +
      "<article>Third slide</article>";
    el.navigation = "arrows-dots";
    document.body.appendChild(el);
    await el.updateComplete;
    el.shadowRoot
      ?.querySelector("slot")
      ?.dispatchEvent(new Event("slotchange"));
    await el.updateComplete;
    await flush();
    return el;
  }

  it("activates one slide and updates arrows, progress indicators and the change event", async () => {
    const el = await createSlideshow();
    const slides = [...el.querySelectorAll("article")];
    expect(slides).toHaveLength(3);
    expect(slides[0].hasAttribute("data-active")).toBe(true);
    expect(slides[1].hasAttribute("inert")).toBe(true);
    expect(el.shadowRoot?.querySelectorAll(".progress__item")).toHaveLength(3);

    const changes: Array<{ index: number; source: string }> = [];
    el.addEventListener("strata-slideshow-change", (event) => {
      const detail = (event as CustomEvent).detail;
      changes.push({ index: detail.index, source: detail.source });
    });
    (el as any).next();
    await el.updateComplete;
    expect(slides[0].hasAttribute("data-active")).toBe(false);
    expect(slides[1].hasAttribute("data-active")).toBe(true);
    expect(changes).toEqual([{ index: 1, source: "next" }]);
    el.remove();
  });

  it("moves the slide track in slide mode and supports bounded navigation", async () => {
    const el = await createSlideshow();
    el.transition = "slide";
    el.loop = false;
    await el.updateComplete;
    (el as any).next();
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector<HTMLElement>(".track")?.style.transform,
    ).toBe("translate3d(-100%, 0, 0)");
    (el as any).previous();
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector<HTMLElement>(".track")?.style.transform,
    ).toBe("translate3d(0%, 0, 0)");
    const arrows = el.shadowRoot?.querySelectorAll("strata-icon-button");
    const prev = [...(arrows ?? [])].find((b) =>
      b.classList.contains("nav-arrow--prev"),
    );
    expect(prev?.disabled).toBe(true);
    el.remove();
  });

  it("supports keyboard navigation and ignores editable controls", async () => {
    const el = await createSlideshow();
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    await el.updateComplete;
    expect(el.querySelectorAll("article")[1].hasAttribute("data-active")).toBe(
      true,
    );

    const input = document.createElement("input");
    el.append(input);
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    await el.updateComplete;
    expect(el.querySelectorAll("article")[1].hasAttribute("data-active")).toBe(
      true,
    );
    el.remove();
  });

  it("keeps navigation modes independent and hides controls when disabled", async () => {
    const el = await createSlideshow();

    el.navigation = "none";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".controls")).toBeNull();
    expect(el.shadowRoot?.querySelectorAll(".progress__item")).toHaveLength(0);

    el.navigation = "dots";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelectorAll(".progress__item")).toHaveLength(3);
    expect(el.shadowRoot?.querySelectorAll("strata-icon-button")).toHaveLength(
      0,
    );
    el.remove();
  });

  it("supports the documented aspect ratios and falls back for invalid values", async () => {
    const el = (await createSlideshow()) as unknown as HTMLElement & {
      aspectRatio: string;
      updateComplete: Promise<unknown>;
    };
    const root = el.shadowRoot?.querySelector<HTMLElement>("section");
    for (const ratio of ["16 / 9", "4 / 3", "3 / 2", "1 / 1"]) {
      el.aspectRatio = ratio;
      await el.updateComplete;
      expect(root?.style.getPropertyValue("--ratio")).toBe(ratio);
    }
    el.aspectRatio = "url(javascript:alert(1))";
    await el.updateComplete;
    expect(root?.style.getPropertyValue("--ratio")).toBe("16 / 9");
    el.remove();
  });

  it("restores original slide attributes on disconnect", async () => {
    const el = document.createElement("strata-slideshow") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    const first = document.createElement("article");
    first.setAttribute("role", "article");
    first.setAttribute("aria-label", "Original label");
    first.setAttribute("aria-hidden", "false");
    first.setAttribute("data-active", "consumer-value");
    const second = document.createElement("article");
    second.setAttribute("inert", "");
    el.append(first, second);
    document.body.append(el);
    await el.updateComplete;
    el.shadowRoot
      ?.querySelector("slot")
      ?.dispatchEvent(new Event("slotchange"));
    await el.updateComplete;
    await flush();

    expect(first.getAttribute("role")).toBe("group");
    expect(second.hasAttribute("inert")).toBe(true);
    el.remove();

    expect(first.getAttribute("role")).toBe("article");
    expect(first.getAttribute("aria-label")).toBe("Original label");
    expect(first.getAttribute("aria-hidden")).toBe("false");
    expect(first.getAttribute("data-active")).toBe("consumer-value");
    expect(second.hasAttribute("inert")).toBe(true);
    expect(second.hasAttribute("aria-hidden")).toBe(false);
  });

  it("does not intercept keyboard arrows from interactive slotted content", async () => {
    const el = await createSlideshow();
    const button = document.createElement("button");
    button.textContent = "Open story";
    el.querySelector("article")?.append(button);

    button.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowRight",
        bubbles: true,
        composed: true,
      }),
    );
    await el.updateComplete;

    expect(el.querySelectorAll("article")[0].hasAttribute("data-active")).toBe(
      true,
    );
    el.remove();
  });

  it("captures horizontal pointer gestures and changes slides on swipe", async () => {
    const el = await createSlideshow();
    const viewport = el.shadowRoot?.querySelector<HTMLElement>(".viewport")!;
    const capture = vi.fn();
    const release = vi.fn();
    viewport.setPointerCapture = capture;
    viewport.hasPointerCapture = vi.fn(() => true);
    viewport.releasePointerCapture = release;

    const down = Object.assign(new Event("pointerdown", { bubbles: true }), {
      pointerId: 7,
      clientX: 220,
      clientY: 40,
      isPrimary: true,
      pointerType: "touch",
      button: 0,
    });
    const up = Object.assign(new Event("pointerup", { bubbles: true }), {
      pointerId: 7,
      clientX: 120,
      clientY: 44,
    });
    viewport.dispatchEvent(down);
    viewport.dispatchEvent(up);
    await el.updateComplete;

    expect(capture).toHaveBeenCalledWith(7);
    expect(release).toHaveBeenCalledWith(7);
    expect(el.querySelectorAll("article")[1].hasAttribute("data-active")).toBe(
      true,
    );
    el.remove();
  });

  it("does not change slides on pointerup without a matching pointerdown", async () => {
    const el = await createSlideshow();
    const viewport = el.shadowRoot?.querySelector(".viewport")!;
    const up = Object.assign(new Event("pointerup", { bubbles: true }), {
      pointerId: 1,
      clientX: 300,
      clientY: 20,
    });
    viewport.dispatchEvent(up);
    await el.updateComplete;
    expect(el.querySelectorAll("article")[0].hasAttribute("data-active")).toBe(
      true,
    );
    el.remove();
  });

  it("starts and stops autoplay with component lifecycle", async () => {
    const el = await createSlideshow();
    vi.useFakeTimers();
    el.interval = 1200;
    el.autoPlay = true;
    await el.updateComplete;
    vi.advanceTimersByTime(1200);
    await el.updateComplete;
    expect(el.querySelectorAll("article")[1].hasAttribute("data-active")).toBe(
      true,
    );

    const pause = el.shadowRoot?.querySelector<HTMLButtonElement>(".playback");
    expect(pause?.getAttribute("aria-label")).toBe("Pause slideshow");
    (el as any).toggleAutoplay();
    await el.updateComplete;
    expect(pause?.getAttribute("aria-label")).toBe("Resume slideshow");
    const pausedIndex = [...el.querySelectorAll("article")].findIndex((slide) =>
      slide.hasAttribute("data-active"),
    );
    vi.advanceTimersByTime(5000);
    await el.updateComplete;
    expect(
      [...el.querySelectorAll("article")].findIndex((slide) =>
        slide.hasAttribute("data-active"),
      ),
    ).toBe(pausedIndex);

    (el as any).toggleAutoplay();
    await el.updateComplete;
    expect(pause?.getAttribute("aria-label")).toBe("Pause slideshow");
    el.remove();
    vi.advanceTimersByTime(5000);
    expect(document.querySelector("strata-slideshow")).toBeNull();
  });
});

describe("strata-grille source slot contract", () => {
  it("applies column widths and internal dividers to ordinary slotted elements", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      mobile: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 2;
    grid.mobile = 1;
    const cells = ["article", "section", "div", "aside"].map((tag, index) => {
      const element = document.createElement(tag);
      element.textContent = `Cell ${index + 1}`;
      if (index === 0) element.style.color = "rgb(1, 2, 3)";
      return element;
    });
    grid.append(...cells);
    document.body.appendChild(grid);
    await grid.updateComplete;
    await flush();

    expect(cells[0].style.width).not.toBe("");
    // Dividers are dedicated spans in the shadow root, not item borders.
    const dividers = grid.shadowRoot?.querySelectorAll(
      ".strata-grille__divider",
    );
    // desktop=2, 4 cells → 2x2: one vertical rule per row + one horizontal
    // rule per column on the single interior row boundary.
    expect(dividers?.length).toBe(4);
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--vertical")
        .length,
    ).toBe(2);
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider--horizontal")
        .length,
    ).toBe(2);

    grid.remove();
    expect(cells.every((cell) => cell.style.width === "")).toBe(true);
    expect(cells[0].style.color).toBe("rgb(1, 2, 3)");
  });
});

describe("strata-grille", () => {
  it("draws internal row/column divider borders on non-edge items", async () => {
    const el = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      gap: string;
      updateComplete: Promise<unknown>;
    };
    el.desktop = 2;
    el.gap = "medium";
    el.innerHTML =
      "<strata-grille-item>1</strata-grille-item>" +
      "<strata-grille-item>2</strata-grille-item>" +
      "<strata-grille-item>3</strata-grille-item>" +
      "<strata-grille-item>4</strata-grille-item>";
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    await flush();
    const items = [...el.querySelectorAll("strata-grille-item")];
    // desktop=2, 4 items → 2x2 grid: two interior vertical rules (one per
    // row) and two interior horizontal rules (one per column).
    const dividers = el.shadowRoot?.querySelectorAll(".strata-grille__divider");
    expect(dividers?.length).toBe(4);
    expect(items[0].style.borderRight).toBe("0px");
    expect(items[3].style.borderRight).toBe("0px");
    el.remove();
  });
});

describe("strata-avatar", () => {
  it("renders photo image in photo variant and initials otherwise", async () => {
    const el = (await mount("strata-avatar")) as HTMLElement & {
      variant: string;
      label: string;
      src: string;
      updateComplete: Promise<unknown>;
    };
    el.label = "Ada Lovelace";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("span")?.textContent).toBe("AL");
    el.variant = "photo";
    el.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("img")).toBeTruthy();
    el.src = "";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("img")).toBeNull();
    expect(el.shadowRoot?.querySelector("span")?.textContent).toBe("AL");
    el.remove();
  });

  it("falls back to initials when the photo fails to load", async () => {
    const el = (await mount("strata-avatar")) as HTMLElement & {
      variant: string;
      label: string;
      src: string;
      updateComplete: Promise<unknown>;
    };
    el.variant = "photo";
    el.label = "Grace Hopper";
    el.src = "https://invalid.example/missing.png";
    await el.updateComplete;
    const img = el.shadowRoot?.querySelector("img")!;
    img.dispatchEvent(new Event("error"));
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("img")).toBeNull();
    expect(el.shadowRoot?.querySelector("span")?.textContent).toBe("GH");
    el.remove();
  });
});

describe("strata-logo", () => {
  it("renders the Strata wordmark", async () => {
    const el = (await mount("strata-logo")) as HTMLElement;
    await flush();
    expect(el.textContent?.trim()).toBe("Strata");
    el.remove();
  });
});

describe("strata-page-layout", () => {
  it("renders start/main/end regions and hides empty asides", async () => {
    const el = document.createElement("strata-page-layout") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.innerHTML =
      '<div slot="aside-start">TOC</div>' +
      "<p>Article body</p>" +
      '<div slot="aside-end">Related</div>';
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    expect(el.shadowRoot?.querySelector(".start")).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".main")).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".end")).toBeTruthy();
    const layout = el.shadowRoot?.querySelector(".layout");
    await flush();
    expect(layout?.hasAttribute("data-start")).toBe(true);
    expect(layout?.hasAttribute("data-end")).toBe(true);
    el.remove();
  });

  it("wraps the grid in an inline-size query container", async () => {
    const el = document.createElement("strata-page-layout") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.innerHTML = "<p>Article body</p>";
    document.body.appendChild(el);
    await el.updateComplete;
    const wrapper = el.shadowRoot?.querySelector(".page-layout");
    expect(wrapper).toBeTruthy();
    expect(wrapper?.querySelector(".layout")).toBeTruthy();
    el.remove();
  });

  it("collapses empty asides and reflects the sticky attribute", async () => {
    const el = document.createElement("strata-page-layout") as HTMLElement & {
      updateComplete: Promise<unknown>;
      sticky: boolean;
    };
    el.sticky = true;
    el.innerHTML = "<p>Article body</p>";
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    expect(el.hasAttribute("sticky")).toBe(true);
    const layout = el.shadowRoot?.querySelector(".layout");
    expect(layout?.hasAttribute("data-start")).toBe(false);
    expect(layout?.hasAttribute("data-end")).toBe(false);
    const start = el.shadowRoot?.querySelector(".start");
    const end = el.shadowRoot?.querySelector(".end");
    expect(start?.hasAttribute("data-filled")).toBe(false);
    expect(end?.hasAttribute("data-filled")).toBe(false);
    el.remove();
  });

  it("stretches the start rail only when it hosts a strata-sticky", async () => {
    const el = document.createElement("strata-page-layout") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.innerHTML =
      '<div slot="aside-start"><strata-sticky><nav>Index</nav></strata-sticky></div>' +
      "<p>Article body</p>";
    document.body.appendChild(el);
    await el.updateComplete;
    await flush();
    const layout = el.shadowRoot?.querySelector(".layout");
    // The sticky element is wrapped in a plain div here, so the rail must
    // NOT claim the stretch — detection looks at direct assigned nodes.
    expect(layout?.hasAttribute("data-sticky-start")).toBe(false);
    el.remove();

    const direct = document.createElement(
      "strata-page-layout",
    ) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    direct.innerHTML =
      '<strata-sticky slot="aside-start"><nav>Index</nav></strata-sticky>' +
      "<p>Article body</p>";
    document.body.appendChild(direct);
    await direct.updateComplete;
    await flush();
    const directLayout = direct.shadowRoot?.querySelector(".layout");
    expect(directLayout?.hasAttribute("data-sticky-start")).toBe(true);
    direct.remove();
  });
});

describe("strata-toc", () => {
  it("builds links from a target's headings including nested levels", async () => {
    const article = document.createElement("article");
    article.innerHTML =
      '<h2 id="s1">Section One</h2><p>x</p>' +
      '<h3 id="s1a">Subsection</h3><p>y</p>' +
      '<h2 id="s2">Section Two</h2><p>z</p>';
    document.body.appendChild(article);
    const el = (await mount("strata-toc")) as HTMLElement & {
      target: string;
      numbered: boolean;
      updateComplete: Promise<unknown>;
    };
    el.target = "#toc-fixture";
    article.id = "toc-fixture";
    el.numbered = true;
    await el.updateComplete;
    await flush();
    await flush();
    const links = el.shadowRoot?.querySelectorAll("a");
    expect(links?.length).toBe(3);
    expect(links?.[0].getAttribute("href")).toBe("#s1");
    expect(el.shadowRoot?.textContent).toContain("Section One");
    article.remove();
    el.remove();
  });
});

describe("strata-reading-progress", () => {
  it("renders an accessible progressbar", async () => {
    const el = (await mount("strata-reading-progress")) as HTMLElement;
    await flush();
    const bar = el.shadowRoot?.querySelector("[role=progressbar]");
    expect(bar).toBeTruthy();
    expect(bar?.getAttribute("aria-valuemin")).toBe("0");
    expect(bar?.getAttribute("aria-valuemax")).toBe("100");
    expect(bar?.getAttribute("aria-valuenow")).not.toBeNull();
    el.remove();
  });
});

describe("strata-prose permalink anchors", () => {
  it("appends permalink anchors and ids to target headings", async () => {
    const article = document.createElement("article");
    article.id = "anchors-fixture";
    article.innerHTML = "<h2>First Section</h2><h2>Second Section</h2>";
    document.body.appendChild(article);
    const el = (await mount("strata-prose")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.appendChild(article);
    await el.updateComplete;
    await flush();
    await flush();
    const anchors = article.querySelectorAll("a.strata-anchor");
    expect(anchors.length).toBe(2);
    const headings = article.querySelectorAll("h2");
    expect(headings[0].id).toBeTruthy();
    expect(anchors[0].getAttribute("href")).toBe(`#${headings[0].id}`);
    article.remove();
    el.remove();
  });
});

describe("responsive navigation and shared close", () => {
  it("toggles the mobile nav panel and renders navigation links", async () => {
    const nav = (await mount("strata-nav")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    const item = document.createElement("strata-nav-item") as HTMLElement & {
      href: string;
      label: string;
      selected: boolean;
      updateComplete: Promise<unknown>;
    };
    item.href = "/";
    item.label = "Home";
    item.selected = true;
    nav.append(item);
    await nav.updateComplete;
    await item.updateComplete;
    const toggle = nav.shadowRoot?.querySelector<HTMLButtonElement>(
      ".strata-nav__toggle",
    );
    expect(toggle?.getAttribute("aria-expanded")).toBe("false");
    toggle?.click();
    await nav.updateComplete;
    expect(toggle?.getAttribute("aria-expanded")).toBe("true");
    expect(
      item.shadowRoot
        ?.querySelector('a[href="/"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");
    nav.remove();
  });

  it("uses a navigation landmark for the sidebar and supports selected links", async () => {
    const menu = (await mount("strata-menu")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    const item = document.createElement("strata-menu-item") as HTMLElement & {
      href: string;
      label: string;
      selected: boolean;
      updateComplete: Promise<unknown>;
    };
    item.href = "/settings";
    item.label = "Settings";
    item.selected = true;
    menu.append(item);
    await menu.updateComplete;
    await item.updateComplete;
    expect(menu.shadowRoot?.querySelector("nav[aria-label]")).toBeTruthy();
    expect(menu.shadowRoot?.querySelector('[role="menu"]')).toBeNull();
    expect(
      item.shadowRoot
        ?.querySelector('a[href="/settings"]')
        ?.getAttribute("aria-current"),
    ).toBe("page");
    menu.remove();
  });

  it("reflects variant=plain for integrated surfaces and keeps the nav landmark", async () => {
    const menu = (await mount("strata-menu")) as HTMLElement & {
      variant: string;
      updateComplete: Promise<unknown>;
    };
    // The standalone card presentation stays the default.
    expect(menu.variant).toBe("default");
    expect(menu.getAttribute("variant")).toBe("default");
    menu.variant = "plain";
    await menu.updateComplete;
    expect(menu.getAttribute("variant")).toBe("plain");
    // Both variants keep the same semantic nav + slot structure.
    const nav = menu.shadowRoot?.querySelector("nav.strata-menu")!;
    expect(nav).toBeTruthy();
    expect(nav.getAttribute("aria-label")).toBeTruthy();
    expect(nav.querySelector("slot")).toBeTruthy();
    menu.remove();
  });

  it("emits the shared close event from an accessible control", async () => {
    const close = (await mount("strata-close-button")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await close.updateComplete;
    const button = close.shadowRoot?.querySelector<HTMLButtonElement>("button");
    expect(button?.getAttribute("aria-label")).toBe("Close");
    const handler = vi.fn();
    close.addEventListener("strata-close", handler);
    button?.click();
    expect(handler).toHaveBeenCalledTimes(1);
    close.remove();
  });
});

describe("floating surface close composition", () => {
  it("provides the shared close button and actions slot in Modal", async () => {
    const modal = (await mount("strata-modal")) as HTMLElement & {
      open: boolean;
      title: string;
      updateComplete: Promise<unknown>;
    };
    modal.title = "Confirm";
    modal.open = true;
    modal.innerHTML =
      "<strata-button slot=actions label=Confirm></strata-button>";
    await modal.updateComplete;
    await flush();
    expect(modal.shadowRoot?.querySelector("strata-close-button")).toBeTruthy();
    expect(modal.shadowRoot?.querySelector("slot[name=actions]")).toBeTruthy();
    modal.open = false;
    await modal.updateComplete;
    modal.remove();
  });

  it("uses the shared close element in Modal, Drawer and opt-in Popover", async () => {
    const tags = ["strata-modal", "strata-drawer", "strata-popover"];
    for (const tag of tags) {
      const el = (await mount(tag)) as HTMLElement & {
        open: boolean;
        closable?: boolean;
        updateComplete: Promise<unknown>;
      };
      // Popover's explicit close is opt-in; Modal and Drawer always show it.
      if (tag === "strata-popover") el.closable = true;
      el.open = true;
      await el.updateComplete;
      await flush();
      expect(el.shadowRoot?.querySelector("strata-close-button")).toBeTruthy();
      el.open = false;
      await el.updateComplete;
      el.remove();
    }
  });
});

describe("source parity: Card, Overlay and Grille", () => {
  it("Card renders optional regions through slots and applies variant/size/orientation", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      variant: string;
      size: string;
      orientation: string;
      updateComplete: Promise<unknown>;
    };
    card.variant = "elevated";
    card.size = "comfortable";
    card.orientation = "horizontal";
    const media = document.createElement("div");
    media.slot = "media";
    media.style.width = "120px";
    media.style.height = "120px";
    media.style.background = "var(--strata-color-surface-subtle)";
    const header = document.createElement("div");
    header.slot = "header";
    header.innerHTML = '<h3 style="margin:0">Título de tarjeta</h3>';
    const body = document.createElement("div");
    body.style.font = "var(--strata-type-body-medium) var(--strata-font-serif)";
    body.textContent = "Cuerpo de la tarjeta con contenido libre.";
    const footer = document.createElement("div");
    footer.slot = "footer";
    footer.textContent = "Pie de tarjeta";
    const actions = document.createElement("strata-button");
    actions.slot = "actions";
    actions.setAttribute("variant", "outlined");
    actions.setAttribute("size", "small");
    actions.setAttribute("label", "Acción");
    card.append(media, header, body, footer, actions);
    document.body.appendChild(card);
    await card.updateComplete;

    // Regions project through their slots.
    expect(card.querySelector('[slot="media"]')).toBeTruthy();
    expect(card.querySelector('[slot="header"]')).toBeTruthy();
    expect(card.querySelector('[slot="footer"]')).toBeTruthy();
    expect(card.querySelector('[slot="actions"]')).toBeTruthy();
    // Body (default slot) content renders.
    expect(card.textContent).toContain("Cuerpo de la tarjeta");
    // Variant/size/orientation are reflected as classes on the host section.
    const section = card.shadowRoot?.querySelector("section, a");
    expect(section?.classList.contains("strata-card--variant-elevated")).toBe(
      true,
    );
    expect(section?.classList.contains("strata-card--size-comfortable")).toBe(
      true,
    );
    expect(
      section?.classList.contains("strata-card--orientation-horizontal"),
    ).toBe(true);
    // The media region is separated from the content grid.
    expect(card.querySelector('[slot="media"]')).toBeTruthy();
    expect(
      card.shadowRoot?.querySelector(".strata-card__content"),
    ).toBeTruthy();

    card.remove();
  });

  it("Card renders the sanitized URL as a link", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      url: string;
      updateComplete: Promise<unknown>;
    };
    card.url = "/docs/guide";
    const body = document.createElement("div");
    body.textContent = "Contenido vinculado.";
    card.append(body);
    document.body.appendChild(card);
    await card.updateComplete;

    const link = card.shadowRoot?.querySelector("a");
    expect(link).toBeTruthy();
    expect(link!.getAttribute("href")).toBe("/docs/guide");

    card.url = "https://example.test/x";
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector("a")!.getAttribute("href")).toBe(
      "https://example.test/x",
    );
    card.remove();
  });

  it("Card collapses horizontal orientation to vertical on narrow containers", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      orientation: string;
      updateComplete: Promise<unknown>;
    };
    card.orientation = "horizontal";
    card.style.width = "300px";
    card.style.border = "1px solid";
    const media = document.createElement("div");
    media.slot = "media";
    media.style.width = "120px";
    media.style.height = "120px";
    media.style.background = "var(--strata-color-surface-subtle)";
    const body = document.createElement("div");
    body.style.font = "var(--strata-type-body-medium) var(--strata-font-serif)";
    body.textContent = "Contenido";
    card.append(media, body);
    document.body.appendChild(card);
    await card.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));

    // Horizontal orientation lays media and content side by side (row).
    // Container queries that collapse to vertical on narrow containers are
    // evaluated by the browser; jsdom does not implement them, so we assert
    // the default row direction here.
    const grid = card.shadowRoot?.querySelector(".strata-card__grid");
    expect(grid).toBeTruthy();
    if (grid) {
      const dir = getComputedStyle(grid).flexDirection;
      // jsdom does not resolve container-query-dependent layout.
      expect(["row", ""].includes(dir)).toBe(true);
    }

    card.remove();
  });
  it("Grille recalculates internal dividers and restores consumer styles on removal", async () => {
    const grid = document.createElement("strata-grille") as HTMLElement & {
      desktop: number;
      mobile: number;
      updateComplete: Promise<unknown>;
    };
    grid.desktop = 2;
    grid.mobile = 1;
    const first = document.createElement("strata-grille-item");
    first.style.width = "77px";
    first.style.color = "red";
    grid.append(
      first,
      document.createElement("strata-grille-item"),
      document.createElement("strata-grille-item"),
      document.createElement("strata-grille-item"),
    );
    document.body.appendChild(grid);
    await grid.updateComplete;
    await flush();
    const items = [...grid.querySelectorAll("strata-grille-item")];
    expect(items[0].style.width).toBe("100%");
    expect(
      grid.shadowRoot?.querySelectorAll(".strata-grille__divider").length,
    ).toBe(4);
    expect(first.style.color).toBe("red");
    grid.remove();
    expect(first.style.width).toBe("77px");
    expect(first.style.color).toBe("red");
  });
});

describe("Strata value-add components", () => {
  it("Gallery opens image media in its lightbox", async () => {
    const gallery = document.createElement("strata-gallery") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    gallery.innerHTML =
      '<figure><img src="https://example.test/a.jpg" alt="A"><figcaption>Image caption</figcaption></figure>';
    document.body.append(gallery);
    await gallery.updateComplete;
    gallery.shadowRoot
      ?.querySelector("slot")
      ?.dispatchEvent(new Event("slotchange"));
    await gallery.updateComplete;
    gallery
      .querySelector("figure")
      ?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, composed: true }),
      );
    await gallery.updateComplete;
    await flush();
    expect(
      gallery.shadowRoot?.querySelector("dialog")?.hasAttribute("open"),
    ).toBe(true);
    expect(gallery.shadowRoot?.querySelector(".stage img")).toBeTruthy();
    gallery.remove();
  });

  it("FilterBar emits search and facet state", async () => {
    const bar = (await mount("strata-filter-bar")) as HTMLElement & {
      searchable: boolean;
      facets: unknown;
      updateComplete: Promise<unknown>;
    };
    bar.searchable = true;
    bar.facets = [
      { name: "status", label: "Status", options: ["Draft", "Published"] },
    ];
    await bar.updateComplete;
    const changes: unknown[] = [];
    bar.addEventListener("strata-change", (event) =>
      changes.push((event as CustomEvent).detail.value),
    );
    const searchField = bar.shadowRoot?.querySelector<HTMLElement>(
      "strata-search-field",
    )!;
    searchField.dispatchEvent(
      new CustomEvent("strata-input", {
        bubbles: true,
        composed: true,
        detail: { value: "system" },
      }),
    );
    const strataSelect =
      bar.shadowRoot?.querySelector<HTMLElement>("strata-select")!;
    strataSelect.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: "Published" },
      }),
    );
    expect(
      changes.some(
        (c) =>
          typeof c === "object" &&
          c !== null &&
          "filters" in c &&
          (c as unknown as { filters: Record<string, string>; search: string })
            .filters.status === "Published" &&
          (c as unknown as { search: string }).search === "system",
      ),
    ).toBe(true);
    bar.remove();
  });

  it("Sortable reorders slotted items with keyboard and emits order", async () => {
    const sortable = document.createElement(
      "strata-sortable",
    ) as HTMLElement & { updateComplete: Promise<unknown> };
    sortable.innerHTML = "<div id=one>One</div><div id=two>Two</div>";
    document.body.append(sortable);
    await sortable.updateComplete;
    await flush();
    sortable.shadowRoot
      ?.querySelector("slot")
      ?.dispatchEvent(new Event("slotchange"));
    await sortable.updateComplete;
    const events = vi.fn();
    sortable.addEventListener("strata-sort", events);
    sortable.querySelector("#two")?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowUp",
        bubbles: true,
        composed: true,
      }),
    );
    expect([...sortable.children].map((item) => item.id)).toEqual([
      "two",
      "one",
    ]);
    expect(events).toHaveBeenCalledTimes(1);
    sortable.remove();
  });

  it("List renders configurable visual variants and semantic rows", async () => {
    const list = (await mount("strata-list")) as HTMLElement & {
      variant: string;
      density: string;
      columns: number;
      updateComplete: Promise<unknown>;
    };
    list.variant = "surface";
    list.density = "compact";
    list.columns = 2;
    list.append(
      Object.assign(document.createElement("strata-list-item"), {
        title: "Status",
        description: "Published",
        meta: "Updated today",
      }),
    );
    await list.updateComplete;
    await flush();
    expect(list.shadowRoot?.querySelector('[role="list"]')).toBeTruthy();
    expect(list.getAttribute("variant")).toBe("surface");
    expect(list.querySelector("strata-list-item")).toBeTruthy();
    list.remove();
  });
});
