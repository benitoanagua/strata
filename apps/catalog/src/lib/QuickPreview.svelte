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
    wide = false,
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
    wide?: boolean;
    selected?: boolean;
    onSelect?: (storyId: string) => void;
  } = $props();

  const isFloating = $derived(["strata-modal", "strata-drawer", "strata-message-bar", "strata-popover"].includes(tagName));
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
        // Popover stories carry their own open state ("Open · Off" must show
        // the closed trigger); other floating surfaces always launch open.
        props:
          tagName === "strata-popover" ? props : { ...props, open: true },
        slotHtml,
        slotContent,
      });
      if (tagName === "strata-sticky") {
        const tail = document.createElement("div");
        tail.textContent = "END OF STICKY CONTAINER";
        tail.style.cssText = "height:220px;display:flex;align-items:flex-end;padding:12px;color:var(--strata-color-text-secondary);font:8px var(--strata-font-mono);";
        stage.appendChild(tail);
      }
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
  role="button"
  tabindex="0"
  class="quick-view-card"
  class:large={size === "large"}
  class:wide={wide}
  class:selected={selected}
  aria-pressed={selected}
  onclick={handleClick}
  onkeydown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); handleClick(); } }}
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
</div>
