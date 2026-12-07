import { Locator, Page } from "@playwright/test";

/**
 * Selecciona una opción de un `strata-select` personalizado (no nativo).
 *
 * Todo se ejecuta dentro de un solo `page.evaluate` para respetar el
 * renderizado asíncrono de Lit: se abre el listbox portaled (document.body)
 * y se hace clic en la opción cuyo texto visible coincide con `value`.
 */
export async function selectCustomOption(
  page: Page,
  select: Locator,
  value: string,
) {
  await select.evaluate((el, value) => {
    const host = el as HTMLElement & { shadowRoot: ShadowRoot | null };
    const waitRoot = (): Promise<void> =>
      new Promise((r) =>
        host.shadowRoot ? r() : setTimeout(() => waitRoot().then(r), 5),
      );
    return waitRoot()
      .then(() => {
        const trigger = host.shadowRoot!.querySelector(
          ".strata-select__trigger",
        )!;
        trigger.click();
        return new Promise((r) => setTimeout(r, 150));
      })
      .then(() => {
        const opts = Array.from(
          document.querySelectorAll(".strata-listbox__option"),
        ) as HTMLElement[];
        const target = opts.find((o) => o.textContent!.trim() === value);
        if (!target)
          throw new Error(`Opción "${value}" no encontrada en el listbox`);
        target.click();
      });
  }, value);
  // Deja que el evento strata-change se propague y se refleje en el DOM.
  await new Promise((resolve) => setTimeout(resolve, 50));
}
