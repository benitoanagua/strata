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
  @query("slot") private slotElement!: HTMLSlotElement;
  private resizeObserver?: ResizeObserver;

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
  }

  private updateGrid = () => {
    if (!this.containerElement || !this.slotElement) return;
    const items = this.slotElement.assignedElements().filter(
      (item): item is HTMLElement => item instanceof HTMLElement,
    );
    const columns = Math.max(1, Math.floor(
      Number(window.innerWidth < 768 ? this.mobile : this.desktop) || 1,
    ));
    const gap = this.gap === "small" ? 8 : this.gap === "medium" ? 16 : 24;
    const border = this.color === "muted"
      ? "var(--strata-color-border-strong)"
      : this.color === "hard"
        ? "var(--strata-color-text-primary)"
        : "var(--strata-color-border-subtle)";

    this.containerElement.style.setProperty("--strata-grille-columns", String(columns));
    this.containerElement.style.setProperty("--strata-grille-gap", `${gap}px`);
    items.forEach((item, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const lastRow = Math.floor((items.length - 1) / columns);
      item.style.boxSizing = "border-box";
      item.style.minWidth = "0";
      item.style.padding = "0";
      item.style.margin = "0";
      item.style.border = "0";
      item.style.borderRight = col < columns - 1 && index < items.length - 1
        ? `1px solid ${border}` : "0";
      item.style.borderBottom = row < lastRow ? `1px solid ${border}` : "0";
      item.style.paddingRight = col < columns - 1 ? `${gap / 2}px` : "0";
      item.style.paddingLeft = col > 0 ? `${gap / 2}px` : "0";
      item.style.paddingBottom = row < lastRow ? `${gap}px` : "0";
    });
  };

  render() {
    return html`<div class="strata-grille__container">
      <slot @slotchange=${this.updateGrid}></slot>
    </div>`;
  }
}
