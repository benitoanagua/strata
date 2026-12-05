import { html, css, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
} from "../../utils/formAssociated.js";

@customElement("strata-radio")
export class StrataRadio extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: inline-block;
      }
      label {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        cursor: pointer;
      }
      input {
        accent-color: var(--strata-color-action-primary);
        width: 16px;
        height: 16px;
        margin: 0;
      }
      input:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      input:disabled {
        cursor: not-allowed;
      }
      :host([disabled]) label,
      :host(:disabled) label {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: String }) label = "";
  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: String, reflect: true }) name = "";
  @property({ type: String }) value = "";
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";

  @query("input") private inputEl?: HTMLInputElement;

  private readonly errorId = createUniqueId("strata-radio-error");
  private defaultChecked = false;
  private defaultCaptured = false;

  get form(): HTMLFormElement | null {
    return this.formCtrl.form;
  }

  get validity(): ValidityState {
    return this.formCtrl.validity;
  }

  get validationMessage(): string {
    return this.formCtrl.validationMessage;
  }

  get willValidate(): boolean {
    return this.formCtrl.willValidate;
  }

  checkValidity(): boolean {
    this.syncFormState();
    return this.formCtrl.checkValidity();
  }

  reportValidity(): boolean {
    this.syncFormState();
    return this.formCtrl.reportValidity();
  }

  setCustomValidity(message: string): void {
    this.formCtrl.setCustomValidity(message);
    this.syncFormState();
  }

  override connectedCallback() {
    if (!this.defaultCaptured) {
      this.defaultChecked = this.checked || this.hasAttribute("checked");
      this.defaultCaptured = true;
    }
    super.connectedCallback();
    this.formCtrl.connect();
    this.syncFormState();
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>) {
    if (changed.has("checked") && this.checked) {
      this.uncheckSiblings();
    }
    this.syncFormState();
  }

  protected override firstUpdated() {
    this.syncFormState();
  }

  formDisabledCallback(disabled: boolean) {
    this.formCtrl.formDisabled = disabled;
    this.syncFormState();
    this.requestUpdate();
  }

  formResetCallback() {
    this.checked = this.defaultChecked;
    this.formCtrl.reset();
    this.syncFormState();
  }

  formStateRestoreCallback(state: File | string | FormData | null) {
    if (typeof state === "string") {
      this.checked = state === (this.value || "on");
      this.syncFormState();
    } else if (state === null) {
      this.checked = false;
      this.syncFormState();
    }
  }

  private get parentGroup():
    | (HTMLElement & {
        name?: string;
        disabled?: boolean;
        formDisabled?: boolean;
      })
    | null {
    return this.closest("strata-radio-group");
  }

  private get effectiveName(): string {
    return this.name || this.parentGroup?.name || "";
  }

  private get isDisabled(): boolean {
    const group = this.parentGroup as
      (HTMLElement & { disabled?: boolean; isDisabled?: boolean }) | null;
    return Boolean(
      this.disabled ||
      this.formCtrl.formDisabled ||
      group?.disabled ||
      group?.isDisabled,
    );
  }

  private findPeers(): StrataRadio[] {
    const effectiveName = this.effectiveName;
    const scope: ParentNode =
      this.parentGroup ?? this.form ?? (this.getRootNode() as ParentNode);
    if (!scope || typeof scope.querySelectorAll !== "function") return [this];
    const all = Array.from(
      scope.querySelectorAll("strata-radio"),
    ) as StrataRadio[];
    if (!effectiveName) return this.parentGroup ? all : [this];
    return all.filter((r) => r.effectiveName === effectiveName);
  }

  private uncheckSiblings() {
    for (const peer of this.findPeers()) {
      if (peer !== this && peer.checked) {
        peer.checked = false;
      }
    }
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    const groupOwnsValue = Boolean(this.parentGroup?.name);
    if (groupOwnsValue) {
      this.formCtrl.setValue(null);
      this.formCtrl.syncValidity(
        true,
        { flags: {}, message: "" },
        this.inputEl,
      );
      return;
    }

    this.formCtrl.setValue(
      this.checked && !disabled ? this.value || "on" : null,
    );
    const peers = this.findPeers();
    const anyChecked = peers.some((p) => p.checked && !p.isDisabled);
    const anyRequired = peers.some((p) => p.required && !p.isDisabled);
    const missing = Boolean(anyRequired && !anyChecked);
    this.formCtrl.syncValidity(
      disabled,
      missing
        ? {
            flags: { valueMissing: true },
            message: "Please select one of these options.",
          }
        : { flags: {}, message: "" },
      this.inputEl,
    );
  }

  private handleChange() {
    if (this.isDisabled) return;
    this.checked = true;
    this.uncheckSiblings();
    this.syncFormState();
    for (const peer of this.findPeers()) {
      if (peer !== this) peer.syncFormState();
    }
    emitValueEvent(this, "strata-input", this.value);
    emitValueEvent(this, "strata-change", this.value);
  }

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-field-wrapper">
      <label
        ><input
          type="radio"
          .checked=${this.checked}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          name=${this.effectiveName || nothing}
          value=${this.value}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @change=${this.handleChange} /><span>${this.label}<slot></slot></span
      ></label>
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
