import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { stubRemoteFonts } from "./font-stub";

const LIFECYCLE = [
  "drawer-before-show",
  "drawer-show",
  "drawer-open",
  "drawer-shown",
  "drawer-before-hide",
  "drawer-hide",
  "drawer-close",
  "drawer-hidden",
];

async function mountDrawer(page: Page, innerHTML = "") {
  await page.evaluate((html) => {
    document.body.innerHTML = "";
    const drawer = document.createElement("strata-drawer");
    drawer.innerHTML = html;
    document.body.appendChild(drawer);
    (window as unknown as { __events: string[] }).__events = [];
    for (const name of [
      "drawer-before-show",
      "drawer-show",
      "drawer-open",
      "drawer-shown",
      "drawer-before-hide",
      "drawer-hide",
      "drawer-close",
      "drawer-hidden",
    ]) {
      drawer.addEventListener(name, () =>
        (window as unknown as { __events: string[] }).__events.push(name),
      );
    }
  }, innerHTML);
  await page.evaluate(async () => {
    const drawer = document.querySelector("strata-drawer")!;
    await customElements.whenDefined("strata-drawer");
    await (drawer as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
  });
}

function setOpen(page: Page, open: boolean) {
  return page.evaluate(async (value) => {
    const drawer = document.querySelector("strata-drawer")! as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    drawer.open = value;
    await drawer.updateComplete;
    await drawer.updateComplete;
  }, open);
}

function events(page: Page): Promise<string[]> {
  return page.evaluate(
    () => (window as unknown as { __events: string[] }).__events,
  );
}

function drawerState(page: Page) {
  return page.evaluate(() => {
    const drawer = document.querySelector("strata-drawer")!;
    const panel = drawer.shadowRoot!.querySelector(
      ".strata-drawer",
    ) as HTMLElement;
    const backdrop = drawer.shadowRoot!.querySelector(
      ".strata-drawer-backdrop",
    ) as HTMLElement | null;
    const panelStyle = getComputedStyle(panel);
    return {
      hostVisibility: getComputedStyle(drawer).visibility,
      closing: drawer.hasAttribute("closing"),
      panelTransitionDuration: panelStyle.transitionDuration,
      panelTransitionProperty: panelStyle.transitionProperty,
      panelTransform: panelStyle.transform,
      backdropTransitionDuration: backdrop
        ? getComputedStyle(backdrop).transitionDuration
        : null,
      ariaHidden: panel.getAttribute("aria-hidden"),
      inert: panel.hasAttribute("inert"),
    };
  });
}

test.describe("strata-drawer motion and close integration", () => {
  test.beforeEach(async ({ page }) => {
    await stubRemoteFonts(page);
    await page.goto("/");
  });

  test("panel and backdrop share the motion-slow duration and settle via transitionend", async ({
    page,
  }) => {
    // The global config runs with reducedMotion: "reduce"; opt out to see
    // the real token-driven transitions.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await mountDrawer(page);
    expect((await drawerState(page)).hostVisibility).toBe("hidden");

    await setOpen(page, true);
    const during = await drawerState(page);
    expect(during.hostVisibility).toBe("visible");
    // Panel transitions transform and box-shadow; both run at motion-slow.
    expect(
      during.panelTransitionDuration.split(",").map((part) => part.trim()),
    ).toEqual(["0.28s", "0.28s"]);
    expect(during.panelTransitionProperty).toContain("transform");
    expect(during.backdropTransitionDuration).toBe("0.28s");
    expect(during.ariaHidden).toBe("false");
    expect(during.inert).toBe(false);

    // drawer-shown fires only after the enter transition actually ends.
    await expect
      .poll(() => events(page).then((e) => e.slice(0, 4)), { timeout: 3000 })
      .toEqual([
        "drawer-before-show",
        "drawer-show",
        "drawer-open",
        "drawer-shown",
      ]);

    await setOpen(page, false);
    // While the exit transition runs the host is still visible (closing attr)
    // and the panel is not yet inert/aria-hidden.
    await expect
      .poll(() => drawerState(page), { timeout: 1000 })
      .toMatchObject({
        hostVisibility: "visible",
        closing: true,
        ariaHidden: "false",
        inert: false,
      });
    await expect.poll(() => events(page), { timeout: 3000 }).toEqual(LIFECYCLE);
    await expect
      .poll(() => drawerState(page), { timeout: 3000 })
      .toMatchObject({ hostVisibility: "hidden", closing: false, inert: true });
  });

  test("supports left position with a mirrored slide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await mountDrawer(page);
    const transforms = await page.evaluate(async () => {
      const drawer = document.querySelector("strata-drawer")! as HTMLElement & {
        open: boolean;
        position: string;
        updateComplete: Promise<unknown>;
      };
      drawer.position = "left";
      await drawer.updateComplete;
      const panel = drawer.shadowRoot!.querySelector(
        ".strata-drawer",
      ) as HTMLElement;
      const closed = getComputedStyle(panel).transform;
      drawer.open = true;
      await drawer.updateComplete;
      await new Promise((r) => setTimeout(r, 400));
      return { closed, open: getComputedStyle(panel).transform };
    });
    // Closed: translated fully off-canvas; open: identity matrix.
    expect(transforms.closed).toContain("matrix");
    expect(transforms.closed).not.toBe(transforms.open);
    expect(transforms.open).toBe("matrix(1, 0, 0, 1, 0, 0)");
  });

  test("prefers-reduced-motion settles instantly with no transition", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mountDrawer(page);
    await setOpen(page, true);
    const state = await drawerState(page);
    expect(
      state.panelTransitionDuration.split(",").map((part) => part.trim()),
    ).toEqual(["0s", "0s"]);
    // With a 0ms transition the shown event fires without waiting.
    await expect
      .poll(() => events(page), { timeout: 1000 })
      .toContain("drawer-shown");
  });

  test("Escape closes only the topmost drawer", async ({ page }) => {
    await page.evaluate(() => {
      document.body.innerHTML = "";
      for (const id of ["bottom", "top"]) {
        const drawer = document.createElement("strata-drawer");
        drawer.id = id;
        document.body.appendChild(drawer);
      }
    });
    await page.evaluate(async () => {
      await customElements.whenDefined("strata-drawer");
      for (const id of ["bottom", "top"]) {
        const drawer = document.getElementById(id)! as HTMLElement & {
          open: boolean;
          updateComplete: Promise<unknown>;
        };
        drawer.open = true;
        await drawer.updateComplete;
      }
    });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => ({
      bottom: (document.getElementById("bottom")! as { open: boolean }).open,
      top: (document.getElementById("top")! as { open: boolean }).open,
    }));
    expect(state).toEqual({ bottom: true, top: false });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    expect(
      await page.evaluate(
        () => (document.getElementById("bottom")! as { open: boolean }).open,
      ),
    ).toBe(false);
  });

  test("data-drawer-close inside the panel closes via delegation", async ({
    page,
  }) => {
    await mountDrawer(page, "<button data-drawer-close>Apply</button>");
    await setOpen(page, true);
    await page.evaluate(() => {
      document
        .querySelector("strata-drawer")!
        .querySelector("[data-drawer-close]")!
        .dispatchEvent(
          new MouseEvent("click", { bubbles: true, composed: true }),
        );
    });
    await page.waitForTimeout(500);
    expect(
      await page.evaluate(
        () =>
          (document.querySelector("strata-drawer")! as { open: boolean }).open,
      ),
    ).toBe(false);
    expect(await events(page)).toContain("drawer-close");
  });

  test("open drawer passes axe", async ({ page }) => {
    await mountDrawer(page, "<p>Drawer content</p>");
    await page.evaluate(async () => {
      const drawer = document.querySelector("strata-drawer")! as HTMLElement & {
        open: boolean;
        title: string;
        updateComplete: Promise<unknown>;
      };
      drawer.title = "Filters";
      drawer.open = true;
      await drawer.updateComplete;
    });
    await page.waitForTimeout(500);
    const results = await new AxeBuilder({ page })
      .include("strata-drawer")
      .analyze();
    expect(results.violations.map(({ id, help }) => `${id}: ${help}`)).toEqual(
      [],
    );
  });
});
