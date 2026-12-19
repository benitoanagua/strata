import { LitElement, html, unsafeCSS } from "lit";
import {
  customElement,
  property,
  state,
  queryAssignedElements,
} from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Tab.css?inline";
import type { TabsProps, TabChangeEvent } from "../../types/tabs.js";
import type { StrataTab } from "./Tab.js";
import type { StrataTabPanel } from "./TabPanel.js";

let tabsInstanceSequence = 0;

@customElement("strata-tabs")
export class StrataTabs extends LitElement implements TabsProps {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @property({ type: Number, attribute: "active-tab" }) activeTab = 0;
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private selected = 0;
  private readonly instanceId = ++tabsInstanceSequence;

  @queryAssignedElements({ slot: "tabs", selector: "strata-tab" })
  private tabElements!: StrataTab[];

  @queryAssignedElements({ slot: "panels", selector: "strata-tab-panel" })
  private panelElements!: StrataTabPanel[];

  connectedCallback() {
    super.connectedCallback();
    this.selected = Math.max(0, this.activeTab);
  }

  protected firstUpdated() {
    this.updateTabs();
  }

  protected updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has("activeTab")) {
      this.selected = Math.max(0, this.activeTab);
      this.updateTabs();
    }
  }

  private onSelect(index: number) {
    if (this.disabled || index === this.selected) return;

    const previousTab = this.selected;
    this.selected = index;
    this.updateTabs();

    this.dispatchEvent(
      new CustomEvent("tab-change", {
        detail: { activeTab: this.selected, previousTab },
        bubbles: true,
        composed: true,
      }) as TabChangeEvent,
    );
  }

  private updateTabs() {
    // Update tabs - ahora usamos la propiedad 'active'
    this.tabElements.forEach((tab, index) => {
      const isActive = index === this.selected;

      // Actualizar la propiedad 'active' del tab
      tab.active = isActive;
      tab.tabId = `strata-tabs-${this.instanceId}-tab-${index}`;
      tab.panelId = this.panelElements[index]
        ? `strata-tabs-${this.instanceId}-panel-${index}`
        : "";
      tab.groupDisabled = this.disabled;
    });

    // Update panels
    this.panelElements.forEach((panel, index) => {
      panel.active = index === this.selected;
      panel.panelId = `strata-tabs-${this.instanceId}-panel-${index}`;
      panel.tabId = this.tabElements[index]
        ? `strata-tabs-${this.instanceId}-tab-${index}`
        : "";
    });
  }

  private handleTabClick(e: Event) {
    const target = e.target as Element;
    const tab = target.closest("strata-tab");

    if (tab && !this.disabled && !tab.disabled) {
      const index = this.tabElements.indexOf(tab);
      if (index > -1) {
        this.onSelect(index);
      }
    }
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.disabled) return;

    const key = e.key;
    if (!this.tabElements?.length) return;
    const enabledIndexes = this.tabElements
      .map((tab, index) => (tab.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (!enabledIndexes.length) return;
    let newIndex = this.selected;

    switch (key) {
      case "ArrowLeft": {
        e.preventDefault();
        const current = enabledIndexes.indexOf(this.selected);
        newIndex =
          enabledIndexes[
            current < 0
              ? enabledIndexes.length - 1
              : (current - 1 + enabledIndexes.length) % enabledIndexes.length
          ];
        break;
      }
      case "ArrowRight": {
        e.preventDefault();
        const current = enabledIndexes.indexOf(this.selected);
        newIndex =
          enabledIndexes[
            current < 0 ? 0 : (current + 1) % enabledIndexes.length
          ];
        break;
      }
      case "Home":
        e.preventDefault();
        newIndex = enabledIndexes[0];
        break;
      case "End":
        e.preventDefault();
        newIndex = enabledIndexes[enabledIndexes.length - 1];
        break;
      default:
        return;
    }

    if (newIndex !== this.selected) {
      this.onSelect(newIndex);
      (this.tabElements[newIndex] as HTMLElement)?.focus();
    }
  }

  render() {
    return html`
      <div class="strata-tabs">
        <div
          class="strata-tabs__header"
          role="tablist"
          @click="${this.handleTabClick}"
          @keydown="${this.handleKeyDown}"
        >
          <slot name="tabs" @slotchange=${() => this.updateTabs()}></slot>
        </div>

        <div class="strata-tabs__content">
          <slot name="panels" @slotchange=${this.updateTabs}></slot>
        </div>
      </div>
    `;
  }
}
