import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { PropertyValues } from "lit";

@customElement("strata-surface")
export class StrataSurface extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .strata-surface {
      box-sizing: border-box;
      padding: var(--strata-space-6);
      border-radius: var(--strata-radius-medium);
      border: var(--strata-border-medium) solid transparent;
      color: inherit;
      background-color: var(--strata-color-surface-raised);
    }
    :host([outlined]) .strata-surface {
      border-color: var(--strata-color-border-subtle);
    }
    :host([variant="muted"]) .strata-surface {
      background-color: var(--strata-color-surface-subtle);
    }
    /* Ink is the always-dark surface: the monochrome black primitive keeps
       the background dark in both themes, while the managed data-theme on
       the host resolves dark-theme tokens for the section and every
       slotted descendant (badges, alerts, inputs re-theme automatically).
       The host carries the text color because slots inherit from it, not
       from the shadow section. */
    :host([variant="ink"]) {
      color: var(--strata-color-text-primary);
    }
    :host([variant="ink"]) .strata-surface {
      background-color: var(--strata-color-overlay);
    }
  `;

  @property({ type: Boolean, reflect: true }) outlined = false;
  @property({ reflect: true })
  variant: "default" | "muted" | "ink" = "default";

  // True while data-theme="dark" on the host was set by the component, so
  // an explicit consumer attribute is never removed on the way out.
  #managedTheme = false;

  override willUpdate(changed: PropertyValues<this>) {
    if (!changed.has("variant")) return;
    if (this.variant === "ink") {
      if (!this.hasAttribute("data-theme")) {
        this.setAttribute("data-theme", "dark");
        this.#managedTheme = true;
      }
    } else if (this.#managedTheme) {
      if (this.getAttribute("data-theme") === "dark")
        this.removeAttribute("data-theme");
      this.#managedTheme = false;
    }
  }

  render() {
    return html`<section class="strata-surface"><slot></slot></section>`;
  }
}
