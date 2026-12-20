import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

@customElement("strata-tooltip")
export class StrataTooltip extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`\n    .strata-tooltip { position: relative; display: inline-flex; }\n    .strata-tooltip [role="tooltip"] { position: absolute; z-index: 10; bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%); padding: 6px 8px; background: var(--strata-color-overlay); color: var(--strata-color-overlay-foreground); border-radius: var(--strata-radius-micro); white-space: nowrap; opacity: 0; pointer-events: none; }\n    .strata-tooltip[data-open="true"] [role="tooltip"] { opacity: 1; }\n  `,
  ];
  @property({ type: String }) text = "";
  @state() private visible = false;

  private show = () => (this.visible = true);
  private hide = () => (this.visible = false);
  private handleKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.visible) {
      this.visible = false;
      // The tooltip consumed the key: do not also dismiss an overlay below.
      event.stopPropagation();
    }
  };

  render() {
    return html`<span
      class="strata-tooltip"
      data-open=${String(this.visible)}
      @mouseenter=${this.show}
      @mouseleave=${this.hide}
      @focusin=${this.show}
      @focusout=${this.hide}
      @keydown=${this.handleKeydown}
      ><slot></slot
      ><span role="tooltip" aria-hidden=${String(!this.visible)}
        >${this.text}</span
      ></span
    >`;
  }
}
