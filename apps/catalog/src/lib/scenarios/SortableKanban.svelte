<script lang="ts">
  // Interactive Kanban demo for connected strata-sortable lists.
  let lastAction = $state("Arrastra una tarjeta a otra columna.");
  let moves = $state(0);

  const announce = (label: string) => (event: Event) => {
    const detail = (event as CustomEvent).detail as { item?: HTMLElement };
    const item = detail.item;
    if (label === "movida" || label === "añadida") moves += 1;
    lastAction = item ? `${item.textContent?.trim() || "Tarjeta"} · ${label}` : label;
  };
</script>

<section class="kanban-demo" aria-label="Demostración de listas conectadas">
  <header class="kanban-heading">
    <div>
      <p class="eyebrow">DEMO INTERACTIVA</p>
      <h3>Flujo editorial</h3>
      <p class="intro">Mueve las tarjetas entre columnas. Usa el asa para arrastrar o las flechas del teclado para reordenar.</p>
    </div>
    <div class="move-count" aria-live="polite">
      <strong>{moves}</strong>
      <span>movimientos</span>
    </div>
  </header>

  <div class="kanban-columns">
    <section class="kanban-column">
      <header><h4>Por hacer</h4><span>01</span></header>
      <strata-sortable
        label="Por hacer"
        group="editorial-workflow"
        handle=".kanban-handle"
        handle-visibility="press"
        threshold="5"
        duration="180"
        onstrata-sort-added={announce("añadida")}
        onstrata-sort-removed={announce("retirada")}
        onstrata-sort-moved={announce("movida")}
      >
        <article class="task-card">
          <button class="kanban-handle" type="button" aria-label="Mover: Revisar fuentes">⠿</button>
          <div><strong>Revisar fuentes</strong><small>Investigación · 3 referencias</small></div>
          <span class="priority priority-high">Alta</span>
        </article>
        <article class="task-card">
          <button class="kanban-handle" type="button" aria-label="Mover: Definir enfoque">⠿</button>
          <div><strong>Definir enfoque</strong><small>Edición · Brief inicial</small></div>
          <span class="priority">Media</span>
        </article>
      </strata-sortable>
    </section>

    <section class="kanban-column">
      <header><h4>En progreso</h4><span>02</span></header>
      <strata-sortable
        label="En progreso"
        group="editorial-workflow"
        handle=".kanban-handle"
        handle-visibility="press"
        threshold="5"
        duration="180"
        onstrata-sort-added={announce("añadida")}
        onstrata-sort-removed={announce("retirada")}
        onstrata-sort-moved={announce("movida")}
      >
        <article class="task-card">
          <button class="kanban-handle" type="button" aria-label="Mover: Redactar borrador">⠿</button>
          <div><strong>Redactar borrador</strong><small>Contenido · 800 palabras</small></div>
          <span class="priority priority-high">Alta</span>
        </article>
      </strata-sortable>
    </section>

    <section class="kanban-column">
      <header><h4>Publicado</h4><span>03</span></header>
      <strata-sortable
        label="Publicado"
        group="editorial-workflow"
        handle=".kanban-handle"
        handle-visibility="press"
        threshold="5"
        duration="180"
        onstrata-sort-added={announce("añadida")}
        onstrata-sort-removed={announce("retirada")}
        onstrata-sort-moved={announce("movida")}
      >
        <article class="task-card">
          <button class="kanban-handle" type="button" aria-label="Mover: Entrevista a especialistas">⠿</button>
          <div><strong>Entrevista a especialistas</strong><small>Reportaje · 12 nov</small></div>
          <span class="priority priority-done">Listo</span>
        </article>
      </strata-sortable>
    </section>
  </div>
  <p class="kanban-status" role="status">{lastAction}</p>
</section>

<style>
  .kanban-demo { width:100%; color:var(--strata-color-text-primary); font-family:var(--strata-font-sans); }
  .kanban-heading { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; margin-bottom:20px; }
  .eyebrow { margin:0 0 7px; color:var(--strata-color-text-secondary); font:700 9px var(--strata-font-sans); letter-spacing:.12em; }
  h3 { margin:0; font:600 22px/1.15 var(--strata-font-serif); }
  .intro { max-width:520px; margin:7px 0 0; color:var(--strata-color-text-secondary); font-size:12px; line-height:1.5; }
  .move-count { display:grid; justify-items:end; flex:0 0 auto; }
  .move-count strong { font:600 22px var(--strata-font-mono); }
  .move-count span { color:var(--strata-color-text-secondary); font-size:10px; }
  .kanban-columns { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; align-items:start; }
  .kanban-column { min-width:0; padding:10px; border:1px solid var(--strata-color-border-subtle); border-radius:var(--strata-radius-medium); background:var(--strata-color-surface-page); }
  .kanban-column > header { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; }
  .kanban-column h4 { margin:0; font-size:12px; font-weight:650; }
  .kanban-column > header span { color:var(--strata-color-text-secondary); font:10px var(--strata-font-mono); }
  .task-card { display:flex; align-items:center; gap:8px; min-width:0; padding:10px 8px; border:1px solid var(--strata-color-border-subtle); border-radius:var(--strata-radius-small); background:var(--strata-color-surface-raised); }
  .task-card + .task-card { margin-top:8px; }
  .task-card > div { display:grid; gap:4px; min-width:0; flex:1; }
  .task-card strong { font-size:11px; font-weight:600; }
  .task-card small { color:var(--strata-color-text-secondary); font-size:9px; line-height:1.3; }
  /* The grip is a quiet text-like affordance; visibility is configurable per sortable. */
  .kanban-handle { flex:0 0 auto; display:grid; place-items:center; width:18px; height:28px; padding:0; border:0; border-radius:0; outline:0; background:transparent; color:var(--strata-color-text-tertiary); font:inherit; font-size:15px; line-height:1; opacity:.45; cursor:grab; touch-action:none; transition:opacity 140ms ease; }
  :global(strata-sortable[handle-visibility="always"] .kanban-handle) { opacity:.65; }
  :global(strata-sortable[handle-visibility="hover"] .kanban-handle) { opacity:0; }
  :global(strata-sortable[handle-visibility="hover"] .task-card:hover .kanban-handle),
  :global(strata-sortable[handle-visibility="hover"] .kanban-handle:focus-visible) { opacity:.8; }
  :global(strata-sortable[handle-visibility="press"] .kanban-handle) { opacity:0; }
  :global(strata-sortable[handle-visibility="press"] .kanban-handle:active),
  :global(strata-sortable[handle-visibility="press"] .kanban-handle:focus-visible) { opacity:.8; }
  :global(strata-sortable[handle-visibility="hidden"] .kanban-handle) { opacity:0; }
  .kanban-handle:active { cursor:grabbing; }
  @media (prefers-reduced-motion:reduce) { .kanban-handle { transition:none; } }
  .priority { padding:3px 5px; border-radius:var(--strata-radius-small); background:var(--strata-color-surface-hover); color:var(--strata-color-text-secondary); font-size:8px; white-space:nowrap; }
  .priority-high { color:var(--strata-color-status-warning); }
  .priority-done { color:var(--strata-color-status-success); }
  .kanban-status { margin:12px 0 0; padding:9px 11px; border-left:2px solid var(--strata-color-border-strong); color:var(--strata-color-text-secondary); font-size:10px; }
  @media (max-width:720px) { .kanban-columns { grid-template-columns:1fr; } .kanban-column { min-height:80px; } }
</style>
