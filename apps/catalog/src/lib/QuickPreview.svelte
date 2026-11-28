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
  }: {
    label: string;
    group?: string;
    tagName: string;
    props: Record<string, unknown>;
    slotHtml?: string;
    slotContent?: string;
    size?: "small" | "large";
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

<article class="quick-view-card" class:large={size === "large"}>
  <header class="quick-view-card-heading">
    <span class="quick-view-card-title">{label}</span>
  </header>
  <div class="quick-view-card-stage" bind:this={stage}></div>
  <footer class="quick-view-caption">
    <span>{label}</span>
    <small>{group}</small>
  </footer>
</article>
