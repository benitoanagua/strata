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
    previewHtml,
    size = "small",
    wide = false,
    span = 1,
    shadowScope = false,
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
    /** Raw HTML preview (no custom element mount). Used for composition stories. */
    previewHtml?: string;
    size?: "small" | "large";
    wide?: boolean;
    /** Grid span in quarter-track units: 1 = one column, 2 = two columns. */
    span?: 1 | 2;
    /** Mount previewHtml inside a shadow root (isolated document scope). */
    shadowScope?: boolean;
    selected?: boolean;
    onSelect?: (storyId: string) => void;
  } = $props();

  const isFloating = $derived(["strata-modal", "strata-drawer", "strata-message-bar", "strata-popover", "strata-alert"].includes(tagName));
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
      if (tagName === "strata-sticky") {
        stage.style.cssText = "display:block;height:180px;overflow:auto;overscroll-behavior:contain;padding:0;";
        const leadIn = document.createElement("div");
        leadIn.textContent = "SCROLL TO TEST STICKY";
        leadIn.style.cssText = "height:80px;display:flex;align-items:center;padding:12px;color:var(--strata-color-text-secondary);font:8px var(--strata-font-mono);";
        stage.appendChild(leadIn);
      }
      handle = await mountStrataElement(stage, {
        tagName,
        props: { ...props, open: true },
        slotHtml,
        slotContent,
      });
      if (tagName === "strata-sticky") {
        const tail = document.createElement("div");
        tail.textContent = "END OF STICKY CONTAINER";
        tail.style.cssText = "height:220px;display:flex;align-items:flex-end;padding:12px;color:var(--strata-color-text-secondary);font:8px var(--strata-font-mono);";
        stage.appendChild(tail);
      }
      for (const eventName of ["strata-modal-close", "strata-drawer-close", "strata-message-bar-close", "strata-popover-close"]) {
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
    if (previewHtml) {
      if (shadowScope) {
        // Root-global state (cite numbering) needs an isolated document.
        // A real block wrapper with definite width is required: the stage is
        // display:flex, and components like page-layout have no intrinsic
        // max-content size (grid fr tracks don't cross shadow boundaries).
        const scope = document.createElement("div");
        scope.style.cssText = "display:block;width:100%;min-width:0";
        stage.appendChild(scope);
        scope.attachShadow({ mode: "open" }).innerHTML = previewHtml;
      } else {
        stage.innerHTML = previewHtml;
      }
      return () => {
        active = false;
      };
    }
    if (tagName === "strata-sticky") {
      stage.style.cssText = "display:block;height:180px;overflow:auto;overscroll-behavior:contain;padding:0;";
      const leadIn = document.createElement("div");
      leadIn.textContent = "SCROLL TO TEST STICKY";
      leadIn.style.cssText = "height:80px;display:flex;align-items:center;padding:12px;color:var(--strata-color-text-secondary);font:8px var(--strata-font-mono);";
      stage.appendChild(leadIn);
    }
    void mountStrataElement(stage, { tagName, props, slotHtml, slotContent })
      .then((mounted) => {
        if (!active) mounted.destroy();
        else {
          handle = mounted;
          if (tagName === "strata-sticky" && stage) {
            const tail = document.createElement("div");
            tail.textContent = "END OF STICKY CONTAINER";
            tail.style.cssText = "height:220px;display:flex;align-items:flex-end;padding:12px;color:var(--strata-color-text-secondary);font:8px var(--strata-font-mono);";
            stage.appendChild(tail);
          }
        }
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

<div
  class="quick-view-card"
  class:large={size === "large"}
  class:wide={wide}
  class:selected={selected}
  data-span={span}
>
  <header class="quick-view-card-heading">
    <button
      type="button"
      class="quick-view-card-select"
      aria-pressed={selected}
      onclick={handleClick}
    >
      {label}
    </button>
  </header>
  {#if isFloating}
    <button class="quick-preview-open" type="button" onclick={(event) => { event.stopPropagation(); void openPreview(); }} disabled={mounting}>
      {mounting ? "Abriendo…" : "Abrir"}
    </button>
    <div class="quick-view-card-stage" bind:this={stage}></div>
  {:else}
    <div class="quick-view-card-stage" bind:this={stage}></div>
  {/if}
</div>
