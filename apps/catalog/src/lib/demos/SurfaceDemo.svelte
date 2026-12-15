<script lang="ts">
  // Surface catalog demo: real containers with deterministic Faker content.
  // One seeded instance per scenario domain keeps every render identical.
  import { createDemoFaker, seedFor } from "../demo-data";

  const article = createDemoFaker(seedFor("surface-article"));
  const dense = createDemoFaker(seedFor("surface-dense"));
  const ink = createDemoFaker(seedFor("surface-ink"));
  const actions = createDemoFaker(seedFor("surface-actions"));

  const longTitle = article.lorem.sentence({ min: 8, max: 14 });
  const shortTitle = article.lorem.words({ min: 2, max: 4 });
  const excerpt = article.lorem.paragraph({ min: 2, max: 4 });
  const author = article.person.fullName();
  const denseItems = Array.from({ length: 6 }, () => ({
    label: dense.lorem.words({ min: 2, max: 5 }),
    value: dense.number.int({ min: 1, max: 999 }),
  }));
  const inkHeading = ink.lorem.sentence({ min: 4, max: 7 });
  const inkBody = ink.lorem.paragraph({ min: 1, max: 2 });
  const actionTitle = actions.lorem.sentence({ min: 5, max: 8 });
  const actionBody = actions.lorem.sentence({ min: 6, max: 12 });
</script>

<div class="surface-demo">
  <strata-surface class="surface-demo__item">
    <h3 class="surface-demo__title surface-demo__title--long">
      {longTitle}
    </h3>
    <p class="surface-demo__body">{excerpt}</p>
    <p class="surface-demo__meta">
      {author} · {article.date.past({ years: 1 }).toLocaleDateString("es")}
    </p>
  </strata-surface>

  <strata-surface class="surface-demo__item" outlined>
    <h3 class="surface-demo__title">{shortTitle}</h3>
    <ul class="surface-demo__list">
      {#each denseItems as item}
        <li>
          <span>{item.label}</span>
          <span class="surface-demo__value">{item.value}</span>
        </li>
      {/each}
    </ul>
  </strata-surface>

  <strata-surface class="surface-demo__item surface-demo__item--ink" variant="ink">
    <h3 class="surface-demo__title">{inkHeading}</h3>
    <p class="surface-demo__body">{inkBody}</p>
  </strata-surface>

  <strata-surface class="surface-demo__item">
    <h3 class="surface-demo__title">{actionTitle}</h3>
    <p class="surface-demo__body">{actionBody}</p>
    <div class="surface-demo__actions">
      <strata-button variant="filled" size="small" label="Guardar"></strata-button>
      <strata-button variant="outlined" size="small" label="Descartar"></strata-button>
    </div>
  </strata-surface>

  <strata-surface class="surface-demo__item surface-demo__item--empty">
    <p class="surface-demo__empty">Sin datos todavía</p>
    <p class="surface-demo__meta">El contenedor conserva su superficie aunque el contenido falte.</p>
  </strata-surface>
</div>

<style>
  .surface-demo {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--strata-space-4);
    width: 100%;
  }
  .surface-demo__title {
    margin: 0 0 var(--strata-space-2);
    font: var(--strata-type-title-medium) var(--strata-font-serif);
  }
  .surface-demo__body {
    margin: 0 0 var(--strata-space-3);
    font: var(--strata-type-body-medium) var(--strata-font-sans);
    color: var(--strata-color-text-secondary);
  }
  .surface-demo__meta {
    margin: 0;
    font: var(--strata-type-label-small) var(--strata-font-mono);
    color: var(--strata-color-text-secondary);
  }
  .surface-demo__list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--strata-space-2);
    font: var(--strata-type-body-small) var(--strata-font-sans);
  }
  .surface-demo__list li {
    display: flex;
    justify-content: space-between;
    gap: var(--strata-space-3);
  }
  .surface-demo__value {
    font-family: var(--strata-font-mono);
    color: var(--strata-color-text-secondary);
  }
  .surface-demo__actions {
    display: flex;
    gap: var(--strata-space-2);
    margin-top: var(--strata-space-3);
  }
  .surface-demo__empty {
    margin: 0 0 var(--strata-space-2);
    font: var(--strata-type-title-small) var(--strata-font-serif);
    color: var(--strata-color-text-secondary);
  }
  /* Ink inverts the surface; slotted content must inherit its paper tone. */
  .surface-demo__item--ink .surface-demo__body {
    color: inherit;
  }
</style>
