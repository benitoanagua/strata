import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";

type Sortable = HTMLElement & {
  updateComplete: Promise<unknown>;
};

afterEach(() => {
  document.body.innerHTML = "";
  (
    document as unknown as {
      elementsFromPoint?: (x: number, y: number) => Element[];
    }
  ).elementsFromPoint = undefined;
});

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as Sortable;
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return el;
}

function itemTexts(el: Sortable): string[] {
  return Array.from(el.children)
    .filter((child): child is HTMLElement => child instanceof HTMLElement)
    .map((item) => item.textContent?.trim() ?? "");
}

/** Set an element's getBoundingClientRect to simulate position/size.
 * Uses vertical layout (taller than wide) so Y-axis determines before/after. */
function mockRect(
  el: HTMLElement,
  rect: { left: number; top: number; right: number; bottom: number },
) {
  el.getBoundingClientRect = () =>
    ({
      ...rect,
      width: rect.right - rect.left,
      height: rect.bottom - rect.top,
      x: rect.left,
      y: rect.top,
      toJSON: () => {},
    }) as unknown as DOMRect;
}

/** Create a PointerEvent-compatible mouse event (jsdom lacks PointerEvent). */
function pointerEvent(
  type: string,
  opts: {
    clientX?: number;
    clientY?: number;
    pointerId?: number;
    button?: number;
  },
) {
  const event = new MouseEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    button: opts.button ?? 0,
    clientX: opts.clientX ?? 0,
    clientY: opts.clientY ?? 0,
  });
  (event as { pointerId?: number }).pointerId = opts.pointerId ?? 1;
  return event as unknown as PointerEvent;
}

/** Mock document.elementsFromPoint so hostFromPoint resolves to the sortable. */
function mockElementsFromPoint(elements: Element[]) {
  (
    document as unknown as {
      elementsFromPoint: (x: number, y: number) => Element[];
    }
  ).elementsFromPoint = () => elements;
}

/** Full drag sequence: pointerdown → pointermove → pointerup. */
async function drag(
  sortable: Sortable,
  item: HTMLElement,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  overElements: Element[] = [item, sortable],
) {
  mockElementsFromPoint(overElements);
  item.dispatchEvent(
    pointerEvent("pointerdown", {
      clientX: startX,
      clientY: startY,
      pointerId: 1,
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  mockElementsFromPoint(overElements);
  document.dispatchEvent(
    pointerEvent("pointermove", { clientX: endX, clientY: endY, pointerId: 1 }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  document.dispatchEvent(
    pointerEvent("pointerup", { clientX: endX, clientY: endY, pointerId: 1 }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("strata-sortable", () => {
  describe("basic rendering", () => {
    it("renders slotted items and assigns role=listitem", async () => {
      const el = await mount(`
        <strata-sortable>
          <div>Uno</div>
          <div>Dos</div>
          <div>Tres</div>
        </strata-sortable>
      `);
      const items = el.querySelectorAll("div");
      expect(items).toHaveLength(3);
      items.forEach((item) => {
        expect(item.getAttribute("role")).toBe("listitem");
        expect(item.tabIndex).toBe(0);
      });
    });

    it("excludes placeholders from visual item count", async () => {
      const el = await mount(`
        <strata-sortable>
          <div>Uno</div>
          <div>Dos</div>
        </strata-sortable>
      `);
      const items = el.querySelectorAll("div");
      expect(items).toHaveLength(2);
    });
  });

  describe("drag and drop — last item regression", () => {
    it("moves the last item to the first position", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      const last = items[2];

      // Vertical layout: Uno[0,0], Dos[0,110], Tres[0,220], each 100px tall
      mockRect(items[0], { left: 0, top: 0, right: 40, bottom: 100 });
      mockRect(items[1], { left: 0, top: 110, right: 40, bottom: 210 });
      mockRect(last, { left: 0, top: 220, right: 40, bottom: 320 });

      // Drag Tres from center (270) to above Uno center (50)
      await drag(el, last, 20, 270, 20, 50, [items[0], el]);

      expect(itemTexts(el)).toEqual(["Tres", "Uno", "Dos"]);
    });

    it("moves the last item to an intermediate position", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      const last = items[2];

      mockRect(items[0], { left: 0, top: 0, right: 40, bottom: 100 });
      mockRect(items[1], { left: 0, top: 110, right: 40, bottom: 210 });
      mockRect(last, { left: 0, top: 220, right: 40, bottom: 320 });

      // Drag Tres from center (270) to between Uno and Dos (160, above Dos center)
      await drag(el, last, 20, 270, 20, 160, [items[1], el]);

      expect(itemTexts(el)).toEqual(["Uno", "Tres", "Dos"]);
    });

    it("moves the last item staying at the last position (no-op)", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      const last = items[2];

      mockRect(items[0], { left: 0, top: 0, right: 40, bottom: 100 });
      mockRect(items[1], { left: 0, top: 110, right: 40, bottom: 210 });
      mockRect(last, { left: 0, top: 220, right: 40, bottom: 320 });

      // Drag Tres slightly (270 → 260), still below Dos center → stays at end
      await drag(el, last, 20, 270, 20, 260, [items[1], el]);

      expect(itemTexts(el)).toEqual(["Uno", "Dos", "Tres"]);
    });

    it("moves an item downward (not last)", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      const first = items[0];

      mockRect(items[0], { left: 0, top: 0, right: 40, bottom: 100 });
      mockRect(items[1], { left: 0, top: 110, right: 40, bottom: 210 });
      mockRect(items[2], { left: 0, top: 220, right: 40, bottom: 320 });

      // Drag Uno from center (50) to below Dos center (160)
      await drag(el, first, 20, 50, 20, 170, [items[1], el]);

      expect(itemTexts(el)).toEqual(["Dos", "Uno", "Tres"]);
    });

    it("moves an item upward (not last)", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      const last = items[2];

      mockRect(items[0], { left: 0, top: 0, right: 40, bottom: 100 });
      mockRect(items[1], { left: 0, top: 110, right: 40, bottom: 210 });
      mockRect(items[2], { left: 0, top: 220, right: 40, bottom: 320 });

      // Drag Tres from center (270) to above Uno center (50)
      await drag(el, last, 20, 270, 20, 50, [items[0], el]);

      expect(itemTexts(el)).toEqual(["Tres", "Uno", "Dos"]);
    });
  });

  describe("drag and drop — consecutive items", () => {
    it("moves items consecutively without losing any", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">A</div>
          <div style="display:block;width:40px;height:100px">B</div>
          <div style="display:block;width:40px;height:100px">C</div>
          <div style="display:block;width:40px;height:100px">D</div>
          <div style="display:block;width:40px;height:100px">E</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      items.forEach((item, i) => {
        mockRect(item, {
          left: 0,
          top: i * 120,
          right: 40,
          bottom: i * 120 + 100,
        });
      });

      // Move E (last, center y=580) to position 0 (center y=50)
      await drag(el, items[4], 20, 580, 20, 50, [items[0], el]);
      expect(itemTexts(el)).toEqual(["E", "A", "B", "C", "D"]);

      // Re-mock rects for new order
      const items2 = Array.from(el.querySelectorAll("div"));
      items2.forEach((item, i) => {
        mockRect(item, {
          left: 0,
          top: i * 120,
          right: 40,
          bottom: i * 120 + 100,
        });
      });

      // Move A (now at index 1, center y=170) to the end (below last item center y=530)
      await drag(el, items2[1], 20, 170, 20, 540, [items2[4], el]);
      expect(itemTexts(el)).toEqual(["E", "B", "C", "D", "A"]);
    });
  });

  describe("drag and drop — edge cases", () => {
    it("handles a single-item list", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Solo</div>
        </strata-sortable>
      `);

      const item = el.querySelector("div")!;
      mockRect(item, { left: 0, top: 0, right: 40, bottom: 100 });

      await drag(el, item, 20, 50, 20, 50, [item, el]);

      expect(itemTexts(el)).toEqual(["Solo"]);
    });

    it("handles an empty list", async () => {
      const el = await mount(`<strata-sortable></strata-sortable>`);
      expect(itemTexts(el)).toEqual([]);
    });

    it("cancels a drag operation (pointercancel)", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      items.forEach((item, i) => {
        mockRect(item, {
          left: 0,
          top: i * 120,
          right: 40,
          bottom: i * 120 + 100,
        });
      });

      mockElementsFromPoint([items[2], el]);
      items[2].dispatchEvent(
        pointerEvent("pointerdown", {
          clientX: 20,
          clientY: 270,
          pointerId: 1,
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Cancel instead of drop
      document.dispatchEvent(
        pointerEvent("pointercancel", {
          clientX: 20,
          clientY: 270,
          pointerId: 1,
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(itemTexts(el)).toEqual(["Uno", "Dos", "Tres"]);
    });

    it("does not duplicate or lose items", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      items.forEach((item, i) => {
        mockRect(item, {
          left: 0,
          top: i * 120,
          right: 40,
          bottom: i * 120 + 100,
        });
      });

      // Move Tres (last, center y=270) to top (center y=50)
      await drag(el, items[2], 20, 270, 20, 50, [items[0], el]);
      expect(itemTexts(el)).toEqual(["Tres", "Uno", "Dos"]);

      const items2 = Array.from(el.querySelectorAll("div"));
      items2.forEach((item, i) => {
        mockRect(item, {
          left: 0,
          top: i * 120,
          right: 40,
          bottom: i * 120 + 100,
        });
      });

      // Move Uno (now at index 1, center y=170) to bottom (below Tres center y=290)
      await drag(el, items2[1], 20, 170, 20, 300, [items2[2], el]);
      expect(itemTexts(el)).toEqual(["Tres", "Dos", "Uno"]);

      // Verify no duplication: still 3 items
      expect(el.querySelectorAll("div")).toHaveLength(3);
    });
  });

  describe("keyboard reordering", () => {
    it("moves an item up with ArrowUp", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      items[2].focus();

      items[2].dispatchEvent(
        new KeyboardEvent("keydown", {
          bubbles: true,
          composed: true,
          cancelable: true,
          key: "ArrowUp",
        }),
      );

      expect(itemTexts(el)).toEqual(["Uno", "Tres", "Dos"]);
    });

    it("moves an item down with ArrowDown", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      items[0].focus();

      items[0].dispatchEvent(
        new KeyboardEvent("keydown", {
          bubbles: true,
          composed: true,
          cancelable: true,
          key: "ArrowDown",
        }),
      );

      expect(itemTexts(el)).toEqual(["Dos", "Uno", "Tres"]);
    });
  });

  describe("events", () => {
    it("dispatches strata-sort-moved on reorder", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
          <div style="display:block;width:40px;height:100px">Tres</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      items.forEach((item, i) => {
        mockRect(item, {
          left: 0,
          top: i * 120,
          right: 40,
          bottom: i * 120 + 100,
        });
      });

      const order: string[][] = [];
      el.addEventListener("strata-sort-moved", (event: Event) => {
        const detail = (event as CustomEvent).detail as {
          order: HTMLElement[];
        };
        order.push(detail.order.map((o) => o.textContent?.trim() ?? ""));
      });

      await drag(el, items[2], 20, 270, 20, 50, [items[0], el]);

      expect(order.length).toBeGreaterThan(0);
      expect(order[order.length - 1]).toEqual(["Tres", "Uno", "Dos"]);
    });

    it("dispatches strata-sort-start on drag start", async () => {
      const el = await mount(`
        <strata-sortable>
          <div style="display:block;width:40px;height:100px">Uno</div>
          <div style="display:block;width:40px;height:100px">Dos</div>
        </strata-sortable>
      `);

      const items = Array.from(el.querySelectorAll("div"));
      items.forEach((item, i) => {
        mockRect(item, {
          left: 0,
          top: i * 120,
          right: 40,
          bottom: i * 120 + 100,
        });
      });

      let started = false;
      el.addEventListener("strata-sort-start", () => {
        started = true;
      });

      // Need pointerMove past threshold to activate drag (strata-sort-start fires on activation)
      mockElementsFromPoint([items[1], el]);
      items[1].dispatchEvent(
        pointerEvent("pointerdown", {
          clientX: 20,
          clientY: 170,
          pointerId: 1,
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      document.dispatchEvent(
        pointerEvent("pointermove", {
          clientX: 20,
          clientY: 185,
          pointerId: 1,
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(started).toBe(true);
    });
  });
});
