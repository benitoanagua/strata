<script lang="ts">
  // Side-by-side semantic tone comparison: every tone renders once as an
  // inline `strata-alert` and once as a `strata-message-bar` so reviewers can
  // verify that both components resolve the same --strata-feedback-* palette
  // (and the same feedbackToneIcons iconography) in light and dark themes.
  //
  // `strata-message-bar` is position:fixed by design; the .tone-compare
  // override below neutralizes that so the ribbons stack in normal flow —
  // this is a catalog-only presentation hack, not a component variant.
  import { onMount } from "svelte";
  import {
    mountStrataElement,
    type StrataMountHandle,
  } from "../renderer";

  const TONES = [
    { value: "neutral", label: "Neutral" },
    { value: "info", label: "Info" },
    { value: "success", label: "Success" },
    { value: "warning", label: "Warning" },
    { value: "error", label: "Error" },
  ] as const;

  const SAMPLE: Record<string, { alert: string; bar: string; title: string }> = {
    neutral: {
      alert: "Este aviso es informativo y no requiere acción.",
      bar: "Aviso general del servicio.",
      title: "Aviso general",
    },
    info: {
      alert: "Se ha programado un mantenimiento para el próximo martes.",
      bar: "Mantenimiento programado.",
      title: "Mantenimiento programado",
    },
    success: {
      alert: "Los cambios se guardaron correctamente.",
      bar: "Cambios guardados.",
      title: "Operación completada",
    },
    warning: {
      alert: "Quedan menos de 24 horas para confirmar la suscripción.",
      bar: "Confirma tu suscripción.",
      title: "Acción pendiente",
    },
    error: {
      alert: "No se pudo completar la operación. Inténtalo de nuevo.",
      bar: "La operación falló.",
      title: "Error del servicio",
    },
  };

  let alertHosts = $state<Record<string, HTMLElement>>({});
  let barHosts = $state<Record<string, HTMLElement>>({});
  let handles: StrataMountHandle[] = [];

  onMount(() => {
    let active = true;
    const mounts: Promise<StrataMountHandle>[] = [];
    for (const tone of TONES) {
      const sample = SAMPLE[tone.value];
      const alertHost = alertHosts[tone.value];
      const barHost = barHosts[tone.value];
      if (alertHost) {
        mounts.push(
          mountStrataElement(alertHost, {
            tagName: "strata-alert",
            props: { tone: tone.value, message: sample.alert },
          }),
        );
      }
      if (barHost) {
        mounts.push(
          mountStrataElement(barHost, {
            tagName: "strata-message-bar",
            props: {
              open: true,
              tone: tone.value,
              title: sample.title,
              message: sample.bar,
              dismissible: false,
            },
          }),
        );
      }
    }
    void Promise.all(mounts).then((mounted) => {
      if (!active) {
        mounted.forEach((handle) => handle.destroy());
        return;
      }
      handles = mounted;
    });
    return () => {
      active = false;
      handles.forEach((handle) => handle.destroy());
      handles = [];
    };
  });
</script>

<div class="tone-compare">
  <p class="tone-compare__intro">
    Los cinco estados semánticos, representados por <code>strata-alert</code> y
    <code>strata-message-bar</code>. Ambos resuelven la misma paleta
    <code>--strata-feedback-*</code> y la misma iconografía en temas claro y
    oscuro; solo cambia la composición funcional.
  </p>
  {#each TONES as tone (tone.value)}
    <section class="tone-row" aria-label={`Tono ${tone.label}`}>
      <header class="tone-row__head">
        <span class="tone-row__name">{tone.label}</span>
        <span class="tone-row__tone">tone=&quot;{tone.value}&quot;</span>
      </header>
      <div class="tone-row__grid">
        <div class="tone-row__col">
          <span class="tone-row__component">Alert · inline</span>
          <div
            class="tone-row__host"
            bind:this={alertHosts[tone.value]}
          ></div>
        </div>
        <div class="tone-row__col">
          <span class="tone-row__component">MessageBar</span>
          <div class="tone-row__host" bind:this={barHosts[tone.value]}></div>
        </div>
      </div>
    </section>
  {/each}
</div>

<style>
  .tone-compare {
    display: flex;
    flex-direction: column;
    gap: var(--strata-space-5);
    width: 100%;
  }
  .tone-compare__intro {
    margin: 0;
    font: var(--strata-type-body-small) var(--strata-font-sans);
    color: var(--strata-color-text-secondary);
    max-inline-size: var(--strata-editorial-measure);
  }
  .tone-compare__intro code {
    font-family: var(--strata-font-mono);
    font-size: 0.9em;
  }
  .tone-row {
    display: flex;
    flex-direction: column;
    gap: var(--strata-space-2);
    padding-block: var(--strata-space-3);
    border-block-start: 1px solid var(--strata-color-border-subtle);
  }
  .tone-row__head {
    display: flex;
    align-items: baseline;
    gap: var(--strata-space-3);
  }
  .tone-row__name {
    font: var(--strata-type-label-medium) var(--strata-font-sans);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--strata-color-text-primary);
  }
  .tone-row__tone {
    font: var(--strata-type-label-small) var(--strata-font-mono);
    color: var(--strata-color-text-secondary);
  }
  .tone-row__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: var(--strata-space-4);
  }
  .tone-row__col {
    display: flex;
    flex-direction: column;
    gap: var(--strata-space-2);
    min-width: 0;
  }
  .tone-row__component {
    font: var(--strata-type-label-small) var(--strata-font-mono);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--strata-color-text-secondary);
  }
  .tone-row__host {
    min-width: 0;
  }

  /* Catalog-only: neutralize the viewport-fixed ribbon so all five tones can
     be compared in normal flow. Never ship this override to host apps. */
  .tone-compare :global(strata-message-bar) {
    position: static;
    inset: auto;
    z-index: auto;
  }
</style>
