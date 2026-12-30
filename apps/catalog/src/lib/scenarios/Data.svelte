<script lang="ts">
  // Scenario — data components over a single shared article collection.
  // Table, cards and ranking derive from the same filtered + sorted set;
  // the alphabetical index always covers the complete dataset.
  import { knowledgeBase } from "../demo-data";
  import { onMount } from "svelte";

  const { articles } = knowledgeBase;
  const PAGE_SIZE = 4;

  type SortKey = "alpha" | "words" | "alpha-desc";
  const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "alpha", label: "Título A–Z" },
    { value: "words", label: "Más palabras" },
    { value: "alpha-desc", label: "Título Z–A" },
  ];
  const SORT_LABELS: Record<SortKey, string> = {
    alpha: "alfabético",
    words: "palabras",
    "alpha-desc": "Z–A",
  };

  const STATUS_TONE: Record<string, "success" | "warning" | "neutral"> = {
    Publicado: "success",
    "En revisión": "warning",
    Borrador: "neutral",
  };

  // Compact chip labels, aligned by position with knowledgeBase.articles
  // (the generator emits a fixed, deterministic order). The full article
  // title remains the filter criterion and stays available to assistive
  // tech through the legend below the filter bar.
  const CHIP_LABELS = [
    "Conciliación",
    "Interfaces OM / INV",
    "Facturas",
    "Regularización",
    "PL/SQL",
    "Oracle EBS",
  ];
  const chipByArticle = new Map(
    articles.map((article, index) => [
      article.id,
      CHIP_LABELS[index] ?? article.title,
    ]),
  );
  const chipItems = [...chipByArticle.values()].join("|");
  const chipLegend = articles
    .map(
      (article, index) =>
        `«${CHIP_LABELS[index] ?? article.title}» corresponde a «${article.title}»`,
    )
    .join("; ");
  const breadcrumbItems = JSON.stringify([
    { label: "Library" },
    { label: "Data & Content" },
  ]);
  const indexGroups = JSON.stringify(
    [...articles]
      .sort((a, b) => a.title.localeCompare(b.title, "es"))
      .reduce<Map<string, { label: string; href: string }[]>>((map, article) => {
        const letter = article.title.charAt(0).toUpperCase();
        const items = map.get(letter) ?? [];
        items.push({ label: article.title, href: "#/scenario/data" });
        map.set(letter, items);
        return map;
      }, new Map())
      .entries()
      .reduce(
        (groups, [heading, items]) => [...groups, { heading, items }],
        [] as { heading: string; items: { label: string; href: string }[] }[],
      )
      .sort((a, b) => a.heading.localeCompare(b.heading)),
  );

  let category = $state("");
  let search = $state("");
  let sort = $state<SortKey>("alpha");
  let page = $state(1);
  let indexColumns = $state(2);
  let rootEl: HTMLElement | undefined;

  const detail = (e: Event) =>
    (e as CustomEvent).detail as Record<string, unknown>;

  let filtered = $derived(
    articles.filter((article) => {
      if (category && chipByArticle.get(article.id) !== category)
        return false;
      const query = search.trim().toLowerCase();
      if (
        query &&
        !`${article.title} ${article.category}`
          .toLowerCase()
          .includes(query)
      )
        return false;
      return true;
    }),
  );

  let listing = $derived(
    [...filtered].sort((a, b) => {
      if (sort === "words")
        return b.wordCount - a.wordCount || a.title.localeCompare(b.title, "es");
      const cmp = a.title.localeCompare(b.title, "es");
      return sort === "alpha-desc" ? -cmp : cmp;
    }),
  );

  let ranking = $derived(
    [...filtered].sort(
      (a, b) =>
        b.wordCount - a.wordCount || a.title.localeCompare(b.title, "es"),
    ),
  );

  let rankingItems = $derived(
    ranking.map((article) => article.title).join("|"),
  );

  let pages = $derived(Math.max(1, Math.ceil(listing.length / PAGE_SIZE)));
  let pageRows = $derived(
    listing.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  );
  let filteredWords = $derived(
    listing.reduce((total, article) => total + article.wordCount, 0),
  );

  $effect(() => {
    void category;
    void search;
    void sort;
    page = 1;
  });

  onMount(() => {
    if (!rootEl || typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(() => {
      indexColumns = (rootEl?.clientWidth ?? 0) >= 576 ? 2 : 1;
    });
    observer.observe(rootEl);
    return () => observer.disconnect();
  });

  function onFilterBar(e: Event) {
    // strata-filter-bar emits the full filter state as detail.value. Its
    // own search state is unused here (search lives in the dedicated
    // control below), so only the category is read back.
    const d = (detail(e).value ?? {}) as Record<string, unknown>;
    if (typeof d.category === "string") category = d.category;
  }

  function onSearchInput(e: Event) {
    const value = detail(e).value;
    if (typeof value === "string") search = value;
  }

  function onSortChange(e: Event) {
    const value = detail(e).value;
    if (value === "alpha" || value === "words" || value === "alpha-desc")
      sort = value;
  }

  function onPageChange(e: Event) {
    const next = Number(detail(e).page);
    if (Number.isFinite(next)) page = next;
  }

  function clearFilters() {
    category = "";
    search = "";
    page = 1;
  }
</script>

<div class="scenario scenario-data" bind:this={rootEl}>
  <strata-page-header
    heading="Componentes de datos"
    subheading="Tabla, paginación, filtros, índice, ranking y tarjetas sobre el mismo conjunto de artículos."
    level="2"
    size="small"
  >
    <div slot="breadcrumb">
      <strata-breadcrumb
        items={breadcrumbItems}
        label="Ruta del escenario"
      ></strata-breadcrumb>
    </div>
    <span slot="meta" class="mono-note"
      >6 artículos · 3 áreas · datos sintéticos deterministas</span
    >
  </strata-page-header>

  <div class="data-block">
    <strata-section-header
      level="3"
      heading="Filtros y orden"
      subheading="Categoría, búsqueda y criterio de ordenación compartidos por todas las vistas."
    ></strata-section-header>
    <div class="data-filters">
      <strata-filter-bar
        label="Filtrar por artículo"
        items={chipItems}
        value={category}
        all-label="Todos"
        hide-tools
        onstrata-change={onFilterBar}
      ></strata-filter-bar>
      <p class="sr-only">{chipLegend}</p>
    </div>
    <div class="data-controls">
      <div class="data-control">
        <span class="data-control__label">Buscar artículos o áreas</span>
        <strata-search-field
          label="Buscar artículos o áreas"
          placeholder="Título o área…"
          value={search}
          onstrata-input={onSearchInput}
        ></strata-search-field>
      </div>
      <strata-select
        class="data-control data-control--sort"
        label="Ordenar artículos"
        options={SORT_OPTIONS}
        value={sort}
        onstrata-change={onSortChange}
      ></strata-select>
    </div>
  </div>

  <div class="data-block">
    <strata-section-header
      level="3"
      heading="Tabla de artículos"
      subheading="Paginada, con área y estado como badges semánticos."
    ></strata-section-header>
    {#if listing.length === 0}
      <strata-empty-state variant="compact" icon="carbon:search">
        <h3 slot="title">Sin resultados</h3>
        <p>
          Ningún artículo coincide con la categoría o la búsqueda actuales.
        </p>
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          slot="actions"
          variant="outlined"
          size="small"
          label="Limpiar filtros"
          onclick={clearFilters}
        ></strata-button>
      </strata-empty-state>
    {:else}
      <strata-data-table responsive="auto" striped>
        <table>
          <caption>
            Artículos de la base de conocimiento
          </caption>
          <thead>
            <tr>
              <th scope="col">Artículo</th>
              <th scope="col">Área</th>
              <th scope="col" class="numeric">Palabras</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {#each pageRows as article (article.id)}
              <tr>
                <td data-label="Artículo">{article.title}</td>
                <td data-label="Área">
                  <strata-badge
                    label={article.category}
                    hue="auto"
                  ></strata-badge>
                </td>
                <td class="numeric" data-label="Palabras">
                  {article.wordCount.toLocaleString("es-ES")}
                </td>
                <td data-label="Estado">
                  <strata-badge
                    label={article.status}
                    tone={STATUS_TONE[article.status]}
                  ></strata-badge>
                </td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr>
              <td data-label="Total">{listing.length} artículos</td>
              <td data-label="Área"></td>
              <td class="numeric" data-label="Palabras">
                {filteredWords.toLocaleString("es-ES")}
              </td>
              <td data-label="Estado"></td>
            </tr>
          </tfoot>
        </table>
      </strata-data-table>
      <div class="data-pagination">
        <strata-pagination
          page={page}
          pages={pages}
          onpagination-change={onPageChange}
        ></strata-pagination>
        <span class="mono-note"
          >{listing.length} artículos · página {page} de {pages} · orden
          {SORT_LABELS[sort]}</span
        >
      </div>
    {/if}
  </div>

  <div class="data-lower">
    <div class="data-block">
      <strata-section-header
        level="3"
        heading="Índice alfabético"
        subheading="Conjunto completo, agrupado por inicial."
      ></strata-section-header>
      <strata-index-list
        columns={indexColumns}
        groups={indexGroups}
      ></strata-index-list>
    </div>
    <div class="data-block">
      <strata-section-header
        level="3"
        heading="Ranking"
        subheading="Por número de palabras dentro del conjunto filtrado."
      ></strata-section-header>
      <strata-ranked-list
        label="Artículos más extensos"
        items={rankingItems}
        divider
      ></strata-ranked-list>
    </div>
  </div>

  <div class="data-block">
    <strata-section-header
      level="3"
      heading="Tarjetas de artículos"
      subheading="El mismo conjunto filtrado y ordenado, en formato de grilla."
    ></strata-section-header>
    <div class="data-cards">
      {#each listing as article (article.id)}
        <strata-card size="compact">
          <h3 class="data-card__title">{article.title}</h3>
          <p class="data-card__summary">{article.summary}</p>
          <div slot="footer" class="data-card__meta">
            <span>{article.category}</span>
            <span
              >{article.wordCount.toLocaleString("es-ES")} palabras ·
              {article.readingMinutes} min</span
            >
          </div>
        </strata-card>
      {/each}
    </div>
  </div>
</div>
