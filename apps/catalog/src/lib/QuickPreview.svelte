<script lang="ts">
  import { onMount } from "svelte";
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

  let stage = $state<HTMLDivElement>();

  function handleClick() {
    onSelect?.(id);
  }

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
  <div class="quick-view-card-stage" bind:this={stage}></div>
</article>
