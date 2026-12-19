import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

interface MountOptions {
  listAttrs?: string;
  items?: string;
  width?: number;
}

async function mount(page: Page, options: MountOptions = {}) {
  await page.goto("/");
  return page.evaluate(async (opts) => {
    document.body.innerHTML = "";
    const host = document.createElement("strata-list");
    host.setAttribute("label", "Documentos");
    if (opts.listAttrs) {
      for (const attr of opts.listAttrs.split(" ")) {
        const [name, value] = attr.split("=");
        if (value === undefined) host.setAttribute(name, "");
        else host.setAttribute(name, value.replace(/^"|"$/g, ""));
      }
    }
    host.style.width = `${opts.width ?? 480}px`;
    host.innerHTML =
      opts.items ??
      `
      <strata-list-item title="Artículo publicado" description="Ana Beltrán · 19 dic">
        <strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>
      </strata-list-item>
      <strata-list-item title="Borrador" description="María Fernández · hoy"></strata-list-item>`;
    document.body.appendChild(host);
    await customElements.whenDefined("strata-list");
    await (host as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    await Promise.all(
      [...host.querySelectorAll("strata-list-item")].map(
        (item) =>
          (item as HTMLElement & { updateComplete: Promise<unknown> })
            .updateComplete,
      ),
    );
    // Let slotchange handlers settle region visibility.
    await new Promise((resolve) => setTimeout(resolve, 0));

    const list = host.shadowRoot!.querySelector('[role="list"]')!;
    const items = [...host.querySelectorAll("strata-list-item")];
    const rows = items.map((item) => item.shadowRoot!.querySelector(".row")!);
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, right: r.right, width: r.width };
    };
    const firstItem = items[0] as HTMLElement;
    const firstRow = rows[0];
    const firstRegions = {
      leading: firstRow.querySelector(".region.leading") as HTMLElement,
      trailing: firstRow.querySelector(".region.trailing") as HTMLElement,
      actions: firstRow.querySelector(".region.actions") as HTMLElement,
    };
    const content = firstItem.shadowRoot!.querySelector(".content")!;
    const link = firstItem.shadowRoot!.querySelector("a.link");
    const rowDiv = firstItem.shadowRoot!.querySelector('[role="listitem"]')!;
    return {
      listRole: list.getAttribute("role"),
      listLabel: list.getAttribute("aria-label"),
      itemCount: rows.length,
      firstRowPosinset: rowDiv.getAttribute("aria-posinset"),
      firstRowSetsize: rowDiv.getAttribute("aria-setsize"),
      firstRowAriaCurrent: rowDiv.getAttribute("aria-current"),
      hostWidth: host.getBoundingClientRect().width,
      hostScrollWidth: host.scrollWidth,
      hostClientWidth: host.clientWidth,
      contentRect: rect(content),
      rowRect: rect(firstRow),
      leadingHidden: firstRegions.leading.hasAttribute("hidden"),
      trailingHidden: firstRegions.trailing.hasAttribute("hidden"),
      actionsHidden: firstRegions.actions.hasAttribute("hidden"),
      hasLink: !!link,
      linkHref: link?.getAttribute("href") ?? null,
      firstItemBorderBottom: getComputedStyle(firstItem).borderBottomWidth,
      lastItemBorderBottom: getComputedStyle(items[items.length - 1])
        .borderBottomWidth,
      ordinalContent: link
        ? getComputedStyle(content, "::before").content
        : getComputedStyle(content, "::before").content,
      rowPaddingTop: getComputedStyle(firstRow).paddingTop,
      rowPaddingLeft: getComputedStyle(firstRow).paddingLeft,
      rowPaddingRight: getComputedStyle(firstRow).paddingRight,
      rowBg: getComputedStyle(firstRow).backgroundColor,
      contentGridCols: getComputedStyle(content).gridTemplateColumns,
      titleSlotLeft: (() => {
        const slot = firstItem.shadowRoot!.querySelector(
          'slot[name="title"]',
        ) as HTMLSlotElement;
        const assigned = slot.assignedElements()[0];
        if (!assigned) return null;
        const c = content.getBoundingClientRect();
        return assigned.getBoundingClientRect().left - c.left;
      })(),
    };
  }, options);
}

/** Resolve a STRATA surface token to its computed color for assertions. */
async function tokenColor(page: Page, token: string) {
  return page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.style.background = `var(${name})`;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  }, token);
}

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("strata-list / strata-list-item", () => {
  test("renders list and listitem semantics with positions", async ({
    page,
  }) => {
    const m = await mount(page);
    expect(m.listRole).toBe("list");
    expect(m.listLabel).toBe("Documentos");
    expect(m.itemCount).toBe(2);
    expect(m.firstRowPosinset).toBe("1");
    expect(m.firstRowSetsize).toBe("2");
  });

  test("empty regions collapse: content owns the padded row width", async ({
    page,
  }) => {
    const m = await mount(page, {
      items: `<strata-list-item title="Solo título"></strata-list-item>`,
    });
    expect(m.leadingHidden).toBe(true);
    expect(m.trailingHidden).toBe(true);
    expect(m.actionsHidden).toBe(true);
    // Horizontal padding is symmetric and shared by content and hover.
    expect(m.rowPaddingLeft).toBe(m.rowPaddingRight);
    expect(parseFloat(m.rowPaddingLeft)).toBeGreaterThan(0);
    const inset = parseFloat(m.rowPaddingLeft);
    expect(
      Math.abs(m.contentRect.left - (m.rowRect.left + inset)),
    ).toBeLessThan(2);
    expect(m.contentRect.width).toBeGreaterThan(m.rowRect.width * 0.8);
  });

  test("leading, trailing and actions regions keep natural size", async ({
    page,
  }) => {
    const m = await mount(page, {
      items: `
        <strata-list-item title="Doc" description="Desc">
          <iconify-icon slot="leading" icon="carbon:document"></iconify-icon>
          <strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>
          <button slot="actions" type="button">Editar</button>
        </strata-list-item>`,
    });
    expect(m.leadingHidden).toBe(false);
    expect(m.trailingHidden).toBe(false);
    expect(m.actionsHidden).toBe(false);
    // Content sits between the side regions, not underneath them.
    expect(m.contentRect.left).toBeGreaterThan(m.rowRect.left);
    expect(m.contentRect.width).toBeLessThan(m.rowRect.width);
  });

  test("href renders a native link around the content only", async ({
    page,
  }) => {
    const m = await mount(page, {
      items: `
        <strata-list-item href="#target">
          <span slot="title">Doc</span>
          <button slot="actions" type="button">Eliminar</button>
        </strata-list-item>`,
    });
    expect(m.hasLink).toBe(true);
    expect(m.linkHref).toBe("#target");
    // Actions region is outside the anchor in the flat layout.
    const outside = await page.evaluate(() => {
      const item = document.querySelector("strata-list-item")!;
      const link = item.shadowRoot!.querySelector("a.link")!;
      const actions = item.shadowRoot!.querySelector(".region.actions")!;
      return !link.contains(actions);
    });
    expect(outside).toBe(true);
  });

  test("clicking an action never triggers row navigation", async ({ page }) => {
    await mount(page, {
      items: `
        <strata-list-item href="#row-target">
          <span slot="title">Doc</span>
          <button slot="actions" type="button" id="act">Eliminar</button>
        </strata-list-item>`,
    });
    const before = page.url();
    await page.click("#act");
    await page.waitForTimeout(100);
    expect(page.url()).toBe(before);
    // Sanity check: the content link itself does navigate.
    await page.click("strata-list-item .link");
    await page.waitForTimeout(100);
    expect(page.url()).toContain("#row-target");
  });

  test("disabled suppresses the link and selected exposes aria-current", async ({
    page,
  }) => {
    const m = await mount(page, {
      items: `
        <strata-list-item selected title="Actual"></strata-list-item>
        <strata-list-item href="#x" disabled title="Off"></strata-list-item>`,
    });
    expect(m.firstRowAriaCurrent).toBe("true");
    const second = await page.evaluate(() => {
      const item = document.querySelectorAll("strata-list-item")[1];
      return {
        hasLink: !!item.shadowRoot!.querySelector("a.link"),
        disabledAttr: item.hasAttribute("disabled"),
      };
    });
    expect(second.hasLink).toBe(false);
    expect(second.disabledAttr).toBe(true);
  });

  test("ordered lists expose ordinals and positions", async ({ page }) => {
    const m = await mount(page, {
      listAttrs: "ordered divided",
      items: `
        <strata-list-item title="Uno"></strata-list-item>
        <strata-list-item title="Dos"></strata-list-item>
        <strata-list-item title="Tres"></strata-list-item>`,
    });
    expect(m.firstRowPosinset).toBe("1");
    const ordinals = await page.evaluate(() =>
      [...document.querySelectorAll("strata-list-item")].map((item) => {
        const content = item.shadowRoot!.querySelector(".content")!;
        return getComputedStyle(content, "::before").content;
      }),
    );
    expect(ordinals[0]).toContain("1");
    expect(ordinals[1]).toContain("2");
    expect(ordinals[2]).toContain("3");
  });

  test("unordered lists show no ordinal", async ({ page }) => {
    const m = await mount(page);
    expect(m.ordinalContent).toBe("none");
  });

  test("divided draws hairlines between rows but not after the last", async ({
    page,
  }) => {
    const m = await mount(page, { listAttrs: "divided" });
    expect(m.firstItemBorderBottom).toBe("1px");
    expect(m.lastItemBorderBottom).toBe("0px");
  });

  test("compact density tightens row padding", async ({ page }) => {
    const comfortable = await mount(page);
    const compact = await mount(page, { listAttrs: "density=compact" });
    expect(parseFloat(compact.rowPaddingTop)).toBeLessThan(
      parseFloat(comfortable.rowPaddingTop),
    );
  });

  test("narrow containers keep content inside without overflow", async ({
    page,
  }) => {
    for (const width of [280, 350, 500]) {
      const m = await mount(page, {
        width,
        listAttrs: "divided",
        items: `
          <strata-list-item href="#a">
            <iconify-icon slot="leading" icon="carbon:document"></iconify-icon>
            <span slot="title">Artículo publicado tras una revisión muy exhaustiva</span>
            <span slot="description">Ana Beltrán · 19 dic · Una descripción larga que debe fluir en varias líneas dentro del espacio disponible sin generar scroll horizontal.</span>
            <strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>
            <button slot="actions" type="button">Editar</button>
          </strata-list-item>
          <strata-list-item title="Borrador" description="María Fernández"></strata-list-item>`,
      });
      expect(m.hostScrollWidth).toBeLessThanOrEqual(m.hostClientWidth + 1);
    }
  });

  test("long titles wrap naturally inside the content region", async ({
    page,
  }) => {
    const m = await mount(page, {
      width: 320,
      items: `
        <strata-list-item>
          <span slot="title">Un título extraordinariamente largo que no debería desbordar jamás el contenedor disponible</span>
        </strata-list-item>`,
    });
    expect(m.hostScrollWidth).toBeLessThanOrEqual(m.hostClientWidth + 1);
  });

  test("hover paints the interactive row without layout shift", async ({
    page,
  }) => {
    const m = await mount(page, {
      items: `<strata-list-item href="#doc" title="Vinculado"></strata-list-item>`,
    });
    const hover = await tokenColor(page, "--strata-color-surface-hover");
    const before = await page.evaluate(() => {
      const row = document
        .querySelector("strata-list-item")!
        .shadowRoot!.querySelector(".row")!;
      const r = row.getBoundingClientRect();
      return { top: r.top, left: r.left, width: r.width, height: r.height };
    });
    await page.hover("strata-list-item .row");
    await page.waitForTimeout(50);
    const after = await page.evaluate(() => {
      const row = document
        .querySelector("strata-list-item")!
        .shadowRoot!.querySelector(".row")!;
      const r = row.getBoundingClientRect();
      return {
        rect: { top: r.top, left: r.left, width: r.width, height: r.height },
        bg: getComputedStyle(row).backgroundColor,
      };
    });
    expect(after.bg).toBe(hover);
    expect(after.rect).toEqual(before);
  });

  test("informational, disabled and selected rows handle hover correctly", async ({
    page,
  }) => {
    await mount(page, {
      items: `
        <strata-list-item title="Informativo"></strata-list-item>
        <strata-list-item href="#x" disabled title="Deshabilitado"></strata-list-item>
        <strata-list-item href="#y" selected title="Seleccionado"></strata-list-item>`,
    });
    const hover = await tokenColor(page, "--strata-color-surface-hover");
    const selected = await tokenColor(page, "--strata-color-surface-selected");
    const bgAt = (index: number) =>
      page.evaluate((i) => {
        const row = document
          .querySelectorAll("strata-list-item")
          [i].shadowRoot!.querySelector(".row")!;
        return getComputedStyle(row).backgroundColor;
      }, index);
    const items = page.locator("strata-list-item .row");
    await items.nth(0).hover();
    await page.waitForTimeout(50);
    expect(await bgAt(0)).not.toBe(hover);
    await items.nth(1).hover();
    await page.waitForTimeout(50);
    expect(await bgAt(1)).not.toBe(hover);
    await items.nth(2).hover();
    await page.waitForTimeout(50);
    // Selected is a persistent surface: hover must not swap it.
    expect(await bgAt(2)).toBe(selected);
  });

  test("pressing the link gives active feedback on the whole row", async ({
    page,
  }) => {
    await mount(page, {
      items: `<strata-list-item href="#doc" title="Vinculado"></strata-list-item>`,
    });
    const selected = await tokenColor(page, "--strata-color-surface-selected");
    const link = page.locator("strata-list-item .link");
    await link.hover();
    await page.mouse.down();
    await page.waitForTimeout(50);
    const bg = await page.evaluate(() => {
      const row = document
        .querySelector("strata-list-item")!
        .shadowRoot!.querySelector(".row")!;
      return getComputedStyle(row).backgroundColor;
    });
    await page.mouse.up();
    expect(bg).toBe(selected);
  });

  test("keyboard focus rings the whole row", async ({ page }) => {
    await mount(page, {
      items: `<strata-list-item href="#doc" title="Vinculado"></strata-list-item>`,
    });
    await page.locator("strata-list-item .link").focus();
    // :focus-visible requires keyboard modality; emulate via keyboard.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    const ring = await page.evaluate(() => {
      const item = document.querySelector("strata-list-item")!;
      const row = item.shadowRoot!.querySelector(".row")!;
      const link = item.shadowRoot!.querySelector(".link")!;
      const cs = getComputedStyle(row);
      return {
        active: document.activeElement === item || link.matches(":focus"),
        outline: `${cs.outlineStyle} ${cs.outlineWidth}`,
      };
    });
    expect(ring.active).toBe(true);
    expect(ring.outline).toContain("solid");
    expect(ring.outline).toContain("2px");
  });

  test("title attribute is consumed: no native tooltip remains", async ({
    page,
  }) => {
    await mount(page, {
      items: `<strata-list-item title="Artículo publicado"></strata-list-item>`,
    });
    const state = await page.evaluate(() => {
      const item = document.querySelector("strata-list-item")!;
      return {
        hasTitleAttr: item.hasAttribute("title"),
        text: item.shadowRoot!.querySelector(".content")!.textContent,
      };
    });
    expect(state.hasTitleAttr).toBe(false);
    expect(state.text).toContain("Artículo publicado");
  });

  test("ordered rows reserve a gutter aligned with the content column", async ({
    page,
  }) => {
    const m = await mount(page, {
      listAttrs: "ordered",
      width: 480,
      items: `
        <strata-list-item>
          <span slot="title">Primero</span>
          <span slot="description">Descripción del primer elemento</span>
        </strata-list-item>
        <strata-list-item>
          <span slot="title">Segundo</span>
        </strata-list-item>`,
    });
    // Single content column; the gutter is reserved by padding so every
    // slotted line (display:contents grid items) stays in the text track.
    expect(m.contentGridCols.trim().split(/\s+/)).toHaveLength(1);
    // The title slot starts after the gutter, consistently across rows.
    const offsets = await page.evaluate(() =>
      [...document.querySelectorAll("strata-list-item")].map((item) => {
        const content = item.shadowRoot!.querySelector(".content")!;
        const slot = item.shadowRoot!.querySelector(
          'slot[name="title"]',
        ) as HTMLSlotElement;
        const assigned = slot.assignedElements()[0]!;
        const c = content.getBoundingClientRect();
        const t = assigned.getBoundingClientRect();
        return {
          cols: getComputedStyle(content).gridTemplateColumns,
          offset: t.left - c.left,
          marker: getComputedStyle(content, "::before").content,
        };
      }),
    );
    expect(offsets[0].cols).toBe(offsets[1].cols);
    expect(offsets[0].offset).toBeCloseTo(offsets[1].offset, 0);
    expect(offsets[0].offset).toBeGreaterThan(20);
    expect(offsets[0].marker).toContain("1");
    expect(offsets[1].marker).toContain("2");
  });

  test("surface variant collapses row inline padding (no double inset)", async ({
    page,
  }) => {
    const m = await mount(page, { listAttrs: "variant=surface" });
    expect(m.rowPaddingLeft).toBe("0px");
    expect(Math.abs(m.contentRect.left - m.rowRect.left)).toBeLessThan(2);
  });

  test("narrow ordered rows wrap trailing instead of crushing content", async ({
    page,
  }) => {
    await page.goto("/");
    const regions = (width: number) =>
      page.evaluate(async (w) => {
        document.body.innerHTML = "";
        const host = document.createElement("strata-list");
        host.setAttribute("ordered", "");
        host.style.width = `${w}px`;
        host.innerHTML = `
          <strata-list-item>
            <iconify-icon slot="leading" icon="carbon:document"></iconify-icon>
            <span slot="title">Artículo publicado</span>
            <span slot="description">Ana Beltrán · 19 dic</span>
            <strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>
          </strata-list-item>`;
        document.body.appendChild(host);
        await customElements.whenDefined("strata-list");
        await new Promise((r) => setTimeout(r, 300));
        const item = host.querySelector("strata-list-item")!;
        const row = item.shadowRoot!.querySelector(".row")!;
        const content = item.shadowRoot!.querySelector(".content")!;
        const trailing = item.shadowRoot!.querySelector(".region.trailing")!;
        const c = content.getBoundingClientRect();
        const t = trailing.getBoundingClientRect();
        return {
          contentWidth: c.width,
          contentTop: c.top,
          trailingTop: t.top,
          scrollOk: host.scrollWidth <= host.clientWidth + 1,
        };
      }, width);
    const narrow = await regions(300);
    // The badge drops to a second line; the text column keeps real width.
    expect(narrow.trailingTop).toBeGreaterThan(narrow.contentTop + 8);
    expect(narrow.contentWidth).toBeGreaterThan(130);
    expect(narrow.scrollOk).toBe(true);
    const wide = await regions(560);
    // With room, everything stays on one line.
    expect(Math.abs(wide.trailingTop - wide.contentTop)).toBeLessThan(30);
    expect(wide.contentWidth).toBeGreaterThan(300);
  });

  test("multi-column cells wrap by their own width, not the list width", async ({
    page,
  }) => {
    await page.goto("/");
    const m = await page.evaluate(async () => {
      document.body.innerHTML = "";
      const host = document.createElement("strata-list");
      host.setAttribute("columns", "2");
      host.style.width = "640px";
      host.innerHTML = `
        <strata-list-item title="Artículo publicado"><span slot="description">Ana Beltrán</span><iconify-icon slot="leading" icon="carbon:document"></iconify-icon><strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge></strata-list-item>
        <strata-list-item title="Documento pendiente"><span slot="description">Carlos Méndez</span><iconify-icon slot="leading" icon="carbon:document"></iconify-icon><strata-badge slot="trailing" label="Pendiente"></strata-badge></strata-list-item>`;
      document.body.appendChild(host);
      await customElements.whenDefined("strata-list");
      await new Promise((r) => setTimeout(r, 300));
      const item = host.querySelector("strata-list-item")!;
      const content = item.shadowRoot!.querySelector(".content")!;
      const trailing = item.shadowRoot!.querySelector(".region.trailing")!;
      return {
        itemWidth: item.getBoundingClientRect().width,
        contentWidth: content.getBoundingClientRect().width,
        wrapped:
          trailing.getBoundingClientRect().top >
          content.getBoundingClientRect().top + 8,
      };
    });
    // Each ~310px cell is below the 24rem wrap threshold even though the
    // 640px list is not.
    expect(m.itemWidth).toBeLessThan(384);
    expect(m.wrapped).toBe(true);
    expect(m.contentWidth).toBeGreaterThan(120);
  });
});
