import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { stubRemoteFonts } from "./font-stub";

const SHELL_HTML = `
  <div slot="header"><h1>Panel</h1></div>
  <div slot="sidebar"><a href="#">Inicio</a><a href="#">Ajustes</a></div>
  <p>Contenido principal de la aplicación con texto lo bastante largo
     para evaluar la medida de línea en anchos reducidos.</p>`;

async function mountShell(
  page: Page,
  containerWidth: number,
  viewport: { width: number; height: number },
  collapsible = "auto",
) {
  await page.setViewportSize(viewport);
  await page.evaluate(
    ([html, width, col]) => {
      document.body.innerHTML = "";
      const wrap = document.createElement("div");
      wrap.id = "shell-wrap";
      wrap.style.width = `${width}px`;
      wrap.innerHTML = `<strata-app-shell collapsible="${col}">${html}</strata-app-shell>`;
      document.body.appendChild(wrap);
    },
    [SHELL_HTML, containerWidth, collapsible] as const,
  );
  await page.evaluate(async () => {
    const host = document.querySelector("strata-app-shell")!;
    await customElements.whenDefined("strata-app-shell");
    await (host as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
  });
}

interface ShellMetrics {
  columns: number;
  toggleVisible: boolean;
  sidebarDisplay: string;
  sidebarPosition: string;
  mainWidth: number;
  shellScrollWidth: number;
  shellClientWidth: number;
  docScrollWidth: number;
}

async function metrics(page: Page): Promise<ShellMetrics> {
  return page.evaluate(() => {
    const host = document.querySelector("strata-app-shell")!;
    const shell = host.shadowRoot!.querySelector(".strata-shell")!;
    const sidebar = host.shadowRoot!.querySelector(
      ".strata-shell__sidebar",
    ) as HTMLElement | null;
    const toggle = host.shadowRoot!.querySelector(
      ".strata-shell__toggle",
    ) as HTMLElement | null;
    const main = host.shadowRoot!.querySelector(
      ".strata-shell__main",
    )! as HTMLElement;
    const cs = getComputedStyle(shell);
    return {
      columns: cs.gridTemplateColumns.split(" ").filter(Boolean).length,
      toggleVisible: toggle
        ? getComputedStyle(toggle).display !== "none"
        : false,
      // In drawer mode the rail nav is not rendered at all; report it as
      // hidden so the layout assertions stay meaningful.
      sidebarDisplay: sidebar ? getComputedStyle(sidebar).display : "none",
      sidebarPosition: sidebar ? getComputedStyle(sidebar).position : "",
      mainWidth: main.getBoundingClientRect().width,
      shellScrollWidth: shell.scrollWidth,
      shellClientWidth: shell.clientWidth,
      docScrollWidth: document.documentElement.scrollWidth,
    };
  });
}

test.describe("strata-app-shell container-query responsive layout", () => {
  test.beforeEach(async ({ page }) => {
    await stubRemoteFonts(page);
    await page.goto("/");
  });

  // The decisive case: wide viewport, narrow container → mobile layout.
  for (const width of [320, 375, 412, 600, 768, 899]) {
    test(`container ${width}px on a 1440px viewport uses single column + drawer`, async ({
      page,
    }) => {
      await mountShell(page, width, { width: 1440, height: 900 });
      const m = await metrics(page);
      expect(m.columns).toBe(1);
      expect(m.toggleVisible).toBe(true);
      expect(m.sidebarDisplay).toBe("none");
      // Main content gets the full container width — no squeezed column.
      expect(m.mainWidth).toBeGreaterThan(width * 0.8);
      // No horizontal overflow anywhere.
      expect(m.shellScrollWidth).toBeLessThanOrEqual(m.shellClientWidth + 1);
      expect(m.docScrollWidth).toBeLessThanOrEqual(1440);
    });
  }

  for (const width of [900, 1024, 1280]) {
    test(`container ${width}px on a 1440px viewport uses the desktop rail`, async ({
      page,
    }) => {
      await mountShell(page, width, { width: 1440, height: 900 });
      const m = await metrics(page);
      expect(m.columns).toBe(2);
      expect(m.toggleVisible).toBe(false);
      expect(m.sidebarDisplay).toBe("block");
      expect(m.sidebarPosition).toBe("sticky");
      expect(m.shellScrollWidth).toBeLessThanOrEqual(m.shellClientWidth + 1);
    });
  }

  test("viewport 375px + container 375px behaves identically", async ({
    page,
  }) => {
    await mountShell(page, 375, { width: 375, height: 812 });
    const m = await metrics(page);
    expect(m.columns).toBe(1);
    expect(m.toggleVisible).toBe(true);
    expect(m.sidebarDisplay).toBe("none");
  });

  test("drawer opens, closes via backdrop and Escape, and exposes aria state", async ({
    page,
  }) => {
    await mountShell(page, 375, { width: 1440, height: 900 });
    const toggle = page.locator("strata-app-shell .strata-shell__toggle");
    // Toggle and drawer live in shadow DOM — pierce via evaluate instead.
    const state = await page.evaluate(async () => {
      const host = document.querySelector("strata-app-shell")!;
      const btn = host.shadowRoot!.querySelector<HTMLButtonElement>(
        ".strata-shell__toggle",
      )!;
      const drawer = host.shadowRoot!.querySelector(
        "strata-drawer",
      )! as HTMLElement & {
        open: boolean;
        updateComplete: Promise<unknown>;
      };
      const backdrop = drawer.shadowRoot!.querySelector(
        ".strata-drawer-backdrop",
      )! as HTMLElement;
      const settle = async () => {
        await drawer.updateComplete;
        await (host as HTMLElement & { updateComplete: Promise<unknown> })
          .updateComplete;
        await drawer.updateComplete;
        // Let the CSS transition actually run before sampling styles.
        await new Promise((resolve) => setTimeout(resolve, 500));
      };
      btn.click();
      await settle();
      const open = {
        expanded: btn.getAttribute("aria-expanded"),
        drawerOpen: drawer.open,
        backdropOpacity: getComputedStyle(backdrop).opacity,
      };
      // Close via backdrop click.
      backdrop.click();
      await settle();
      const afterBackdrop = {
        expanded: btn.getAttribute("aria-expanded"),
        drawerOpen: drawer.open,
      };
      // Reopen, then close via Escape.
      btn.click();
      await settle();
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
      await settle();
      const afterEscape = {
        expanded: btn.getAttribute("aria-expanded"),
        drawerOpen: drawer.open,
      };
      return { open, afterBackdrop, afterEscape };
    });

    expect(state.open.expanded).toBe("true");
    expect(state.open.drawerOpen).toBe(true);
    expect(state.open.backdropOpacity).toBe("1");
    expect(state.afterBackdrop.expanded).toBe("false");
    expect(state.afterBackdrop.drawerOpen).toBe(false);
    expect(state.afterEscape.expanded).toBe("false");
    expect(state.afterEscape.drawerOpen).toBe(false);
  });

  test("keyboard focus enters the drawer and returns to its toggle on close", async ({
    page,
  }) => {
    await mountShell(page, 375, { width: 1440, height: 900 });
    const toggle = page.getByRole("button", { name: "Open navigation" });
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "Close navigation" }).first(),
    ).toHaveAttribute("aria-expanded", "true");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const host = document.querySelector("strata-app-shell")!;
          const drawer = host.shadowRoot?.querySelector("strata-drawer");
          // Focus inside the drawer's own shadow root lands on its close
          // button; from the shell's shadow root the drawer host is active.
          return (
            host.shadowRoot?.activeElement === drawer &&
            drawer?.shadowRoot?.activeElement?.tagName.toLowerCase() ===
              "strata-close-button"
          );
        }),
      )
      .toBe(true);

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Open navigation" }),
    ).toBeFocused();
  });

  test("the drawer close control restores focus to its toggle", async ({
    page,
  }) => {
    await mountShell(page, 375, { width: 1440, height: 900 });
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.getByRole("button", { name: "Close drawer" }).click();
    await expect(
      page.getByRole("button", { name: "Open navigation" }),
    ).toBeFocused();
  });

  test("a slotted strata-menu fills the drawer without a nested card or landmark", async ({
    page,
  }) => {
    await page.evaluate(() => {
      document.body.innerHTML = "";
      const wrap = document.createElement("div");
      wrap.style.width = "375px";
      wrap.innerHTML = `<strata-app-shell collapsible="auto"><strata-menu slot="sidebar" variant="plain" label="Panel nav"><strata-menu-item label="Inicio" href="#"></strata-menu-item><strata-menu-item label="Ajustes" href="#"></strata-menu-item></strata-menu><p>Main</p></strata-app-shell>`;
      document.body.appendChild(wrap);
    });
    await page.evaluate(async () => {
      const host = document.querySelector("strata-app-shell")!;
      await customElements.whenDefined("strata-app-shell");
      await (host as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;
      // Let slotchange propagate and re-render settle.
      await new Promise((resolve) => setTimeout(resolve, 50));
      await (host as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;
    });

    const result = await page.evaluate(async () => {
      const host = document.querySelector("strata-app-shell")!;
      const shell = host.shadowRoot!;
      const drawer = shell.querySelector("strata-drawer")!;
      const wrapper = shell.querySelector(".strata-shell__drawer-nav")!;
      const menu = host.querySelector("strata-menu")!;
      const menuNav = menu.shadowRoot!.querySelector(".strata-menu")!;
      const btn = shell.querySelector<HTMLButtonElement>(
        ".strata-shell__toggle",
      )!;
      btn.click();
      await (drawer as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 500));
      const menuStyle = getComputedStyle(menuNav as Element);
      return {
        wrapperTag: wrapper.tagName.toLowerCase(),
        shellNavCount: shell.querySelectorAll("nav").length,
        menuNavLabel: menuNav.getAttribute("aria-label"),
        menuBackground: menuStyle.backgroundColor,
        menuPadding: menuStyle.padding,
        menuBorderWidth: menuStyle.borderTopWidth,
        menuBorderRadius: menuStyle.borderTopLeftRadius,
        menuWidth: (menuNav as HTMLElement).getBoundingClientRect().width,
        bodyWidth: drawer
          .shadowRoot!.querySelector(".strata-drawer__body")!
          .getBoundingClientRect().width,
      };
    });

    // The menu owns the single navigation landmark; the shell adds none.
    expect(result.wrapperTag).toBe("div");
    expect(result.shellNavCount).toBe(0);
    expect(result.menuNavLabel).toBe("Panel nav");
    // variant="plain": no card chrome — transparent, no padding/border/radius.
    expect(result.menuBackground).toBe("rgba(0, 0, 0, 0)");
    expect(result.menuPadding).toBe("0px");
    expect(result.menuBorderWidth).toBe("0px");
    expect(result.menuBorderRadius).toBe("0px");
    // The menu fills the drawer body width (no floating card).
    expect(result.menuWidth).toBeGreaterThan(result.bodyWidth * 0.9);
  });

  test("skip navigation moves focus to main content", async ({ page }) => {
    await mountShell(page, 375, { width: 1440, height: 900 });
    await page.getByRole("link", { name: "Skip to content" }).focus();
    await page.keyboard.press("Enter");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const host = document.querySelector("strata-app-shell")!;
          return (
            host.shadowRoot?.activeElement ===
            host.shadowRoot.querySelector(".strata-shell__main")
          );
        }),
      )
      .toBe(true);
  });

  test("light and dark themes use their semantic surface tokens", async ({
    page,
  }) => {
    await mountShell(page, 375, { width: 1440, height: 900 });
    const surface = async () =>
      page.evaluate(() => {
        const host = document.querySelector("strata-app-shell")!;
        return getComputedStyle(
          host.shadowRoot!.querySelector(".strata-shell__main")!,
        ).backgroundColor;
      });

    await page.evaluate(() =>
      document.documentElement.setAttribute("data-theme", "light"),
    );
    const light = await surface();
    await page.evaluate(() =>
      document.documentElement.setAttribute("data-theme", "dark"),
    );
    const dark = await surface();
    expect(dark).not.toBe(light);
  });

  test("reduced motion preference does not introduce shell animation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mountShell(page, 375, { width: 1440, height: 900 });
    const motion = await page.evaluate(() => {
      const host = document.querySelector("strata-app-shell")!;
      const toggle = host.shadowRoot!.querySelector(".strata-shell__toggle")!;
      const styles = getComputedStyle(toggle);
      return {
        transition: styles.transitionDuration,
        animation: styles.animationDuration,
      };
    });
    expect(motion).toEqual({ transition: "0s", animation: "0s" });
  });

  test("closed and open navigation states pass axe", async ({ page }) => {
    await mountShell(page, 375, { width: 1440, height: 900 });
    for (const open of [false, true]) {
      if (open)
        await page.getByRole("button", { name: "Open navigation" }).click();
      const results = await new AxeBuilder({ page })
        .include("strata-app-shell")
        .analyze();
      expect(
        results.violations.map(({ id, help }) => `${id}: ${help}`),
      ).toEqual([]);
      if (open) await page.keyboard.press("Escape");
    }
  });

  test("collapsible=never keeps the sidebar stacked at every width", async ({
    page,
  }) => {
    await mountShell(page, 375, { width: 1440, height: 900 }, "never");
    const m = await metrics(page);
    expect(m.columns).toBe(1);
    expect(m.toggleVisible).toBe(false);
    expect(m.sidebarDisplay).toBe("block");
    expect(m.sidebarPosition).not.toBe("fixed");
    await mountShell(page, 1280, { width: 1440, height: 900 }, "never");
    const wide = await metrics(page);
    expect(wide.columns).toBe(2);
    expect(wide.sidebarPosition).toBe("sticky");
  });

  test("catalog mobile preview uses the drawer layout on a wide viewport", async ({
    page,
  }) => {
    // Reproduces the reported capture: the catalog's "mobile" viewport only
    // narrows the preview container (max-width 360px) — the browser viewport
    // stays wide, so a media query would wrongly pick the desktop rail.
    await page.evaluate(() => {
      window.localStorage.setItem(
        "strata-catalog-viewer",
        JSON.stringify({
          version: 1,
          theme: "light",
          surface: "light",
          viewport: "mobile",
          motion: "system",
        }),
      );
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.goto("/#/app-shell", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".preview-viewport")).toHaveClass(
      /viewport-mobile/,
    );
    const launcher = page.locator(".preview-stage > .preview-launch");
    if (await launcher.count()) await launcher.click();
    const preview = page.locator(".preview-stage > strata-app-shell");
    await expect(preview).toBeAttached();
    await page.waitForTimeout(300);

    const m = await page.evaluate(() => {
      const host = document.querySelector(".preview-stage > strata-app-shell")!;
      const shell = host.shadowRoot!.querySelector(".strata-shell")!;
      const sidebar = host.shadowRoot!.querySelector(
        ".strata-shell__sidebar",
      ) as HTMLElement | null;
      const toggle = host.shadowRoot!.querySelector(
        ".strata-shell__toggle",
      ) as HTMLElement | null;
      const main = host.shadowRoot!.querySelector(
        ".strata-shell__main",
      )! as HTMLElement;
      return {
        hostWidth: (host as HTMLElement).getBoundingClientRect().width,
        columns: getComputedStyle(shell)
          .gridTemplateColumns.split(" ")
          .filter(Boolean).length,
        toggleVisible: toggle
          ? getComputedStyle(toggle).display !== "none"
          : false,
        // The rail nav is not rendered at all in drawer mode.
        sidebarDisplay: sidebar ? getComputedStyle(sidebar).display : "none",
        mainWidth: main.getBoundingClientRect().width,
        docScrollWidth: document.documentElement.scrollWidth,
      };
    });
    expect(m.hostWidth).toBeLessThanOrEqual(360);
    expect(m.columns).toBe(1);
    expect(m.toggleVisible).toBe(true);
    expect(m.sidebarDisplay).toBe("none");
    expect(m.mainWidth).toBeGreaterThan(m.hostWidth * 0.7);
    expect(m.docScrollWidth).toBeLessThanOrEqual(1440);
  });

  test("resizing the container live switches layout without reload", async ({
    page,
  }) => {
    await mountShell(page, 375, { width: 1440, height: 900 });
    expect((await metrics(page)).columns).toBe(1);
    await page.evaluate(() => {
      (document.getElementById("shell-wrap") as HTMLElement).style.width =
        "1200px";
    });
    await page.waitForTimeout(100);
    const wide = await metrics(page);
    expect(wide.columns).toBe(2);
    expect(wide.sidebarDisplay).toBe("block");
    await page.evaluate(() => {
      (document.getElementById("shell-wrap") as HTMLElement).style.width =
        "500px";
    });
    await page.waitForTimeout(100);
    expect((await metrics(page)).columns).toBe(1);
  });
});
