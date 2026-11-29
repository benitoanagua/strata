<script lang="ts">
  import { onMount, tick } from "svelte";
  import { mountStrataElement, type StrataMountHandle } from "./renderer";

  let {
    label,
    group = "States",
    id,
    tagName,
    props,
    slotHtml,
    slotContent,
    size = "small",
    selected = false,
    onSelect,
  }: {
    label: string;
    group?: string;
    id: string;
    tagName: string;
    props: Record<string, unknown>;
    slotHtml?: string;
    slotContent?: string;
    size?: "small" | "large";
    selected?: boolean;
    onSelect?: (storyId: string) => void;
  } = $props();

  const isFloating = ["strata-modal", "strata-drawer", "strata-message-bar", "strata-popover"].includes(tagName);
  let stage = $state<HTMLDivElement>();
  let handle: StrataMountHandle | undefined;
  let mounting = $state(false);

  function handleClick() {
    onSelect?.(id);
  }

  async function openPreview() {
    if (mounting) return;
    if (handle) {
      (handle.element as HTMLElement & { open?: boolean }).open = true;
      return;
    }
    mounting = true;
    await tick();
    if (!stage) {
      mounting = false;
      return;
    }
    try {
      handle = await mountStrataElement(stage, {
        tagName,
        props: { ...props, open: true },
        slotHtml,
        slotContent,
      });
      for (const eventName of ["modal-close", "drawer-close", "message-bar-close", "popover-close"]) {
        handle.element.addEventListener(eventName, () => {
          // The launcher remains mounted and can reopen the same instance.
          mounting = false;
        });
      }
    } catch {
      if (stage) {
        stage.textContent = "Preview unavailable";
        stage.setAttribute("role", "status");
      }
    } finally {
      mounting = false;
    }
  }

  onMount(() => {
    let active = true;
    if (isFloating) {
      return () => {
        active = false;
        handle?.destroy();
      };
    }
    if (!stage) return;
    void mountStrataElement(stage, { tagName, props, slotHtml, slotContent })
      .then((mounted) => {
        if (!active) mounted.destroy();
        else handle = mounted;
      })
      .catch(() => {
        if (active && stage) {
          stage.textContent = "Preview unavailable";
          stage.setAttribute("role", "status");
        }
      });
    return () => {
      active = false;
      handle?.destroy();
    };
  });
</script>

<article
  role="button"
  class="quick-view-card"
  class:large={size === "large"}
  class:selected={selected}
  aria-pressed={selected}
  onclick={handleClick}
>
  <header class="quick-view-card-heading">
    <span class="quick-view-card-title">{label}</span>
  </header>
  {#if isFloating}
    <button class="quick-preview-open" type="button" onclick={(event) => { event.stopPropagation(); void openPreview(); }} disabled={mounting}>
      {mounting ? "Abriendo…" : "Abrir"}
    </button>
    <div class="quick-view-card-stage" bind:this={stage}></div>
  {:else}
    <div class="quick-view-card-stage" bind:this={stage}></div>
  {/if}
</article>
