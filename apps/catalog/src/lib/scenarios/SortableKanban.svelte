<script lang="ts">
  import { onMount } from "svelte";

  // Interactive Kanban demo for connected strata-sortable lists.
  // Cards stay as light-DOM children so Sortable owns their DOM order;
  // counts, announcements and per-card move controls read that same DOM.
  let lastAction = $state(
    "Arrastra una tarjeta a otra columna o usa los controles de cada tarjeta.",
  );
  let moves = $state(0);
  let counts = $state<Record<string, number>>({ todo: 3, doing: 2, done: 2 });
  let rootEl: HTMLElement | undefined;

  const columnKey = (col: Element | null | undefined) =>
    (col as HTMLElement | null)?.dataset.column ?? "";
  const columnLabel = (col: Element | null | undefined) =>
    col?.querySelector("h4")?.textContent?.trim() ?? "";
  const cardTitle = (item: Element | undefined) =>
    item?.querySelector(".task-card__title")?.textContent?.trim() ??
    item?.textContent?.replace(/\s+/g, " ").trim() ??
    "Tarjeta";

  function syncCardControls() {
    if (!rootEl) return;
    const columns = Array.from(
      rootEl.querySelectorAll<HTMLElement>(".kanban-column"),
    );
    for (const card of Array.from(
      rootEl.querySelectorAll<HTMLElement>(".task-card"),
    )) {
      const index = columns.indexOf(
        card.closest<HTMLElement>(".kanban-column") as HTMLElement,
      );
      const [prev, next] = Array.from(
        card.querySelectorAll("strata-icon-button"),
      );
      if (prev) (prev as HTMLElement & { disabled: boolean }).disabled = index <= 0;
      if (next)
        (next as HTMLElement & { disabled: boolean }).disabled =
          index < 0 || index >= columns.length - 1;
    }
  }

  // Cross-column move without drag & drop: the same DOM operation Sortable
  // performs, driven by the per-card arrow controls.
  function moveCard(card: HTMLElement, dir: -1 | 1) {
    if (!rootEl) return;
    const columns = Array.from(
      rootEl.querySelectorAll<HTMLElement>(".kanban-column"),
    );
    const from = card.closest<HTMLElement>(".kanban-column");
    const fromIndex = from ? columns.indexOf(from) : -1;
    const to = columns[fromIndex + dir];
    if (!from || !to) return;
    to.querySelector("strata-sortable")?.appendChild(card);
    const fromKey = columnKey(from);
    const toKey = columnKey(to);
    counts[fromKey] = Math.max(0, (counts[fromKey] ?? 0) - 1);
    counts[toKey] = (counts[toKey] ?? 0) + 1;
    moves += 1;
    lastAction = `«${cardTitle(card)}» movida a ${columnLabel(to)}.`;
    syncCardControls();
  }

  // Delegated click: strata-icon-button is a real <button> inside its shadow
  // root, so keyboard activation already works; clicks retarget to the host.
  function onColumnClick(event: MouseEvent) {
    const button = (event.target as Element | null)?.closest?.(
      "strata-icon-button",
    );
    const dir = Number(button?.getAttribute("data-dir"));
    const card = button?.closest<HTMLElement>(".task-card");
    if (card && (dir === -1 || dir === 1)) moveCard(card, dir);
  }

  // Single delegated listener: sort events bubble from every strata-sortable.
  function onSortEvent(event: Event) {
    const sortable = event.target as HTMLElement;
    const column = sortable.closest(".kanban-column");
    const key = columnKey(column);
    const item = (event as CustomEvent).detail?.item as
      | HTMLElement
      | undefined;
    const title = cardTitle(item);
    if (event.type === "strata-sort-added") {
      counts[key] = (counts[key] ?? 0) + 1;
      moves += 1;
      lastAction = `«${title}» añadida a ${columnLabel(column)}.`;
    } else if (event.type === "strata-sort-removed") {
      counts[key] = Math.max(0, (counts[key] ?? 0) - 1);
      lastAction = `«${title}» retirada de ${columnLabel(column)}.`;
    } else if (event.type === "strata-sort-moved") {
      moves += 1;
      lastAction = `«${title}» reordenada en ${columnLabel(column)}.`;
    }
    syncCardControls();
  }

  onMount(syncCardControls);
</script>

<section
  class="kanban-demo"
  bind:this={rootEl}
  aria-label="Demostración de listas conectadas"
>
  <header class="kanban-heading">
    <div>
      <p class="eyebrow">TABLERO INTERACTIVO</p>
      <h3>Flujo editorial</h3>
      <p class="intro">
        Tres etapas conectadas: mueve las tarjetas arrastrando desde cualquier
        punto de su superficie, reordénalas con las flechas del teclado o usa
        los controles de cada tarjeta para cambiar de columna sin ratón.
      </p>
    </div>
    <div class="move-count" aria-live="polite">
      <strong>{moves}</strong>
      <span>movimientos</span>
    </div>
  </header>

  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="kanban-columns" onclick={onColumnClick}>
    <section class="kanban-column" data-column="todo">
      <header>
        <h4>Por hacer</h4>
        <span class="col-count">{counts.todo}</span>
      </header>
      <strata-sortable
        label="Por hacer"
        group="editorial-workflow"
        threshold="5"
        duration="180"
        onstrata-sort-added={onSortEvent}
        onstrata-sort-removed={onSortEvent}
        onstrata-sort-moved={onSortEvent}
      >
        <article class="task-card">
          <div class="task-card__badges">
            <strata-badge label="Investigación" hue="auto"></strata-badge>
            <strata-badge label="Alta" tone="warning"></strata-badge>
          </div>
          <h5 class="task-card__title">Revisar fuentes</h5>
          <p class="task-card__meta">3 referencias · Ana Ríos</p>
          <div class="task-card__actions">
            <strata-icon-button
              size="small"
              icon="carbon:arrow-left"
              label="Mover «Revisar fuentes» a la columna anterior"
              data-dir="-1"
            ></strata-icon-button>
            <strata-icon-button
              size="small"
              icon="carbon:arrow-right"
              label="Mover «Revisar fuentes» a la columna siguiente"
              data-dir="1"
            ></strata-icon-button>
          </div>
        </article>
        <article class="task-card">
          <div class="task-card__badges">
            <strata-badge label="Edición" hue="auto"></strata-badge>
            <strata-badge label="Media" tone="neutral"></strata-badge>
          </div>
          <h5 class="task-card__title">Definir enfoque</h5>
          <p class="task-card__meta">Brief inicial · Luis Paz</p>
          <div class="task-card__actions">
            <strata-icon-button
              size="small"
              icon="carbon:arrow-left"
              label="Mover «Definir enfoque» a la columna anterior"
              data-dir="-1"
            ></strata-icon-button>
            <strata-icon-button
              size="small"
              icon="carbon:arrow-right"
              label="Mover «Definir enfoque» a la columna siguiente"
              data-dir="1"
            ></strata-icon-button>
          </div>
        </article>
        <article class="task-card">
          <div class="task-card__badges">
            <strata-badge label="Reportaje" hue="auto"></strata-badge>
            <strata-badge label="Baja" tone="info"></strata-badge>
          </div>
          <h5 class="task-card__title">Contactar archivo histórico</h5>
          <p class="task-card__meta">Fotografía · pendiente</p>
          <div class="task-card__actions">
            <strata-icon-button
              size="small"
              icon="carbon:arrow-left"
              label="Mover «Contactar archivo histórico» a la columna anterior"
              data-dir="-1"
            ></strata-icon-button>
            <strata-icon-button
              size="small"
              icon="carbon:arrow-right"
              label="Mover «Contactar archivo histórico» a la columna siguiente"
              data-dir="1"
            ></strata-icon-button>
          </div>
        </article>
      </strata-sortable>
      {#if counts.todo === 0}
        <p class="kanban-empty">Sin tarjetas en esta etapa.</p>
      {/if}
    </section>

    <section class="kanban-column" data-column="doing">
      <header>
        <h4>En progreso</h4>
        <span class="col-count">{counts.doing}</span>
      </header>
      <strata-sortable
        label="En progreso"
        group="editorial-workflow"
        threshold="5"
        duration="180"
        onstrata-sort-added={onSortEvent}
        onstrata-sort-removed={onSortEvent}
        onstrata-sort-moved={onSortEvent}
      >
        <article class="task-card">
          <div class="task-card__badges">
            <strata-badge label="Contenido" hue="auto"></strata-badge>
            <strata-badge label="Alta" tone="warning"></strata-badge>
          </div>
          <h5 class="task-card__title">Redactar borrador</h5>
          <p class="task-card__meta">800 palabras · en curso</p>
          <div class="task-card__actions">
            <strata-icon-button
              size="small"
              icon="carbon:arrow-left"
              label="Mover «Redactar borrador» a la columna anterior"
              data-dir="-1"
            ></strata-icon-button>
            <strata-icon-button
              size="small"
              icon="carbon:arrow-right"
              label="Mover «Redactar borrador» a la columna siguiente"
              data-dir="1"
            ></strata-icon-button>
          </div>
        </article>
        <article class="task-card">
          <div class="task-card__badges">
            <strata-badge label="Edición" hue="auto"></strata-badge>
            <strata-badge label="Media" tone="neutral"></strata-badge>
          </div>
          <h5 class="task-card__title">Revisión de estilo</h5>
          <p class="task-card__meta">Guía de estilo v4 · Marta Gil</p>
          <div class="task-card__actions">
            <strata-icon-button
              size="small"
              icon="carbon:arrow-left"
              label="Mover «Revisión de estilo» a la columna anterior"
              data-dir="-1"
            ></strata-icon-button>
            <strata-icon-button
              size="small"
              icon="carbon:arrow-right"
              label="Mover «Revisión de estilo» a la columna siguiente"
              data-dir="1"
            ></strata-icon-button>
          </div>
        </article>
      </strata-sortable>
      {#if counts.doing === 0}
        <p class="kanban-empty">Sin tarjetas en esta etapa.</p>
      {/if}
    </section>

    <section class="kanban-column" data-column="done">
      <header>
        <h4>Publicado</h4>
        <span class="col-count">{counts.done}</span>
      </header>
      <strata-sortable
        label="Publicado"
        group="editorial-workflow"
        threshold="5"
        duration="180"
        onstrata-sort-added={onSortEvent}
        onstrata-sort-removed={onSortEvent}
        onstrata-sort-moved={onSortEvent}
      >
        <article class="task-card">
          <div class="task-card__badges">
            <strata-badge label="Reportaje" hue="auto"></strata-badge>
            <strata-badge label="Baja" tone="info"></strata-badge>
          </div>
          <h5 class="task-card__title">Entrevista a especialistas</h5>
          <p class="task-card__meta">12 nov · Carla Núñez</p>
          <div class="task-card__actions">
            <strata-icon-button
              size="small"
              icon="carbon:arrow-left"
              label="Mover «Entrevista a especialistas» a la columna anterior"
              data-dir="-1"
            ></strata-icon-button>
            <strata-icon-button
              size="small"
              icon="carbon:arrow-right"
              label="Mover «Entrevista a especialistas» a la columna siguiente"
              data-dir="1"
            ></strata-icon-button>
          </div>
        </article>
        <article class="task-card">
          <div class="task-card__badges">
            <strata-badge label="Contenido" hue="auto"></strata-badge>
            <strata-badge label="Media" tone="neutral"></strata-badge>
          </div>
          <h5 class="task-card__title">Guía de SEO interno</h5>
          <p class="task-card__meta">Actualizada · Ana Ríos</p>
          <div class="task-card__actions">
            <strata-icon-button
              size="small"
              icon="carbon:arrow-left"
              label="Mover «Guía de SEO interno» a la columna anterior"
              data-dir="-1"
            ></strata-icon-button>
            <strata-icon-button
              size="small"
              icon="carbon:arrow-right"
              label="Mover «Guía de SEO interno» a la columna siguiente"
              data-dir="1"
            ></strata-icon-button>
          </div>
        </article>
      </strata-sortable>
      {#if counts.done === 0}
        <p class="kanban-empty">Sin tarjetas en esta etapa.</p>
      {/if}
    </section>
  </div>
  <p class="kanban-status" role="status">{lastAction}</p>
</section>

<style>
  .kanban-demo {
    width: 100%;
    max-width: 1080px;
    margin: 0 auto;
    container-type: inline-size;
    color: var(--strata-color-text-primary);
    font-family: var(--strata-font-sans);
  }
  .kanban-heading {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 16px;
  }
  .eyebrow {
    margin: 0 0 7px;
    color: var(--strata-color-text-secondary);
    font: 700 9px var(--strata-font-sans);
    letter-spacing: 0.12em;
  }
  h3 {
    margin: 0;
    font: 600 24px/1.15 var(--strata-font-serif);
  }
  .intro {
    max-width: 560px;
    margin: 7px 0 0;
    color: var(--strata-color-text-secondary);
    font-size: 12px;
    line-height: 1.55;
  }
  .move-count {
    display: grid;
    justify-items: end;
    flex: 0 0 auto;
    padding-top: 4px;
  }
  .move-count strong {
    font: 600 24px var(--strata-font-mono);
    font-variant-numeric: tabular-nums;
  }
  .move-count span {
    color: var(--strata-color-text-secondary);
    font: var(--strata-type-label-small) var(--strata-font-sans);
  }
  .kanban-columns {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
    align-items: start;
  }
  .kanban-column {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
    padding: 12px;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-medium);
    background: var(--strata-color-surface-subtle);
  }
  .kanban-column > header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 2px;
  }
  .kanban-column h4 {
    margin: 0;
    font: var(--strata-type-title-small) var(--strata-font-serif);
    color: var(--strata-color-text-primary);
  }
  .col-count {
    padding: 1px 8px;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-small);
    background: var(--strata-color-surface-page);
    color: var(--strata-color-text-secondary);
    font: var(--strata-type-numeric-small) var(--strata-font-mono);
    font-variant-numeric: tabular-nums;
  }
  .kanban-empty {
    margin: 0;
    padding: 18px 10px;
    border: 1px dashed var(--strata-color-border-strong);
    border-radius: var(--strata-radius-medium);
    color: var(--strata-color-text-secondary);
    font: var(--strata-type-label-medium) var(--strata-font-sans);
    text-align: center;
  }
  .task-card {
    display: grid;
    gap: 8px;
    align-content: start;
    padding: 12px;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-medium);
    background: var(--strata-color-surface-page);
    transition:
      border-color var(--strata-motion-fast),
      background-color var(--strata-motion-fast);
  }
  .task-card:hover {
    border-color: var(--strata-color-border-strong);
  }
  .task-card__badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .task-card__title {
    margin: 0;
    font: var(--strata-type-body-medium) var(--strata-font-sans);
    font-weight: 600;
    line-height: 1.35;
  }
  .task-card__meta {
    margin: 0;
    color: var(--strata-color-text-secondary);
    font: var(--strata-type-label-small) var(--strata-font-sans);
  }
  .task-card__actions {
    display: flex;
    justify-content: flex-end;
    gap: 2px;
    margin-top: 2px;
  }
  .kanban-status {
    margin: 14px 0 0;
    padding: 10px 12px;
    border-left: 2px solid var(--strata-color-border-strong);
    color: var(--strata-color-text-secondary);
    font: var(--strata-type-label-medium) var(--strata-font-sans);
  }
  /* Narrow stages: keep all three columns reachable through horizontal
     scroll instead of compressing cards below a readable width. */
  @container (max-width: 46rem) {
    .kanban-columns {
      display: flex;
      overflow-x: auto;
      scroll-snap-type: x proximity;
      padding-bottom: 6px;
    }
    .kanban-column {
      flex: 0 0 min(300px, 82%);
      scroll-snap-align: start;
    }
    .kanban-columns::-webkit-scrollbar {
      height: 8px;
    }
    .kanban-columns::-webkit-scrollbar-thumb {
      background: var(--strata-color-border-strong);
      border-radius: var(--strata-radius-small);
    }
    .kanban-columns::-webkit-scrollbar-track {
      background: var(--strata-color-surface-subtle);
    }
  }
</style>
