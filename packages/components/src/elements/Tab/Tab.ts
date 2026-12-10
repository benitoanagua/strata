import { LitElement, html, unsafeCSS, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Tab.css?inline";
import type { TabProps } from "../../types/tabs.js";

@customElement("strata-tab")
export class StrataTab extends LitElement implements TabProps {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) active = false;
  @property({ type: String, attribute: "panel-id" }) panelId = "";
  @property({ type: String, attribute: "tab-id" }) tabId = "";
  @property({ type: Boolean, attribute: "group-disabled" }) groupDisabled =
    false;

  /** Delegates focus to the inner tab button (roving tabindex host target). */
  focus() {
    this.renderRoot.querySelector<HTMLElement>("button")?.focus();
  }

  render() {
    return html`
      <button
        class="strata-tab__button"
        id=${this.tabId || nothing}
        role="tab"
        aria-controls=${this.panelId || nothing}
        ?disabled="${this.disabled || this.groupDisabled}"
        aria-selected="${this.active}"
        tabindex="${this.active ? 0 : -1}"
      >
        <slot></slot>
      </button>
    `;
  }
}
