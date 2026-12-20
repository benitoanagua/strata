<script lang="ts">
  let {
    open = false,
    onToggle,
  }: {
    open?: boolean;
    onToggle: () => void;
  } = $props();
</script>

<button
  class="edge-handle"
  class:edge-handle-open={open}
  type="button"
  aria-label={open ? "Close Playground" : "Open Playground"}
  title={open ? "Close Playground" : "Open Playground"}
  aria-expanded={open}
  aria-controls="playground-properties"
  aria-haspopup="dialog"
  onclick={onToggle}
>
  <span class="edge-handle-chevron" aria-hidden="true"></span>
</button>

<style>
  .edge-handle {
    position: fixed;
    z-index: 82;
    top: 50%;
    transform: translateY(-50%);
    right: 0;
    display: grid;
    place-items: center;
    width: 32px;
    height: 40px;
    padding: 0;
    border: 1px solid var(--strata-color-border-strong);
    border-right: 0;
    border-radius: var(--strata-radius-small) 0 0 var(--strata-radius-small);
    background: var(--strata-color-surface-raised);
    color: var(--strata-color-text-secondary);
    box-shadow: var(--strata-shadow-card);
    cursor: pointer;
    transition: right 180ms ease, transform 180ms ease, background 120ms ease, color 120ms ease;
  }

  .edge-handle:hover {
    background: var(--strata-color-surface-hover);
    color: var(--strata-color-text-primary);
  }

  .edge-handle:focus-visible {
    outline: 2px solid var(--strata-color-border-focus);
    outline-offset: 2px;
  }

  .edge-handle-open {
    right: calc(var(--catalog-playground-width) - 32px);
    border-right: 1px solid var(--strata-color-border-strong);
    border-radius: 0 var(--strata-radius-small) var(--strata-radius-small) 0;
  }

  .edge-handle-chevron {
    display: block;
    width: 7px;
    height: 7px;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    transform: rotate(135deg);
    transition: transform 180ms ease;
  }

  .edge-handle-open .edge-handle-chevron {
    transform: rotate(-45deg);
  }

  @media (max-width: 640px) {
    .edge-handle-open {
      right: calc(min(440px, 100vw - 12px) - 32px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .edge-handle,
    .edge-handle-chevron {
      transition: none;
    }
  }
</style>
