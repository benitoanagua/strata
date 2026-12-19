<script lang="ts">
  // Interactive snackbar demo for the Alert catalog entry. Mounts a real
  // `strata-alert mode="snackbar"` — the host is position:fixed, so the
  // notification floats over the catalog viewport exactly as it would in a
  // host application, regardless of where this section sits in the page.
  import { onMount, tick } from "svelte";
  import {
    mountStrataElement,
    type StrataMountHandle,
  } from "../renderer";

  const MESSAGE =
    "Cambios guardados. La operación se completó correctamente.";

  const toneOptions = [
    { value: "neutral", label: "Neutral" },
    { value: "info", label: "Info" },
    { value: "success", label: "Success" },
    { value: "warning", label: "Warning" },
    { value: "error", label: "Error" },
  ];
  const placementOptions = [
    { value: "top-start", label: "Top start" },
    { value: "top-center", label: "Top center" },
    { value: "top-end", label: "Top end" },
    { value: "bottom-start", label: "Bottom start" },
    { value: "bottom-center", label: "Bottom center" },
    { value: "bottom-end", label: "Bottom end" },
  ];
  const durationOptions = [
    { value: "2000", label: "2 s" },
    { value: "3000", label: "3 s" },
    { value: "5000", label: "5 s" },
    { value: "0", label: "Manual · sin temporizador" },
  ];

  let tone = $state("success");
  let placement = $state("bottom-center");
  let duration = $state(3000);
  let open = $state(false);
  let outcome = $state("");
  let mount = $state<HTMLDivElement>();
  let handle = $state<StrataMountHandle>();

  // Push the current demo state into the mounted element. The alert owns its
  // own dismiss timer: open/mode/duration changes reschedule it internally.
  $effect(() => {
    handle?.update({ tone, placement, duration, message: MESSAGE, open });
  });

  onMount(() => {
    const host = mount;
    if (!host) return;
    let active = true;
    void mountStrataElement(host, {
      tagName: "strata-alert",
      props: {
        mode: "snackbar",
        closable: true,
        tone,
        placement,
        duration,
        message: MESSAGE,
        open,
      },
      events: {
        "strata-dismiss": (event) => {
          open = false;
          const reason = (
            event as CustomEvent<{ reason?: string }>
          ).detail?.reason;
          outcome =
            reason === "timeout"
              ? "Se cerró automáticamente"
              : "Cierre manual";
        },
      },
    }).then((mounted) => {
      if (!active) {
        mounted.destroy();
        return;
      }
      handle = mounted;
    });
    return () => {
      active = false;
      handle?.destroy();
      handle = undefined;
    };
  });

  async function show() {
    outcome = "";
    if (open) {
      // Re-showing a visible snackbar restarts its lifetime: hide first so
      // the open transition reschedules the dismiss timer.
      open = false;
      await tick();
    }
    open = true;
  }
</script>

<div class="snackbar-demo" data-open={open}>
  <div class="snackbar-demo__controls">
    <strata-select
      class="snackbar-demo__control"
      label="Tone"
      value={tone}
      options={toneOptions}
      onstrata-change={(event: Event) =>
        (tone = String(
          (event as CustomEvent<{ value?: string }>).detail?.value ?? tone,
        ))}
    ></strata-select>
    <strata-select
      class="snackbar-demo__control"
      label="Placement"
      value={placement}
      options={placementOptions}
      onstrata-change={(event: Event) =>
        (placement = String(
          (event as CustomEvent<{ value?: string }>).detail?.value ??
            placement,
        ))}
    ></strata-select>
    <strata-select
      class="snackbar-demo__control"
      label="Duration"
      value={String(duration)}
      options={durationOptions}
      onstrata-change={(event: Event) =>
        (duration = Number(
          (event as CustomEvent<{ value?: string }>).detail?.value ??
            duration,
        ))}
    ></strata-select>
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <strata-button
      class="snackbar-demo__action"
      label={open ? "Reiniciar snackbar" : "Mostrar snackbar"}
      variant="filled"
      onclick={show}
    ></strata-button>
  </div>

  <div class="snackbar-demo__meta">
    <p class="snackbar-demo__status" role="status">
      <span class="snackbar-demo__dot" aria-hidden="true"></span>
      Estado: {open ? "visible" : "oculto"}{outcome ? ` · ${outcome}` : ""}
    </p>
    <p class="snackbar-demo__hint">
      El snackbar se posiciona fijo respecto al viewport de la aplicación — no al
      área de preview — y desaparece solo tras la duración elegida (o al pulsar
      su botón de cierre). Cambiar tono, ubicación o duración actualiza la
      notificación en vivo.
    </p>
  </div>

  <!-- The alert host is position:fixed; this mount point stays empty in flow. -->
  <div class="snackbar-demo__mount" bind:this={mount}></div>
</div>

<style>
  .snackbar-demo {
    display: flex;
    flex-direction: column;
    gap: var(--strata-space-4);
    width: 100%;
  }
  .snackbar-demo__controls {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--strata-space-3);
    align-items: end;
  }
  .snackbar-demo__control {
    min-width: 0;
  }
  .snackbar-demo__action {
    justify-self: start;
  }
  .snackbar-demo__meta {
    display: flex;
    flex-direction: column;
    gap: var(--strata-space-2);
    padding-top: var(--strata-space-3);
    border-top: 1px solid var(--strata-color-border-subtle);
  }
  .snackbar-demo__status {
    display: flex;
    align-items: center;
    gap: var(--strata-space-2);
    margin: 0;
    font: var(--strata-type-label-small) var(--strata-font-mono);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--strata-color-text-secondary);
  }
  .snackbar-demo__dot {
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--strata-color-text-secondary);
  }
  .snackbar-demo[data-open="true"] .snackbar-demo__dot {
    background: var(--strata-color-status-success);
  }
  .snackbar-demo__hint {
    margin: 0;
    max-width: 65ch;
    font: var(--strata-type-reading-body) var(--strata-font-serif);
    color: var(--strata-color-text-secondary);
  }
  /* The fixed-position alert leaves no box; keep the mount point out of flow. */
  .snackbar-demo__mount {
    display: contents;
  }
</style>
