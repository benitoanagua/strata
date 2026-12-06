import { css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import {
  StrataFormController,
  createUniqueId,
  renderErrorAlert,
} from "../../utils/formAssociated.js";

@customElement("strata-file-upload")
export class StrataFileUpload extends StrataElement {
  static formAssociated = true;

  static styles = [
    strataComponentStyles,
    css`
      .strata-file-upload[data-dragging="true"] {
        border-style: solid;
        border-color: var(--strata-color-action-primary);
        background: var(--strata-color-surface-subtle);
      }
      .strata-file-upload[data-invalid="true"] {
        border-color: var(--strata-color-status-error);
      }
      .strata-file-upload[data-disabled="true"] {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-file-upload__files {
        margin: 8px 0 0;
        padding: 0;
        list-style: none;
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        color: var(--strata-color-text-secondary);
      }
      .strata-file-upload__files li {
        padding: 2px 0;
      }
    `,
  ];

  private readonly formCtrl = new StrataFormController(this);

  @property({ type: String }) accept = "";
  @property({ type: Boolean }) multiple = false;
  @property({ type: String }) label = "";
  @property({ type: String, reflect: true }) name = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) required = false;
  @property({ type: Boolean, reflect: true }) error = false;
  @property({ type: String, attribute: "error-message" }) errorMessage = "";
  @state() private fileNames: string[] = [];
  @state() private dragging = false;

  @query("input") private input?: HTMLInputElement;

  private readonly errorId = createUniqueId("strata-fu-error");
  private selectedFiles: File[] = [];

  get form(): HTMLFormElement | null {
    return this.formCtrl.form;
  }

  get files(): File[] {
    return this.selectedFiles;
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
    super.connectedCallback();
    this.formCtrl.connect();
    this.syncFormState();
  }

  protected override willUpdate() {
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
    this.selectedFiles = [];
    this.fileNames = [];
    if (this.input) {
      try {
        this.input.value = "";
      } catch {
        // Ignore read-only test mocks on input.files/value
      }
    }
    this.formCtrl.reset();
    this.syncFormState();
  }

  formStateRestoreCallback(state: File | string | FormData | null) {
    if (state instanceof FormData) {
      const files: File[] = [];
      for (const value of state.values()) {
        if (value instanceof File) files.push(value);
      }
      this.selectedFiles = files;
      this.fileNames = files.map((f) => f.name);
      this.syncFormState();
    } else if (state instanceof File) {
      this.selectedFiles = [state];
      this.fileNames = [state.name];
      this.syncFormState();
    }
  }

  private get isDisabled(): boolean {
    return this.disabled || this.formCtrl.formDisabled;
  }

  private syncFormState() {
    const disabled = this.isDisabled;
    if (disabled || this.selectedFiles.length === 0 || !this.name) {
      this.formCtrl.setValue(null);
    } else {
      const fd = new FormData();
      for (const file of this.selectedFiles) {
        fd.append(this.name, file);
      }
      this.formCtrl.setValue(fd);
    }

    const missing = Boolean(this.required && this.selectedFiles.length === 0);
    this.formCtrl.syncValidity(
      disabled,
      missing
        ? {
            flags: { valueMissing: true },
            message: this.t("validation.selectFile"),
          }
        : { flags: {}, message: "" },
      this.input,
    );
  }

  private handleChange() {
    if (this.isDisabled) return;
    const files = this.input?.files ? Array.from(this.input.files) : [];
    this.selectedFiles = files;
    this.fileNames = files.map((f) => f.name);
    this.syncFormState();
    emitValueEvent(this, "strata-change", this.fileNames);
  }

  private assignFiles(files: FileList | File[]) {
    if (this.isDisabled) return;
    const input = this.input;
    if (!input || typeof DataTransfer !== "function") return;
    const transfer = new DataTransfer();
    for (const file of Array.from(files)) transfer.items.add(file);
    input.files = transfer.files;
    this.handleChange();
  }

  private handleDrop = (event: DragEvent) => {
    event.preventDefault();
    this.dragging = false;
    if (this.isDisabled) return;
    const files = event.dataTransfer?.files;
    if (files?.length) this.assignFiles(files);
  };

  private handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    if (!this.isDisabled) this.dragging = true;
  };

  private handleDragLeave = (event: DragEvent) => {
    if (
      event.currentTarget instanceof Node &&
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    )
      return;
    this.dragging = false;
  };

  render() {
    const displayError = this.formCtrl.activeErrorMessage(
      this.error,
      this.errorMessage,
    );
    const isInvalid = this.error || Boolean(displayError);

    return html`<div class="strata-field-wrapper">
      <label
        class="strata-file-upload"
        data-dragging=${this.dragging ? "true" : nothing}
        data-invalid=${isInvalid ? "true" : nothing}
        data-disabled=${this.isDisabled ? "true" : nothing}
        @drop=${this.handleDrop}
        @dragover=${this.handleDragOver}
        @dragleave=${this.handleDragLeave}
        ><iconify-icon icon="carbon:upload" aria-hidden="true"></iconify-icon
        ><span><slot>${this.label || this.t("field.chooseFile")}</slot></span
        ><input
          type="file"
          name=${this.name || nothing}
          accept=${this.accept}
          ?multiple=${this.multiple}
          ?disabled=${this.isDisabled}
          ?required=${this.required}
          aria-invalid=${isInvalid ? "true" : "false"}
          aria-describedby=${displayError ? this.errorId : nothing}
          @change=${this.handleChange}
        />
      </label>
      ${
        this.fileNames.length
          ? html`<ul
              class="strata-file-upload__files"
              aria-label=${this.t("field.selectedFiles")}
            >
              ${this.fileNames.map((name) => html`<li>${name}</li>`)}
            </ul>`
          : nothing
      }
      ${displayError ? renderErrorAlert(this.errorId, displayError) : nothing}
    </div>`;
  }
}
