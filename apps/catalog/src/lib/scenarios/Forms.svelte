<script lang="ts">
  // Scenario — every form control grouped into editorial sections.
  // Sections flow in two columns on wide stages and collapse to one on
  // narrow ones; inside each section controls share width and rhythm.
  import { onMount } from "svelte";

  // The components' formResetCallback restores the `value` *attribute* as
  // the default, while Svelte binds these controls by property. Pin the
  // initial values as attributes once so native reset restores them even
  // when the control was never touched (otherwise e.g. Unidades resets to 0).
  const INITIAL_VALUES: Record<string, string> = {
    fullName: "",
    email: "",
    query: "",
    summary: "",
    quantity: "2",
    region: "andean",
    shipDate: "2026-11-22",
    plan: "pro",
    volume: "60",
  };

  let name = $state("");
  let email = $state("");
  let query = $state("");
  let summary = $state("");
  let qty = $state(2);
  let plan = $state("pro");
  let notify = $state(true);
  let volume = $state(60);
  let fileCount = $state(0);
  let submitted = $state(false);
  let submittedEntries = $state<Array<[string, string]>>([]);
  let stepperEl: (HTMLElement & { value: number }) | undefined;

  const detail = (e: Event) => (e as CustomEvent).detail as Record<string, unknown>;
  const emailError = $derived(
    email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "Correo inválido." : "",
  );
  const volumeLabel = $derived(`Volumen (${volume})`);

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const fd = new FormData(form, e.submitter);
    submittedEntries = Array.from(fd.entries()).map(([k, v]) => [
      k,
      v instanceof File ? v.name : String(v),
    ]);
    submitted = true;
  }

  function handleReset() {
    name = "";
    email = "";
    query = "";
    summary = "";
    qty = 2;
    plan = "pro";
    notify = true;
    volume = 60;
    fileCount = 0;
    submitted = false;
    submittedEntries = [];
    // strata-stepper is not form-associated: restore it imperatively.
    if (stepperEl) stepperEl.value = 1;
  }

  onMount(() => {
    // The `name` attributes are reflected by the components during their
    // first update, a microtask after mount — defer so the lookup succeeds.
    setTimeout(() => {
      for (const [fieldName, initial] of Object.entries(INITIAL_VALUES)) {
        document
          .querySelector(`.scenario-forms [name="${fieldName}"]`)
          ?.setAttribute("value", initial);
      }
    }, 0);
  });
</script>

<div class="scenario scenario-forms">
  <form onsubmit={handleSubmit} onreset={handleReset}>
    <div class="form-sections">
      <div class="form-section">
        <strata-section-header
          level="3"
          size="small"
          heading="Datos personales"
          subheading="Identificación y búsqueda dentro del archivo."
        ></strata-section-header>
        <strata-text-field
          name="fullName"
          label="Nombre completo"
          placeholder="Ana Ríos"
          value={name}
          required
          onstrata-input={(e: Event) => (name = String(detail(e).value ?? ""))}
        ></strata-text-field>
        <strata-text-field
          name="email"
          type="email"
          label="Correo electrónico"
          placeholder="ana@example.org"
          value={email}
          error={Boolean(emailError)}
          errorMessage={emailError}
          onstrata-input={(e: Event) => (email = String(detail(e).value ?? ""))}
        ></strata-text-field>
        <div class="field-block">
          <span class="field-label">Buscar</span>
          <strata-search-field
            name="query"
            label="Buscar"
            placeholder="Buscar en el archivo…"
            value={query}
            onstrata-input={(e: Event) => (query = String(detail(e).value ?? ""))}
          ></strata-search-field>
        </div>
      </div>

      <div class="form-section">
        <strata-section-header
          level="3"
          size="small"
          heading="Contenido"
          subheading="Resumen editorial con ayuda y contador en vivo."
        ></strata-section-header>
        <strata-textarea
          name="summary"
          label="Resumen"
          hint="Se admite Markdown."
          placeholder="Escribe el resumen del artículo…"
          rows="6"
          maxlength="500"
          counter
          value={summary}
          onstrata-input={(e: Event) => (summary = String(detail(e).value ?? ""))}
        ></strata-textarea>
      </div>

      <div class="form-section">
        <strata-section-header
          level="3"
          size="small"
          heading="Datos y configuración"
          subheading="Región, fecha de envío, pasos y unidades."
        ></strata-section-header>
        <strata-select
          name="region"
          label="Región"
          value="andean"
          required
          options={[
            { value: "andean", label: "Andina" },
            { value: "litoral", label: "Litoral" },
            { value: "chaco", label: "Chaco" },
          ]}
        ></strata-select>
        <strata-date-field
          name="shipDate"
          label="Fecha de envío"
          value="2026-11-22"
          required
        ></strata-date-field>
        <div class="field-block" role="group" aria-labelledby="forms-steps-label">
          <span class="field-label" id="forms-steps-label"
            >Cantidad de pasos</span
          >
          <strata-stepper
            bind:this={stepperEl}
            value="1"
            min="0"
            max="5"
          ></strata-stepper>
        </div>
        <strata-number-field
          name="quantity"
          label="Unidades"
          min="1"
          max="50"
          step="1"
          value={qty}
          required
          onstrata-change={(e: Event) => (qty = Number(detail(e).value ?? qty))}
        ></strata-number-field>
      </div>

      <div class="form-section">
        <strata-section-header
          level="3"
          size="small"
          heading="Opciones"
          subheading="Plan, aceptación, notificaciones y volumen."
        ></strata-section-header>
        <strata-radio-group
          name="plan"
          label="Plan"
          value={plan}
          required
          onstrata-change={(e: Event) => (plan = String(detail(e).value ?? plan))}
        >
          {#each [["starter", "Starter"], ["pro", "Pro"], ["enterprise", "Enterprise"]] as [value, label]}
            <strata-radio
              {label}
              {value}
              checked={plan === value}
            ></strata-radio>
          {/each}
        </strata-radio-group>
        <div class="choice-pair">
          <strata-checkbox
            name="terms"
            label="Acepto los términos"
            value="accepted"
            checked
            required
          ></strata-checkbox>
          <strata-switch
            name="notify"
            label="Notificaciones por correo"
            value="enabled"
            checked={notify}
            onstrata-change={(e: Event) => (notify = Boolean(detail(e).value))}
          ></strata-switch>
        </div>
        <div class="field-block">
          <span class="field-label">{volumeLabel}</span>
          <strata-slider
            name="volume"
            label={volumeLabel}
            min="0"
            max="100"
            step="5"
            value={volume}
            onstrata-input={(e: Event) => (volume = Number(detail(e).value ?? volume))}
          ></strata-slider>
        </div>
      </div>

      <div class="form-section">
        <strata-section-header
          level="3"
          size="small"
          heading="Archivos"
          subheading="Adjuntos admitidos: PDF y Markdown."
        ></strata-section-header>
        <strata-file-upload
          name="attachments"
          label="Adjuntar archivo"
          accept=".pdf,.md"
          multiple
          onstrata-change={(e: Event) => (fileCount = (detail(e).value as string[] | undefined)?.length ?? 0)}
        ></strata-file-upload>
      </div>

      <div class="form-section">
        <strata-section-header
          level="3"
          size="small"
          heading="Enviar"
          subheading="La validación es en vivo; Restablecer recupera los valores iniciales."
        ></strata-section-header>
        <strata-form-actions>
          <strata-button
            type="submit"
            name="intent"
            value="send"
            label="Enviar"
            variant="filled"
          ></strata-button>
          <strata-button
            type="reset"
            label="Restablecer"
            variant="outlined"
          ></strata-button>
          {#if submitted}
            <span class="status-ok" role="status">
              Enviado ({submittedEntries.length} campos): {submittedEntries.map(([k, v]) => `${k}=${v}`).join(", ")}
            </span>
          {/if}
          {#if fileCount}
            <span class="mono-note">{fileCount} archivo(s) adjunto(s)</span>
          {/if}
        </strata-form-actions>
      </div>
    </div>
  </form>
</div>
