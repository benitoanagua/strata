<script lang="ts">
  import { onMount } from "svelte";
  import { mountStrataElement, type StrataMountHandle } from "./renderer";

  let {
    label,
    group = "States",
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
    tagName: string;
    props: Record<string, unknown>;
    slotHtml?: string;
    slotContent?: string;
    size?: "small" | "large";
    selected?: boolean;
    onSelect?: () => void;
  } = $props();

  let stage = $state<HTMLDivElement>();

  onMount(() => {
    let active = true;
    let handle: StrataMountHandle | undefined;
    if (!stage) return;

    void mountStrataElement(stage, { tagName, props, slotHtml, slotContent })
      .then((mounted) => {
        if (!active) {
          mounted.destroy();
          return;
        }
        handle = mounted;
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

<article class="quick-view-card" class:large={size === "large"} class:selected>
  <header class="quick-view-card-heading">
    <span class="quick-view-card-title">{label}</span>
    {#if onSelect}
      <button
        class="quick-view-focus"
        class:active={selected}
        type="button"
        aria-pressed={selected}
        onclick={onSelect}
      >{selected ? "Focused" : "Focus"}</button>
    {/if}
  </header>
  <div class="quick-view-card-stage" bind:this={stage}></div>
  <footer class="quick-view-caption">
    <span>{label}</span>
    <small>{group}</small>
  </footer>
</article>
