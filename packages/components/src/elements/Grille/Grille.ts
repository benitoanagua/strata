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

  private restoreManaged() {
    for (const item of this.managed) {
      const original = this.originalStyles.get(item) ?? "";
      if (original) item.setAttribute("style", original);
      else item.removeAttribute("style");
    }
    this.managed.clear();
  }

  private updateGrid = () => {
    if (!this.containerElement || !this.itemsElement || !this.slotElement) return;
    const items = this.slotElement.assignedElements().filter(
      (item): item is HTMLElement => item instanceof HTMLElement,
    );
    const current = new Set(items);
    for (const item of this.managed) {
      if (!current.has(item)) {
        const original = this.originalStyles.get(item) ?? "";
        if (original) item.setAttribute("style", original);
        else item.removeAttribute("style");
        this.managed.delete(item);
      }
    }

    const width = this.containerElement.getBoundingClientRect().width;
    const columnsSetting = width > 0 && width < 768 ? this.mobile : this.desktop;
    const columns = Math.max(1, Math.floor(Number(columnsSetting) || 1));
    const gap = this.gap === "small" ? 8 : this.gap === "medium" ? 16 : 24;
    const border = this.color === "muted"
      ? "var(--strata-color-border-strong)"
      : this.color === "hard"
        ? "var(--strata-color-text-primary)"
        : "var(--strata-color-border-subtle)";

    this.containerElement.style.setProperty("--strata-grille-columns", String(columns));
    this.containerElement.style.setProperty("--strata-grille-gap", `${gap}px`);
    this.containerElement.style.setProperty("--strata-grille-divider", border);
    this.itemsElement.style.setProperty("--strata-grille-columns", String(columns));

    items.forEach((item) => {
      if (!this.managed.has(item)) {
        this.originalStyles.set(item, item.getAttribute("style") ?? "");
        this.managed.add(item);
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

    // Dividers are independent tracks overlaid on the grid. Their geometry
    // comes from grid track boundaries, never from an individual cell height.
    this.dividersElement.replaceChildren();
    const rowCount = Math.ceil(items.length / columns);
    for (let column = 1; column < columns; column += 1) {
      const line = document.createElement("span");
      line.className = "strata-grille__divider strata-grille__divider--vertical";
      line.style.left = `calc((100% - ${gap * (columns - 1)}px) * ${column / columns} + ${gap * (column - 0.5)}px)`;
      this.dividersElement.append(line);
    }
    for (let row = 1; row < rowCount; row += 1) {
      const line = document.createElement("span");
      line.className = "strata-grille__divider strata-grille__divider--horizontal";
      line.style.top = `calc((100% - ${gap * (rowCount - 1)}px) * ${row / rowCount} + ${gap * (row - 0.5)}px)`;
      this.dividersElement.append(line);
    }
  };

  render() {
    return html`<div class="strata-grille__container">
      <div class="strata-grille__items"><slot @slotchange=${this.updateGrid}></slot></div>
      <div class="strata-grille__dividers" aria-hidden="true"></div>
    </div>`;
  }
}
