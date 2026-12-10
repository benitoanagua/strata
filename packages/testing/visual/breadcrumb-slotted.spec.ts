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
});
