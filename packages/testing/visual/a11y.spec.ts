import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { stubRemoteFonts } from "./font-stub";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test("STRATA catalog has no critical accessibility violations", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Button." })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Component navigation" }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const critical = results.violations.filter(
    (violation) => violation.impact === "critical",
  );
  expect(
    critical,
    critical
      .map((violation) => `${violation.id}: ${violation.help}`)
      .join("\n"),
  ).toHaveLength(0);
});

/**
 * Monta el componente directamente en el cuerpo del catálogo (los elementos
 * personalizados ya están registrados allí), abre su capa flotante y
 * comprueba que no hay violaciones críticas de axe con el popup abierto.
 */
async function assertOpenPopupAccessible(
  page: Page,
  tag: string,
  openSelector: string,
  openPopupSelector: string,
  popupInShadowRoot = false,
) {
  await page.evaluate(
    ({ t }) => {
      const el = document.createElement(t);
      el.id = "a11y-popup-under-test";
      document.body.appendChild(el);
    },
    { t: tag },
  );
  // Espera a que Lit renderice el shadow DOM antes de interactuar.
  await page.waitForFunction((t) => {
    const el = document.querySelector(t);
    return Boolean(el?.shadowRoot);
  }, tag);
  // Abre el popup disparando el botón dentro del shadow DOM.
  await page.evaluate(
    ({ t, sel }) => {
      const el = document.querySelector(t)!;
      const btn = el.shadowRoot!.querySelector<HTMLElement>(sel)!;
      btn.click();
    },
    { t: tag, sel: openSelector },
  );
  // Lit necesita un turno para renderizar el panel portaled.
  await page.waitForTimeout(150);
  const popup = popupInShadowRoot
    ? page.locator("#a11y-popup-under-test").locator(openPopupSelector)
    : page.locator(openPopupSelector);
  const visible = await popup.isVisible();
  const openState = await page.evaluate((t) => {
    const el = document.querySelector(t);
    return el ? (el as any).open : null;
  }, tag);
  if (!visible) {
    throw new Error(
      `Popup ${openPopupSelector} no se abrió para <${tag}> (open=${openState}, visible=${visible})`,
    );
  }
  const results = await new AxeBuilder({ page }).analyze();
  const critical = results.violations.filter((v) => v.impact === "critical");
  expect(
    critical,
    critical.map((v) => `${v.id}: ${v.help}`).join("\n"),
  ).toHaveLength(0);
  await page.evaluate((t) => {
    document.querySelector(t)!.remove();
  }, tag);
}

test("date-field calendar abierto no tiene violaciones críticas de axe", async ({
  page,
}) => {
  await page.goto("/");
  await assertOpenPopupAccessible(
    page,
    "strata-date-field",
    ".strata-date-field__trigger",
    ".strata-date-field__popover",
  );
});

test("select listbox abierto no tiene violaciones críticas de axe", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    const el = document.createElement("strata-select");
    el.id = "a11y-select";
    el.options = ["a", "b", "c"];
    document.body.appendChild(el);
  });
  await page.waitForFunction(() =>
    Boolean(document.querySelector("#a11y-select")?.shadowRoot),
  );
  await page.evaluate(() => {
    const el = document.querySelector("#a11y-select")!;
    const btn = el.shadowRoot!.querySelector<HTMLElement>(
      ".strata-select__trigger",
    )!;
    btn.click();
  });
  await page.waitForTimeout(150);
  // The listbox renders in a body-level floating layer outside the
  // component shadow tree.
  await expect(
    page.locator(".strata-select__popup:not([hidden])"),
  ).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  const critical = results.violations.filter((v) => v.impact === "critical");
  expect(critical.map((v) => `${v.id}: ${v.help}`).join("\n")).toHaveLength(0);
  await page.evaluate(() => {
    document.querySelector("strata-select")!.remove();
  });
});

test("popover panel abierto no tiene violaciones críticas de axe", async ({
  page,
}) => {
  await page.goto("/");
  await assertOpenPopupAccessible(
    page,
    "strata-popover",
    ".strata-popover__trigger",
    ".strata-popover",
    true,
  );
});
