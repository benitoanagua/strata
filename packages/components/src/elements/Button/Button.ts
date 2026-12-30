import { LitElement, html, nothing, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import baseCSS from "../../component-base.css?inline";
import componentCSS from "./Button.css?inline";
import type {
  StrataIconName,
  ButtonVariant,
  ButtonSize,
  ButtonColor,
  ButtonType,
} from "../../types/button.js";
import { safeHref } from "../../utils/items.js";
import { attachFormInternals } from "../../utils/formAssociated.js";
import { adoptLightDomStylesInShadow } from "../../utils/light-dom-styles.js";
import { strataTranslate } from "../../i18n.js";
import "../Spinner/Spinner.js";

// The button renders into light DOM, so `static styles` never applies: at
// document level components.css provides the rules, but inside another
// component's shadow root nothing reaches the inner control. Adopting the
// same sheet onto the containing shadow root keeps the official styling —
// sizes, variants, states and focus ring — wherever the button is composed.
// Only componentCSS is adopted: component-base.css starts with an @import,
// which constructable stylesheets cannot resolve.
const shadowFallbackCSS = componentCSS;

@customElement("strata-button")
export class StrataButton extends LitElement {
  static formAssociated = true;
  static styles = [unsafeCSS(baseCSS), unsafeCSS(componentCSS)];

  private readonly internals = attachFormInternals(this);
  private formDisabled = false;

  @property({ type: String }) label = "";
  /**
   * Accessible name override (`aria-label`). Required when `label` is empty
   * (icon-only usage); when both are set it wins over the visible label.
   */
  @property({ type: String, attribute: "aria-label" }) ariaLabel = "";
  @property({ type: String }) variant: ButtonVariant = "outlined";
  @property({ type: String }) size: ButtonSize = "medium";
  @property({ type: String }) color: ButtonColor = "primary";
  @property({ type: Boolean }) disabled = false;
  @property({ type: Boolean }) loading = false;
  @property({ type: String }) href = "";
  @property({ type: String }) type: ButtonType = "button";
  @property({ type: String }) icon: StrataIconName | "" = "";
  @property({ type: Boolean, attribute: "trailing-icon" }) trailingIcon = false;
  @property({ type: Boolean, attribute: "full-width", reflect: true })
  fullWidth = false;
  @property({ type: String, reflect: true }) name = "";
  @property({ type: String }) value = "";
  @property({ type: String, attribute: "form" }) formAttr = "";
  @property({ type: String }) formaction = "";
  @property({ type: String }) formmethod = "";
  @property({ type: String }) formenctype = "";
  @property({ type: String }) formtarget = "";
  @property({ type: Boolean, reflect: true }) formnovalidate = false;
  /**
   * Declarative destructive confirmation: when any `confirm-*` attribute is
   * present, a submit click opens an accessible modal instead of submitting;
   * only the modal's confirm button continues with
   * `form.requestSubmit(submitter)` (name/value, formaction/formmethod and
   * formnovalidate preserved, no double submit).
   */
  @property({ attribute: "confirm-title" }) confirmTitle = "";
  @property({ attribute: "confirm-message" }) confirmMessage = "";
  @property({ attribute: "confirm-label" }) confirmLabel = "";

  @state() private confirmOpen = false;

  get form(): HTMLFormElement | null {
    if (this.formAttr) {
      const target = this.ownerDocument?.getElementById(this.formAttr);
      if (target instanceof HTMLFormElement) return target;
    }
    return this.internals?.form ?? this.closest("form");
  }

  formDisabledCallback(disabled: boolean) {
    this.formDisabled = disabled;
    this.requestUpdate();
  }

  override click() {
    const inner = this.querySelector("button, a") as HTMLElement | null;
    if (inner) {
      inner.click();
      return;
    }
    super.click();
  }

  protected createRenderRoot() {
    return this;
  }

  override connectedCallback() {
    super.connectedCallback();
    adoptLightDomStylesInShadow(this, shadowFallbackCSS, "strata-button");
  }

  private get isEffectivelyDisabled(): boolean {
    return this.disabled || this.loading || this.formDisabled;
  }

  private handleClick(e: Event) {
    if (this.isEffectivelyDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    this.createRippleEffect(e as MouseEvent);

    if (safeHref(this.href)) return;

    if (this.type === "submit") {
      e.preventDefault();
      if (this.confirmEnabled) {
        // First click opens the confirmation modal; the modal's confirm
        // button performs the real submit. Guard against re-entry.
        if (!this.confirmOpen) this.confirmOpen = true;
        return;
      }
      this.submitForm();
    } else if (this.type === "reset") {
      e.preventDefault();
      this.form?.reset();
    }
  }

  private get confirmEnabled(): boolean {
    return (
      this.confirmTitle !== "" ||
      this.confirmMessage !== "" ||
      this.hasAttribute("confirm-label")
    );
  }

  private submitForm() {
    const form = this.form;
    const submitter = this.querySelector("button");
    if (form && submitter) {
      form.requestSubmit(submitter);
    }
  }

  private handleConfirm = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    this.confirmOpen = false;
    this.submitForm();
  };

  private handleConfirmCancel = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    this.confirmOpen = false;
  };

  private renderConfirmModal() {
    if (!this.confirmEnabled) return nothing;
    return html`<strata-modal
      ?open=${this.confirmOpen}
      title=${this.confirmTitle || strataTranslate(this, "common.confirm")}
      @strata-modal-close=${() => (this.confirmOpen = false)}
    >
      ${this.confirmMessage ? html`<p>${this.confirmMessage}</p>` : nothing}
      <strata-button
        slot="actions"
        variant="filled"
        color="error"
        label=${this.confirmLabel || strataTranslate(this, "common.confirm")}
        @click=${this.handleConfirm}
      ></strata-button>
      <strata-button
        slot="actions"
        variant="text"
        label=${strataTranslate(this, "common.cancel")}
        @click=${this.handleConfirmCancel}
      ></strata-button>
    </strata-modal>`;
  }

  private createRippleEffect(event: MouseEvent) {
    if (this.isEffectivelyDisabled) return;
    // Keyboard-triggered clicks report detail 0 — no pointer position.
    if (event.detail === 0) return;

    const button = this.renderRoot.querySelector(
      ".strata-button",
    ) as HTMLElement;
    if (!button) return;

    const ripple = document.createElement("span");
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.classList.add("strata-button__ripple-effect");
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    const rippleContainer = this.renderRoot.querySelector(
      ".strata-button__ripple",
    );
    if (rippleContainer) {
      rippleContainer.appendChild(ripple);

      // Remover el efecto después de la animación
      setTimeout(() => {
        if (ripple.parentNode === rippleContainer) {
          rippleContainer.removeChild(ripple);
        }
      }, 600);
    }
  }

  private getButtonClasses() {
    const classes = [
      "strata-button",
      `strata-button--variant-${this.variant}`,
      `strata-button--size-${this.size}`,
      `strata-button--color-${this.color}`,
    ];

    if (this.disabled || this.formDisabled)
      classes.push("strata-button--disabled");
    if (this.loading) classes.push("strata-button--loading");
    if (this.fullWidth) classes.push("strata-button--full-width");
    if (this.href) classes.push("strata-button--as-link");

    return classes.join(" ");
  }

  private renderIcon() {
    if (!this.icon) return null;
    if (!this.icon.startsWith("carbon:")) return null;

    const iconClass = `strata-button__icon ${
      this.trailingIcon
        ? "strata-button__icon--trailing"
        : "strata-button__icon--leading"
    }`;

    return html`<iconify-icon
      class="${iconClass}"
      icon=${this.icon}
      aria-hidden="true"
    ></iconify-icon>`;
  }

  private renderContent() {
    if (this.loading) {
      return html`
        <span class="strata-button__loading" aria-hidden="true">
          <strata-spinner
            class="strata-button__spinner"
            size="small"
            decorative
          ></strata-spinner>
        </span>
        <span class="strata-button__label strata-button__label--hidden"
          >${this.label}</span
        >
      `;
    }

    return html`
      ${!this.trailingIcon ? this.renderIcon() : ""}
      <span class="strata-button__label">${this.label}</span>
      ${this.trailingIcon ? this.renderIcon() : ""}
    `;
  }

  render() {
    const classes = this.getButtonClasses();

    const href = safeHref(this.href);
    if (href && !this.isEffectivelyDisabled) {
      return html`
        <a
          class="${classes}"
          href="${href}"
          role="button"
          aria-label=${this.ariaLabel || nothing}
          aria-busy=${this.loading ? "true" : nothing}
          @click="${this.handleClick}"
        >
          <span class="strata-button__ripple"></span>
          ${this.renderContent()}
        </a>
        ${this.renderConfirmModal()}
      `;
    }

    return html`
      <button
        class="${classes}"
        ?disabled="${this.isEffectivelyDisabled}"
        type="${this.type}"
        name=${this.name || nothing}
        value=${this.value || nothing}
        form=${this.formAttr || nothing}
        formaction=${this.formaction || nothing}
        formmethod=${this.formmethod || nothing}
        formenctype=${this.formenctype || nothing}
        formtarget=${this.formtarget || nothing}
        ?formnovalidate=${this.formnovalidate}
        aria-label=${this.ariaLabel || nothing}
        aria-busy=${this.loading ? "true" : nothing}
        @click="${this.handleClick}"
      >
        <span class="strata-button__ripple"></span>
        ${this.renderContent()}
      </button>
      ${this.renderConfirmModal()}
    `;
  }
}
