import { test, expect } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("strata-breadcrumb slotted lists", () => {
  test("links inside a server-rendered <ol> use the accent link color", async ({
    page,
  }) => {
    await page.goto("/");
    const colors = await page.evaluate(async () => {
      const host = document.createElement("strata-breadcrumb");
      host.innerHTML = `
        <ol>
          <li><a href="/">Inicio</a><span aria-hidden="true">/</span></li>
          <li><a href="/wiki">Wiki</a><span aria-hidden="true">/</span></li>
          <li><span aria-current="page">Artículo</span></li>
        </ol>`;
      document.body.appendChild(host);
      await customElements.whenDefined("strata-breadcrumb");
      await (host as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;

      const link = host.querySelector("ol a") as HTMLAnchorElement;
      const current = host.querySelector(
        "[aria-current='page']",
      ) as HTMLElement;
      return {
        linkColor: getComputedStyle(link).color,
        currentColor: getComputedStyle(current).color,
        listStyle: getComputedStyle(host.querySelector("ol")!).listStyleType,
      };
    });

    // Resolve the token through a probe element (browsers serialize to rgb()).
    const expected = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--strata-color-accent-link)";
      document.body.appendChild(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });

    expect(colors.linkColor).toBe(expected);
    expect(colors.listStyle).toBe("none");
    // The current page is text, not a link.
    expect(colors.currentColor).not.toBe(colors.linkColor);
  });

  test("items property renders links, a single separator and no list markers", async ({
    page,
  }) => {
    await page.goto("/");
    const result = await page.evaluate(async () => {
      const host = document.createElement("strata-breadcrumb");
      host.setAttribute(
        "items",
        '[{"label":"Inicio","href":"/"},{"label":"Wiki"}]',
      );
      document.body.appendChild(host);
      await customElements.whenDefined("strata-breadcrumb");
      await (host as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;

      const ol = host.shadowRoot!.querySelector("ol")!;
      const items = [...ol.querySelectorAll("li")];
      const separators = [
        ...ol.querySelectorAll('li > span[aria-hidden="true"]'),
      ];
      const link = ol.querySelector("a") as HTMLAnchorElement;
      const current = ol.querySelector("[aria-current='page']")!;
      return {
        itemCount: items.length,
        separatorCount: separators.length,
        separatorText: separators.map((s) => s.textContent).join(""),
        linkHref: link?.getAttribute("href"),
        linkText: link?.textContent?.trim(),
        currentText: current.textContent?.trim(),
        currentTag: current.tagName.toLowerCase(),
        listStyle: getComputedStyle(ol).listStyleType,
        display: getComputedStyle(ol).display,
      };
    });

    // "Inicio / Wiki": one link, one current page, exactly one "/" separator.
    expect(result.itemCount).toBe(2);
    expect(result.separatorCount).toBe(1);
    expect(result.separatorText).toBe("/");
    expect(result.linkHref).toBe("/");
    expect(result.linkText).toBe("Inicio");
    expect(result.currentText).toBe("Wiki");
    expect(result.currentTag).toBe("span");
    // The shadow fallback <ol> gets the same flat layout as the SSR path.
    expect(result.listStyle).toBe("none");
    expect(result.display).toBe("flex");
  });
});
