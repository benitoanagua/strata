<script lang="ts">
  // Scenario D — data components share the catalog's article fixtures.
  import { knowledgeBase } from "../demo-data";
  const { articles } = knowledgeBase;
  const regions = articles.map((article) => article.title);
  let page = $state(1);
  let filter = $state("");
  let view = $state("list");
  let sort = $state("asc");

  const detail = (e: Event) => (e as CustomEvent).detail as Record<string, unknown>;

  let rows = $derived(
    regions
      .filter((r) => !filter || r.toLowerCase().includes(filter.toLowerCase()))
      .sort((a, b) => (sort === "desc" ? b.localeCompare(a) : a.localeCompare(b))),
  );
  const indexGroups = JSON.stringify([
    { heading: "A", items: articles.slice(0, 2).map((article) => ({ label: article.title, href: "#" })) },
    { heading: "I", items: articles.slice(2, 4).map((article) => ({ label: article.title, href: "#" })) },
    { heading: "T", items: articles.slice(4).map((article) => ({ label: article.title, href: "#" })) },
  ]);

  let tableRows = $derived(
    rows.map((name, i) => ({
      name,
      zone: articles.find((article) => article.title === name)?.category ?? "General",
      articles: articles.find((article) => article.title === name)?.wordCount ?? 0,
    })),
  );
  const tableColumns =
    '[{"label":"Artículo"},{"label":"Área"},{"label":"Palabras","numeric":true}]';
  let tableRowsJson = $derived(
    JSON.stringify(tableRows.map((row) => [row.name, row.zone, row.articles])),
  );
</script>

<div class="scenario scenario-data">
  <strata-filter-bar
    items={regions.join("|")}
    value={filter}
    view={view}
    sort={sort}
    onstrata-change={(e: Event) => {
      const d = detail(e);
      if (typeof d.category === "string") filter = d.category;
      if (typeof d.view === "string") view = d.view;
      if (typeof d.sort === "string") sort = d.sort;
    }}
  ></strata-filter-bar>

  <strata-data-table columns={tableColumns} rows={tableRowsJson}></strata-data-table>

  <div class="data-controls">
    <strata-pagination
      page={page}
      pages="4"
      onpagination-change={(e: Event) => (page = Number(detail(e).page ?? page))}
    ></strata-pagination>
    <span class="mono-note">{rows.length} resultados · página {page} de 4 · vista {view} · orden {sort}</span>
  </div>

  <div class="data-grid">
    <strata-index-list
      columns="2"
      groups={indexGroups}
    ></strata-index-list>
    <div class="data-side">
      <strata-ranked-list
        label="Artículos destacados"
        items={articles.slice(0, 5).map((article) => article.title).join("|")}
        divider
      ></strata-ranked-list>
      <strata-grille desktop="2" mobile="1" gap="small">
        {#each rows.slice(0, 4) as name (name)}
          <strata-grille-item>
            <strata-card size="compact">
            <h3 style="margin:0 0 2px;font:var(--strata-type-headline-small) var(--strata-font-serif);color:var(--strata-color-text-primary)">{name}</h3>
            <p style="margin:0;color:var(--strata-color-text-secondary);font:var(--strata-type-reading-small) var(--strata-font-serif)">
              {articles.find((article) => article.title === name)?.summary ?? ""}
            </p>
          </strata-card>
          </strata-grille-item>
        {/each}
      </strata-grille>
    </div>
  </div>
</div>
