import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

async function mountEditorFrame(page: Page, slotHtml: string) {
  return page.evaluate(async (html) => {
    const host = document.createElement("strata-editor-frame");
    host.setAttribute("title", "Editar artículo");
    host.setAttribute("dirty", "");
    host.innerHTML = html;
    document.body.appendChild(host);
    await customElements.whenDefined("strata-editor-frame");
    await (host as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    return true;
  }, slotHtml);
}

async function resolveToken(page: Page, token: string, prop = "color") {
  return page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("span");
      (probe.style as unknown as Record<string, string>)[p] = `var(${t})`;
      document.body.appendChild(probe);
      const value = getComputedStyle(probe)[p as keyof CSSStyleDeclaration];
      probe.remove();
      return value;
    },
    [token, prop] as const,
  );
}

test.describe("strata-editor-frame actions", () => {
  test.beforeEach(async ({ page }) => {
    await stubRemoteFonts(page);
    await page.goto("/");
  });

  test("strata-button keeps its variant inside the actions slot", async ({
    page,
  }) => {
    await mountEditorFrame(
      page,
      '<strata-button slot="actions" variant="filled" color="primary" label="Guardar" type="submit"></strata-button><p>Editor del host aquí.</p>',
    );
    const result = await page.evaluate(async () => {
      const host = document.querySelector("strata-editor-frame")!;
      const button = host.querySelector("strata-button")!;
      await (button as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;
      const inner = button.shadowRoot
        ? null
        : (button.querySelector("button") as HTMLButtonElement);
      return {
        assigned: host
          .shadowRoot!.querySelector('slot[name="actions"]')!
          .assignedElements()
          .includes(button),
        innerTag: inner?.tagName,
        classes: inner?.className,
        type: inner?.type,
      };
    });
    expect(result.assigned).toBe(true);
    expect(result.innerTag).toBe("BUTTON");
    expect(result.classes).toContain("strata-button--variant-filled");
    expect(result.classes).toContain("strata-button--color-primary");
    expect(result.type).toBe("submit");
  });

  test("native button in the actions slot receives the STRATA filled style", async ({
    page,
  }) => {
    await mountEditorFrame(
      page,
      '<button slot="actions" type="button">Guardar</button><button slot="actions" type="button" disabled>Descartar</button>',
    );
    const expectedBg = await resolveToken(
      page,
      "--strata-color-action-primary",
    );
    const expectedRadius = await resolveToken(
      page,
      "--strata-radius-medium",
      "borderTopLeftRadius",
    );
    const styles = await page.evaluate(() => {
      const buttons = Array.from(
        document
          .querySelector("strata-editor-frame")!
          .querySelectorAll<HTMLButtonElement>('button[slot="actions"]'),
      );
      return buttons.map((b) => {
        const cs = getComputedStyle(b);
        return {
          background: cs.backgroundColor,
          color: cs.color,
          radius: cs.borderTopLeftRadius,
          minHeight: cs.minHeight,
          cursor: cs.cursor,
          outline: cs.outlineStyle,
        };
      });
    });

    expect(styles).toHaveLength(2);
    expect(styles[0].background).toBe(expectedBg);
    expect(styles[0].radius).toBe(expectedRadius);
    expect(styles[0].minHeight).toBe("40px");
    expect(styles[0].cursor).toBe("pointer");
    // Disabled native button keeps an accessible, non-interactive state.
    const disabled = await page.evaluate(() => {
      const b = document.querySelector<HTMLButtonElement>(
        'strata-editor-frame button[slot="actions"][disabled]',
      )!;
      const cs = getComputedStyle(b);
      return { opacity: cs.opacity, cursor: cs.cursor };
    });
    expect(disabled.opacity).toBe("0.45");
    expect(disabled.cursor).toBe("not-allowed");
    // Focus ring token is wired through :focus-visible (Lit may adopt the
    // stylesheet, so read both <style> nodes and adoptedStyleSheets).
    const focusRing = await resolveToken(page, "--strata-color-focus-ring");
    const cssText = await page.evaluate(() => {
      const root = document.querySelector("strata-editor-frame")!.shadowRoot!;
      const inline = Array.from(root.querySelectorAll("style"))
        .map((s) => s.textContent)
        .join("\n");
      const adopted = (
        root as ShadowRoot & { adoptedStyleSheets?: CSSStyleSheet[] }
      ).adoptedStyleSheets;
      const adoptedText = (adopted ?? [])
        .map((sheet) =>
          Array.from(sheet.cssRules)
            .map((rule) => rule.cssText)
            .join("\n"),
        )
        .join("\n");
      return inline + "\n" + adoptedText;
    });
    expect(cssText).toContain("focus-visible");
    expect(focusRing).toBeTruthy();
  });

  test("actions layout wraps on narrow widths", async ({ page }) => {
    await mountEditorFrame(
      page,
      '<button slot="actions" type="button">Guardar</button><button slot="actions" type="button">Vista previa</button><button slot="actions" type="button">Descartar</button>',
    );
    // Constrain the frame itself: the actions row must wrap instead of
    // overflowing the header at narrow widths.
    await page.evaluate(() => {
      const host = document.querySelector("strata-editor-frame")!;
      (host as HTMLElement).style.width = "260px";
      (host as HTMLElement).style.display = "block";
    });
    await page.waitForTimeout(50);
    const layout = await page.evaluate(() => {
      const host = document.querySelector("strata-editor-frame")!;
      const actions = host.shadowRoot!.querySelector(".actions")!;
      const cs = getComputedStyle(actions);
      const buttons = actions.querySelectorAll("slot")
        ? Array.from(
            (
              actions.querySelector('slot[name="actions"]') as HTMLSlotElement
            ).assignedElements(),
          )
        : [];
      const tops = new Set(
        buttons.map((b) => Math.round(b.getBoundingClientRect().top)),
      );
      return { wrap: cs.flexWrap, rows: tops.size, gap: cs.gap };
    });
    expect(layout.wrap).toBe("wrap");
    expect(layout.rows).toBeGreaterThan(1);
    expect(layout.gap).toBe("8px");
  });
});
