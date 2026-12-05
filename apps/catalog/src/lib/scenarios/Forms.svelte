<script lang="ts">
  // Scenario E — native HTML <form> with form-associated controls & live FormData.
  let name = $state("");
  let email = $state("");
  let summary = $state("");
  let qty = $state(2);
  let plan = $state("pro");
  let notify = $state(true);
  let volume = $state(60);
  let fileCount = $state(0);
  let submitted = $state(false);
  let submittedEntries = $state<Array<[string, string]>>([]);

  const detail = (e: Event) => (e as CustomEvent).detail as Record<string, unknown>;
  const emailError = $derived(
    email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "Correo inválido." : "",
  );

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
    summary = "";
    qty = 2;
    plan = "pro";
    notify = true;
    volume = 60;
    fileCount = 0;
    submitted = false;
    submittedEntries = [];
  }
</script>

<div class="scenario scenario-forms">
  <form onsubmit={handleSubmit} onreset={handleReset}>
    <div class="form-grid">
      <strata-form-row columns="2">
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
          label="Correo"
          placeholder="ana@example.org"
          value={email}
          error={Boolean(emailError)}
          errorMessage={emailError}
          onstrata-input={(e: Event) => (email = String(detail(e).value ?? ""))}
        ></strata-text-field>
      </strata-form-row>
      <strata-search-field
        name="query"
        label="Buscar"
        placeholder="Buscar en el archivo…"
      ></strata-search-field>
      <strata-textarea
        name="summary"
        label="Resumen"
        hint="Se admite Markdown."
        rows="4"
        maxlength="500"
        counter
        value={summary}
        onstrata-input={(e: Event) => (summary = String(detail(e).value ?? ""))}
      ></strata-textarea>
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
      <strata-fieldset legend="Procedencia" hint="Origen geográfico del artículo.">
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
      </strata-fieldset>
      <strata-file-upload
        name="attachments"
        label="Adjuntar archivo"
        accept=".pdf,.md"
        multiple
        onstrata-change={(e: Event) => (fileCount = (detail(e).value as string[] | undefined)?.length ?? 0)}
      ></strata-file-upload>
      <div class="stepper-block">
        <span class="field-label">Cantidad de pasos</span>
        <strata-stepper value="1" min="0" max="5"></strata-stepper>
      </div>
    </div>

    <fieldset class="choice-group">
      <legend>Opciones</legend>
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
      <div class="choice-row">
        <strata-checkbox name="terms" label="Acepto los términos" value="accepted" checked required></strata-checkbox>
        <strata-switch
          name="notify"
          label="Notificaciones por correo"
          value="enabled"
          checked={notify}
          onstrata-change={(e: Event) => (notify = Boolean(detail(e).value))}
        ></strata-switch>
      </div>
    </fieldset>

    <div class="slider-block">
      <span class="field-label">Volumen ({volume})</span>
      <strata-slider
        name="volume"
        label="Volumen"
        min="0"
        max="100"
        step="5"
        value={volume}
        onstrata-input={(e: Event) => (volume = Number(detail(e).value ?? volume))}
      ></strata-slider>
    </div>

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
  </form>
</div>
