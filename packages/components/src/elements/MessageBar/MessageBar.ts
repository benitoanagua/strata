import { html, unsafeCSS } from "lit";
import { customElement, property } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./MessageBar.css?inline";
import { StrataElement } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";
import {
  feedbackToneIcons,
  feedbackToneStyles,
} from "../../utils/feedback-styles.js";

type MessageBarPosition = "top" | "bottom";
type MessageBarTone = "neutral" | "info" | "success" | "warning" | "error";

@customElement("strata-message-bar")
export class StrataMessageBar extends StrataElement {
  static styles = [
    unsafeCSS(baseCSS),
    feedbackToneStyles,
    unsafeCSS(componentCSS),
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) title = "";
  @property({ type: String }) message = "";
  @property({ type: String, reflect: true }) position: MessageBarPosition =
    "top";
  @property({ type: String, reflect: true }) tone: MessageBarTone = "info";
  @property({ type: Boolean, reflect: true }) dismissible = true;
  @property({ type: String, attribute: "action-label" }) actionLabel = "";
  @property({ type: String, attribute: "action-href" }) actionHref = "";

  private close = () => {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(
      new CustomEvent("message-bar-close", {
        bubbles: true,
        composed: true,
      }),
    );
  };

  render() {
    const actionHref = safeHref(this.actionHref);
    // Reserve assertive announcements for errors; warnings remain polite status updates.
    const role = this.tone === "error" ? "alert" : "status";
    return html`
      <section
        class="strata-message-bar strata-feedback-tone--${this.tone}"
        role=${role}
        aria-live=${role === "alert" ? "assertive" : "polite"}
        aria-atomic="true"
        aria-hidden=${!this.open ? "true" : "false"}
        ?inert=${!this.open}
      >
        <span class="strata-message-bar__accent" aria-hidden="true"></span>
        <iconify-icon
          class="strata-message-bar__icon"
          icon=${feedbackToneIcons[this.tone] ?? feedbackToneIcons.info}
          aria-hidden="true"
        ></iconify-icon>
        <div class="strata-message-bar__content">
          ${this.title ? html`<strong class="strata-message-bar__title">${this.title}</strong>` : ""}
          ${this.message ? html`<p class="strata-message-bar__message">${this.message}</p>` : ""}
          <slot></slot>
          ${
            actionHref && this.actionLabel
              ? html`<a class="strata-message-bar__action" href=${actionHref}
                  >${this.actionLabel}</a
                >`
              : ""
          }
        </div>
        ${
          this.dismissible
            ? html`<strata-close-button
                label=${this.t("overlay.dismissMessage")}
                @strata-close=${this.close}
              ></strata-close-button>`
            : ""
        }
      </section>
    `;
  }
}
