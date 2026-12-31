import { LitElement, html, unsafeCSS } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Grille.css?inline";
import type { GrilleProps, Gap } from "../../types/grille.js";

@customElement("strata-grille")
export class StrataGrille extends LitElement implements GrilleProps {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: Number }) desktop: GrilleProps["desktop"] = 3;
  @property({ type: Number }) mobile: GrilleProps["mobile"] = 1;
  @property({ type: String }) gap: Gap = "large";
  @property({ type: String }) color: NonNullable<GrilleProps["color"]> = "soft";

  @query(".strata-grille__container") private containerElement!: HTMLElement;
  @query(".strata-grille__items") private itemsElement!: HTMLElement;
  @query(".strata-grille__dividers") private dividersElement!: HTMLElement;
  @query("slot") private slotElement!: HTMLSlotElement;
  private resizeObserver?: ResizeObserver;
  private readonly originalStyles = new WeakMap<HTMLElement, string>();
  private readonly managed = new Set<HTMLElement>();

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("resize", this.updateGrid);
  }

  firstUpdated() {
    if (typeof ResizeObserver === "function") {
      this.resizeObserver = new ResizeObserver(this.updateGrid);
      this.resizeObserver.observe(this.containerElement);
    }
    this.updateGrid();
  }

  updated() {
    this.updateGrid();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.updateGrid);
    this.restoreManaged();
  }

  private restoreItem(item: HTMLElement) {
    const original = this.originalStyles.get(item) ?? "";
    // cssText (CSSOM) is used instead of setAttribute("style", …): the
    // attribute write is blocked by strict CSP without style-src-attr
    // 'unsafe-inline', while CSSOM declarations are not.
    if (original) item.style.cssText = original;
    else item.removeAttribute("style");
  }

  private restoreManaged() {
    for (const item of this.managed) this.restoreItem(item);
    this.managed.clear();
  }

  private createDivider(
    kind: "vertical" | "horizontal",
    left: number,
    top: number,
    width: number,
    height: number,
  ) {
    const line = document.createElement("span");
    line.className = `strata-grille__divider strata-grille__divider--${kind}`;
    // Snap every separator to whole pixels. Fractional (subpixel) positions
    // make a 1px line anti-alias across two pixel columns, so some rules render
    // visibly thicker or fuzzier than others — especially at column/row
    // intersections where a vertical and a horizontal rule meet. One rounded
    // integer position per line keeps every separator crisp at exactly 1px and
    // prevents thickness from accumulating at intersections.
    line.style.left = `${Math.round(left)}px`;
    line.style.top = `${Math.round(top)}px`;
    line.style.width = `${Math.round(width)}px`;
    line.style.height = `${Math.round(height)}px`;
    this.dividersElement.append(line);
  }

  private updateGrid = () => {
    if (
      !this.containerElement ||
      !this.itemsElement ||
      !this.slotElement ||
      !this.dividersElement
    )
      return;
    const items = this.slotElement
      .assignedElements()
      .filter((item): item is HTMLElement => item instanceof HTMLElement);
    const current = new Set(items);
    for (const item of this.managed) {
      if (!current.has(item)) {
        this.resizeObserver?.unobserve(item);
        this.restoreItem(item);
        this.managed.delete(item);
      }
    }

    const width = this.containerElement.getBoundingClientRect().width;
    const columnsSetting =
      width > 0 && width < 768 ? this.mobile : this.desktop;
    const columns = Math.max(1, Math.floor(Number(columnsSetting) || 1));
    const gap = this.gap === "small" ? 8 : this.gap === "medium" ? 16 : 24;
    const border =
      this.color === "muted"
        ? "var(--strata-color-border-strong)"
        : this.color === "hard"
          ? "var(--strata-color-text-primary)"
          : "var(--strata-color-border-subtle)";

    this.containerElement.style.setProperty(
      "--strata-grille-columns",
      String(columns),
    );
    this.containerElement.style.setProperty("--strata-grille-gap", `${gap}px`);
    this.containerElement.style.setProperty("--strata-grille-divider", border);
    this.itemsElement.style.setProperty(
      "--strata-grille-columns",
      String(columns),
    );

    items.forEach((item) => {
      if (!this.managed.has(item)) {
        this.originalStyles.set(item, item.getAttribute("style") ?? "");
        this.managed.add(item);
        this.resizeObserver?.observe(item);
      }
      item.style.boxSizing = "border-box";
      item.style.width = "100%";
      item.style.minWidth = "0";
      item.style.maxWidth = "100%";
      item.style.borderRight = "0";
      item.style.borderBottom = "0";
      item.style.paddingTop = "0";
      item.style.paddingRight = "0";
      item.style.paddingBottom = "0";
      item.style.paddingLeft = "0";
      item.style.backgroundImage = "none";
      item.style.backgroundSize = "";
      item.style.backgroundPosition = "";
      item.style.backgroundOrigin = "";
      item.style.backgroundClip = "";
      item.style.backgroundRepeat = "";
    });

    // Each rule belongs to a single cell boundary and spans only the overlap
    // of its two adjacent cells. A separator never crosses a gutter: vertical
    // rules stay within the shared row extent and horizontal rules within the
    // shared column extent, so gutters stay clean and intersections never
    // accumulate thickness.
    this.dividersElement.replaceChildren();
    const containerRect = this.containerElement.getBoundingClientRect();
    const rects = items.map((item) => {
      const rect = item.getBoundingClientRect();
      return {
        left: rect.left - containerRect.left,
        right: rect.right - containerRect.left,
        top: rect.top - containerRect.top,
        bottom: rect.bottom - containerRect.top,
      };
    });
    const rowCount = Math.ceil(items.length / columns);

    for (let row = 0; row < rowCount; row += 1) {
      const firstIndex = row * columns;
      const countInRow = Math.min(columns, items.length - firstIndex);
      for (let column = 0; column < countInRow - 1; column += 1) {
        const before = rects[firstIndex + column];
        const after = rects[firstIndex + column + 1];
        const x = (before.right + after.left) / 2;
        const top = Math.max(before.top, after.top);
        const bottom = Math.min(before.bottom, after.bottom);
        this.createDivider("vertical", x, top, 1, bottom - top);
      }
    }

    for (let row = 0; row < rowCount - 1; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const beforeIndex = row * columns + column;
        const afterIndex = beforeIndex + columns;
        if (afterIndex >= items.length) continue;
        const before = rects[beforeIndex];
        const after = rects[afterIndex];
        const y = (before.bottom + after.top) / 2;
        const left = Math.max(before.left, after.left);
        const right = Math.min(before.right, after.right);
        this.createDivider("horizontal", left, y, right - left, 1);
      }
    }
  };

  render() {
    return html`<div class="strata-grille__container">
      <div class="strata-grille__items">
        <slot @slotchange=${this.updateGrid}></slot>
      </div>
      <div class="strata-grille__dividers" aria-hidden="true"></div>
    </div>`;
  }
}
