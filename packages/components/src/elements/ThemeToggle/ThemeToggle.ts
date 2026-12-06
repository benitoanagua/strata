import { LitElement, html, unsafeCSS } from "lit";
import { customElement, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./ThemeToggle.css?inline";
import { getStrataTheme, setStrataTheme } from "@strata-design-system/core";
import type { ThemeMode } from "../../types/events.js";
import { strataTranslate } from "../../i18n.js";

@customElement("strata-theme-toggle")
export class StrataThemeToggle extends LitElement {
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  @state() private currentTheme: ThemeMode = "light";

  connectedCallback() {
    super.connectedCallback();
    this.loadTheme();
  }

  private loadTheme() {
    // getStrataTheme checks (in order): data-theme attr, cookie, localStorage,
    // prefers-color-scheme. This covers both SSR (cookie already applied) and
    // pure-client scenarios.
    this.currentTheme = getStrataTheme();
    // Ensure the DOM attribute is set without re-writing storage on initial load.
    document.documentElement.setAttribute("data-theme", this.currentTheme);
    this.setAttribute("data-theme", this.currentTheme);
  }

  private applyTheme(theme: ThemeMode) {
    // setStrataTheme writes data-theme, the strata-theme cookie, localStorage,
    // and dispatches the theme-change event on window.
    setStrataTheme(theme);
    this.currentTheme = theme;
    this.setAttribute("data-theme", theme);
  }

  private toggleTheme() {
    const newTheme: ThemeMode =
      this.currentTheme === "light" ? "dark" : "light";
    this.applyTheme(newTheme);
  }

  private getThemeLabel() {
    return this.currentTheme === "light"
      ? strataTranslate(this, "theme.toDark")
      : strataTranslate(this, "theme.toLight");
  }

  render() {
    const themeLabel = this.getThemeLabel();

    return html`
      <button
        class="strata-theme-toggle"
        @click="${this.toggleTheme}"
        aria-label="${themeLabel}"
        aria-pressed="${this.currentTheme === "dark"}"
        title="${themeLabel}"
        data-theme="${this.currentTheme}"
      >
        ${
          this.currentTheme === "light"
            ? html`
                <iconify-icon
                  class="strata-theme-toggle-icon"
                  icon="carbon:sun"
                  aria-hidden="true"
                ></iconify-icon>
              `
            : html`
                <iconify-icon
                  class="strata-theme-toggle-icon"
                  icon="carbon:moon"
                  aria-hidden="true"
                ></iconify-icon>
              `
        }
      </button>
    `;
  }
}
