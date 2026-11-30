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
    if (!this.containerElement || !this.slotElement) return;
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
      if (!this.managed.has(item)) {
        this.originalStyles.set(item, item.getAttribute("style") ?? "");
        this.managed.add(item);
      }
      const col = index % columns;
      const row = Math.floor(index / columns);
      const lastRow = Math.floor((items.length - 1) / columns);
      item.style.boxSizing = "border-box";
      item.style.width = "100%";
      item.style.minWidth = "0";
      const hasRightDivider = col < columns - 1;
      const hasBottomDivider = row < lastRow;
      // Draw dividers as inset background rules rather than borders.
      // The half-gap inset keeps horizontal and vertical rules from touching
      // at cell corners, matching the editorial grid treatment.
      const divider = hasRightDivider || hasBottomDivider ? border : "transparent";
      // Inset each rule by half the gap at BOTH ends. Centering the
      // background avoids the asymmetric overhang produced by left/top anchoring.
      const verticalHeight = hasRightDivider ? `calc(100% - ${gap}px)` : "0";
      const horizontalWidth = hasBottomDivider ? `calc(100% - ${gap}px)` : "0";
      item.style.borderRight = "0";
      item.style.borderBottom = "0";
      item.style.backgroundImage = [
        hasRightDivider ? `linear-gradient(${divider}, ${divider})` : "none",
        hasBottomDivider ? `linear-gradient(${divider}, ${divider})` : "none",
      ].join(", ");
      item.style.backgroundSize = `1px ${verticalHeight}, ${horizontalWidth} 1px`;
      item.style.backgroundPosition = "right center, center bottom";
      item.style.backgroundOrigin = "border-box";
      item.style.backgroundClip = "border-box";
      item.style.backgroundRepeat = "no-repeat";
      item.style.paddingTop = "0";
      item.style.paddingRight = col < columns - 1 ? `${gap / 2}px` : "0";
      item.style.paddingBottom = row < lastRow ? `${gap}px` : "0";
      item.style.paddingLeft = col > 0 ? `${gap / 2}px` : "0";
    });
  };

  render() {
    return html`<div class="strata-grille__container">
      <slot @slotchange=${this.updateGrid}></slot>
    </div>`;
  }
}
