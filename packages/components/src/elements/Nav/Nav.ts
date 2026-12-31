import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

@customElement("strata-nav")
export class StrataNav extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        width: 100%;
      }
      .strata-nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--strata-space-4);
        width: 100%;
      }
      .strata-nav__items {
        display: flex;
        align-items: center;
        gap: var(--strata-space-1);
        min-width: 0;
      }
      .strata-nav__toggle {
        display: none;
        align-items: center;
        justify-content: center;
        width: var(--strata-control-height-medium);
        height: var(--strata-control-height-medium);
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
      }
      .strata-nav__toggle:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      @media (max-width: 640px) {
        .strata-nav {
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .strata-nav__toggle {
          display: inline-flex;
          margin-inline-start: auto;
        }
        .strata-nav__items {
          display: none;
          flex: 0 0 100%;
          flex-direction: column;
          align-items: stretch;
          gap: var(--strata-space-1);
          padding: var(--strata-space-2) 0;
          border-top: 1px solid var(--strata-color-border-subtle);
        }
        .strata-nav__items[data-expanded] {
          display: flex;
        }
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ type: String, attribute: "menu-label" }) menuLabel = "";
  @state() private expanded = false;
  private toggleMenu = () => {
    this.expanded = !this.expanded;
  };
  private handleItemKeydown = (event: KeyboardEvent) => {
    const key = event.key;
    if (
      ![
        "ArrowDown",
        "ArrowUp",
        "ArrowRight",
        "ArrowLeft",
        "Home",
        "End",
      ].includes(key)
    )
      return;
    const items = Array.from(
      this.querySelectorAll<HTMLElement>("strata-nav-item"),
    ).filter((item) => !(item as HTMLElement & { disabled: boolean }).disabled);
    if (!items.length) return;
    const activeIndex = items.findIndex(
      (item) =>
        document.activeElement === item ||
        item.shadowRoot?.activeElement != null,
    );
    let nextIndex = activeIndex < 0 ? 0 : activeIndex;
    if (key === "Home") nextIndex = 0;
    else if (key === "End") nextIndex = items.length - 1;
    else if (key === "ArrowDown" || key === "ArrowRight")
      nextIndex = (nextIndex + 1) % items.length;
    else if (key === "ArrowUp" || key === "ArrowLeft")
      nextIndex = (nextIndex - 1 + items.length) % items.length;
    event.preventDefault();
    items[nextIndex].focus();
  };
  private closeAfterNavigation = (event: Event) => {
    const item = event
      .composedPath()
      .find(
        (node) =>
          node instanceof HTMLElement && node.tagName === "STRATA-NAV-ITEM",
      ) as HTMLElement | undefined;
    if (item) this.expanded = false;
  };
  render() {
    return html`<div class="strata-nav">
      <button
        class="strata-nav__toggle"
        type="button"
        aria-label=${this.menuLabel || this.t("nav.open")}
        aria-expanded=${this.expanded}
        @click=${this.toggleMenu}
      >
        <iconify-icon
          icon=${this.expanded ? "carbon:close" : "carbon:menu"}
          aria-hidden="true"
        ></iconify-icon>
      </button>
      <nav
        aria-label=${this.label || this.t("nav.primary")}
        class="strata-nav__items"
        ?data-expanded=${this.expanded}
        @click=${this.closeAfterNavigation}
        @keydown=${this.handleItemKeydown}
      >
        <slot></slot>
      </nav>
    </div>`;
  }
}
