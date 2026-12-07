import { test } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

test("debug select popup", async ({ page }) => {
  await stubRemoteFonts(page);
  await page.goto("/");
  await page.evaluate(({ t, opts }) => {
    const el = document.createElement(t);
    if (opts) el.options = opts;
    document.body.appendChild(el);
  }, { t: "strata-select", opts: ["a","b","c"] });
  await page.waitForFunction((t) => Boolean(document.querySelector(t)?.shadowRoot), "strata-select");
  await page.evaluate(({ t, sel }) => {
    const el = document.querySelector(t)!;
    const btn = el.shadowRoot!.querySelector<HTMLElement>(sel)!;
    btn.click();
  }, { t: "strata-select", sel: ".strata-select__trigger" });
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => {
    const panel = document.querySelector(".strata-listbox");
    return {
      open: (document.querySelector("strata-select") as any).open,
      cssText: panel ? panel.style.cssText : "NO PANEL",
      rect: panel ? panel.getBoundingClientRect() : null,
      children: panel ? panel.children.length : -1,
    };
  });
  console.log("DEBUG", JSON.stringify(info));
});
