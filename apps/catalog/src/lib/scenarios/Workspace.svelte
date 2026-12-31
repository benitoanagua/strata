<script lang="ts">
  import { workspace } from "../demo-data";
  import { createProposals, createAuditEvents } from "../demo-data";

  const {
    authors,
    articles,
    assets,
    sources,
    reviewQueue,
    recentActivity,
    proposals: allProposals,
    audit: allAudit,
  } = workspace;

  const featured = articles[0];
  const pending = reviewQueue.length;
  const featuredAuthor = authors.find(
    (author) => author.id === featured.authorId,
  );
  const publishedCount = articles.filter(
    (article) => article.status === "Publicado",
  ).length;
  const verifiedSources = sources.filter(
    (source) => source.status === "Confirmada",
  ).length;
  const totalProposals = allProposals.length;
  const approvedProposals = allProposals.filter(
    (p) => p.state === "Aprobada",
  ).length;

  const statusTone = (status: string) =>
    status === "Publicado" || status === "Confirmada"
      ? "success"
      : status === "En revisión" || status === "Provisional"
        ? "warning"
        : status === "Borrador" || status === "Pendiente" || status === "Rechazada"
          ? "error"
          : "neutral";

  const proposalStateTone = (state: string) =>
    state === "Aprobada"
      ? "success"
      : state === "Rechazada"
        ? "error"
        : state === "En revisión"
          ? "warning"
          : "neutral";

  const authorOf = (article: (typeof articles)[number]) =>
    authors.find((author) => author.id === article.authorId);

  // ── Navigation state ──
  // El sidebar es propiedad de `strata-app-shell` (ruta persistente en
  // escritorio, cajón accesible en móvil). Workspace solo controla la vista activa.
  let currentView: string = "overview";
  const isView = (view: string) => currentView === view;
  const setView = (view: string) => {
    currentView = view;
  };

  // ── Library filters ──
  let librarySearch = "";
  let libraryStatusFilter = "todos";
  let libraryCategoryFilter = "todos";
  const libraryCategories = [...new Set(articles.map((a) => a.category))].sort();
  const articleStatusOptions = ["todos", "Publicado", "En revisión", "Borrador"];

  const filteredArticles = articles.filter((article) => {
    const matchSearch =
      librarySearch === "" ||
      article.title.toLowerCase().includes(librarySearch.toLowerCase()) ||
      article.category.toLowerCase().includes(librarySearch.toLowerCase());
    const matchStatus =
      libraryStatusFilter === "todos" ||
      article.status === libraryStatusFilter;
    const matchCategory =
      libraryCategoryFilter === "todos" ||
      article.category === libraryCategoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  const onLibrarySearchChange = (event: CustomEvent<{ value: string }>) => {
    librarySearch = event.detail.value;
  };
  const onLibraryStatusChange = (event: CustomEvent<{ value: string }>) => {
    libraryStatusFilter = event.detail.value;
  };
  const onLibraryCategoryChange = (event: CustomEvent<{ value: string }>) => {
    libraryCategoryFilter = event.detail.value;
  };
  const clearLibraryFilters = () => {
    librarySearch = "";
    libraryStatusFilter = "todos";
    libraryCategoryFilter = "todos";
  };

  // ── Assets filters ──
  let assetsSearch = "";
  let assetsTypeFilter = "todos";
  const assetTypes = [...new Set(assets.map((a) => a.type))].sort();
  const assetTypeOptions = ["todos", ...assetTypes];

  const filteredAssets = assets.filter((asset) => {
    const matchSearch =
      assetsSearch === "" ||
      asset.name.toLowerCase().includes(assetsSearch.toLowerCase()) ||
      asset.type.toLowerCase().includes(assetsSearch.toLowerCase());
    const matchType =
      assetsTypeFilter === "todos" || asset.type === assetsTypeFilter;
    return matchSearch && matchType;
  });

  const onAssetsSearchChange = (event: CustomEvent<{ value: string }>) => {
    assetsSearch = event.detail.value;
  };
  const onAssetsTypeChange = (event: CustomEvent<{ value: string }>) => {
    assetsTypeFilter = event.detail.value;
  };
  const clearAssetsFilters = () => {
    assetsSearch = "";
    assetsTypeFilter = "todos";
  };

  // ── Proposals filters ──
  let proposalsSearch = "";
  let proposalsStateFilter = "todos";
  const proposalStateOptions = [
    "todos",
    "Borrador",
    "Pendiente",
    "En revisión",
    "Aprobada",
    "Rechazada",
  ];

  const filteredProposals = allProposals.filter((proposal) => {
    const matchSearch =
      proposalsSearch === "" ||
      proposal.title.toLowerCase().includes(proposalsSearch.toLowerCase()) ||
      proposal.category.toLowerCase().includes(proposalsSearch.toLowerCase());
    const matchState =
      proposalsStateFilter === "todos" || proposal.state === proposalsStateFilter;
    return matchSearch && matchState;
  });

  const onProposalsSearchChange = (event: CustomEvent<{ value: string }>) => {
    proposalsSearch = event.detail.value;
  };
  const onProposalsStateChange = (event: CustomEvent<{ value: string }>) => {
    proposalsStateFilter = event.detail.value;
  };
  const clearProposalsFilters = () => {
    proposalsSearch = "";
    proposalsStateFilter = "todos";
  };

  // ── Sources filters ──
  let sourcesSearch = "";
  let sourcesStatusFilter = "todos";
  const sourceStatusOptions = ["todos", "Confirmada", "Provisional", "Pendiente"];

  const filteredSources = sources.filter((source) => {
    const matchSearch =
      sourcesSearch === "" ||
      source.title.toLowerCase().includes(sourcesSearch.toLowerCase()) ||
      source.kind.toLowerCase().includes(sourcesSearch.toLowerCase());
    const matchStatus =
      sourcesStatusFilter === "todos" || source.status === sourcesStatusFilter;
    return matchSearch && matchStatus;
  });

  const onSourcesSearchChange = (event: CustomEvent<{ value: string }>) => {
    sourcesSearch = event.detail.value;
  };
  const onSourcesStatusChange = (event: CustomEvent<{ value: string }>) => {
    sourcesStatusFilter = event.detail.value;
  };
  const clearSourcesFilters = () => {
    sourcesSearch = "";
    sourcesStatusFilter = "todos";
  };

  // ── Audit filters ──
  let auditSearch = "";
  let auditUserFilter = "todos";
  let auditActionFilter = "todos";
  const auditUsers = [...new Set(allAudit.map((a) => a.user))].sort();
  const auditActions = [...new Set(allAudit.map((a) => a.action))].sort();

  const filteredAudit = allAudit.filter((event) => {
    const matchSearch =
      auditSearch === "" ||
      event.user.toLowerCase().includes(auditSearch.toLowerCase()) ||
      event.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
      event.element.toLowerCase().includes(auditSearch.toLowerCase());
    const matchUser =
      auditUserFilter === "todos" || event.user === auditUserFilter;
    const matchAction =
      auditActionFilter === "todos" || event.action === auditActionFilter;
    return matchSearch && matchUser && matchAction;
  });

  const onAuditSearchChange = (event: CustomEvent<{ value: string }>) => {
    auditSearch = event.detail.value;
  };
  const onAuditUserChange = (event: CustomEvent<{ value: string }>) => {
    auditUserFilter = event.detail.value;
  };
  const onAuditActionChange = (event: CustomEvent<{ value: string }>) => {
    auditActionFilter = event.detail.value;
  };
  const clearAuditFilters = () => {
    auditSearch = "";
    auditUserFilter = "todos";
    auditActionFilter = "todos";
  };

  // ── Detail modal ──
  // El contenido se.renderiza con marcado real (sin {@html}) para que los
  // selectores CSS de detalle se usen efectivamente y no queden reglas muertas.
  let modalOpen = false;
  let modalTitle = "";
  let modalKind: "article" | "proposal" | "asset" | "source" | null = null;
  let modalItem: any = null;

  function openArticleDetail(article: (typeof articles)[number]) {
    modalTitle = article.title;
    modalKind = "article";
    modalItem = article;
    modalOpen = true;
  }

  function openProposalDetail(proposal: (typeof allProposals)[number]) {
    modalTitle = proposal.title;
    modalKind = "proposal";
    modalItem = proposal;
    modalOpen = true;
  }

  function openAssetDetail(asset: (typeof assets)[number]) {
    const source = sources.find((s) => s.reference === asset.reference);
    modalTitle = asset.name;
    modalKind = "asset";
    modalItem = { asset, source };
    modalOpen = true;
  }

  function openSourceDetail(source: (typeof sources)[number]) {
    const relatedAssets = assets.filter((a) => a.reference === source.reference);
    modalTitle = source.title;
    modalKind = "source";
    modalItem = { source, relatedAssets };
    modalOpen = true;
  }

  function closeModal() {
    modalOpen = false;
    modalKind = null;
    modalItem = null;
  }
</script>

<strata-app-shell collapsible="auto" label="Navegación principal">
  <div slot="header" class="workspace-topbar">
    <a
      class="workspace-brand"
      href="#workspace-overview"
      onclick={(e: MouseEvent) => {
        e.preventDefault();
        setView("overview");
      }}
      aria-label="MamayaWiki, inicio"
    >
      <span class="brand-mark">M</span>
      <span class="brand-copy">
        <strong>MamayaWiki</strong>
        <small>Base de conocimiento</small>
      </span>
    </a>
    <div class="workspace-top-actions">
      <strata-search-field
        label="Búsqueda global"
        placeholder="Buscar artículos, fuentes y activos"
      ></strata-search-field>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-button
        variant="text"
        size="small"
        label="Ayuda"
        onclick={() => {
          /* acción de ayuda del espacio */;
        }}
      ></strata-button>
    </div>
  </div>

  <div slot="sidebar" class="workspace-nav">
    <strata-menu variant="plain" label="Secciones del espacio de trabajo">
      <span class="nav-caption">ESPACIO DE TRABAJO</span>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-menu-item
        data-drawer-close
        href="#workspace-overview"
        selected={isView("overview")}
        onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
      >
        Resumen
      </strata-menu-item>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-menu-item
        data-drawer-close
        href="#workspace-library"
        selected={isView("library")}
        onclick={(e: MouseEvent) => { e.preventDefault(); setView("library"); }}
      >
        Base de conocimiento
      </strata-menu-item>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-menu-item
        data-drawer-close
        href="#workspace-review"
        selected={isView("proposals")}
        onclick={(e: MouseEvent) => { e.preventDefault(); setView("proposals"); }}
      >
        Propuestas
        <span class="nav-count">{totalProposals}</span>
      </strata-menu-item>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-menu-item
        data-drawer-close
        href="#workspace-assets"
        selected={isView("assets")}
        onclick={(e: MouseEvent) => { e.preventDefault(); setView("assets"); }}
      >
        Biblioteca de activos
      </strata-menu-item>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-menu-item
        data-drawer-close
        href="#workspace-sources"
        selected={isView("sources")}
        onclick={(e: MouseEvent) => { e.preventDefault(); setView("sources"); }}
      >
        Fuentes y procedencia
      </strata-menu-item>
      <span class="nav-caption nav-spaced">ADMINISTRACIÓN</span>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-menu-item
        data-drawer-close
        href="#workspace-activity"
        selected={isView("audit")}
        onclick={(e: MouseEvent) => { e.preventDefault(); setView("audit"); }}
      >
        Auditoría
      </strata-menu-item>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-menu-item
        data-drawer-close
        href="#workspace-settings"
        selected={isView("settings")}
        onclick={(e: MouseEvent) => { e.preventDefault(); setView("settings"); }}
      >
        Configuración
      </strata-menu-item>
    </strata-menu>
    <div class="workspace-profile">
      <strata-avatar
        label={authors[0].name}
        initials={authors[0].initials}
        size="medium"
      ></strata-avatar>
      <span class="profile-copy">
        <strong>{authors[0].name}</strong>
        <small>{authors[0].role}</small>
      </span>
    </div>
  </div>

  <main class="workspace-content">
    {#if currentView === "overview"}
      <section id="workspace-overview" class="workspace-panel overview-section" aria-labelledby="overview-heading">
        <header class="workspace-heading" id="overview-heading">
          <div>
            <span class="eyebrow">ESPACIO DE TRABAJO / RESUMEN</span>
            <h1>Centro de conocimiento</h1>
            <p>
              Actividad editorial, documentación y fuentes de referencia en un solo espacio.
            </p>
          </div>
          <div class="heading-actions">
            <strata-badge tone="success">Espacio activo</strata-badge>
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="filled"
              size="medium"
              label="Nuevo artículo"
              icon="carbon:add"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("library"); }}
            ></strata-button>
          </div>
        </header>

        <section class="workspace-metrics" aria-label="Indicadores del espacio">
          <article class="metric-card" aria-label="Artículos publicados">
            <span class="metric-label">ARTÍCULOS PUBLICADOS</span>
            <span class="metric-value">{publishedCount}</span>
            <div class="metric-foot">
              <strata-badge tone="success">+8</strata-badge>
              <span class="metric-description">este mes</span>
            </div>
          </article>
          <article class="metric-card" aria-label="En revisión">
            <span class="metric-label">EN REVISIÓN</span>
            <span class="metric-value">{pending}</span>
            <div class="metric-foot">
              <strata-badge tone="warning">Atención</strata-badge>
              <span class="metric-description">requieren validación editorial</span>
            </div>
          </article>
          <article class="metric-card" aria-label="Fuentes verificadas">
            <span class="metric-label">FUENTES VERIFICADAS</span>
            <span class="metric-value">{verifiedSources}</span>
            <div class="metric-foot">
              <strata-badge tone="success">Trazables</strata-badge>
              <span class="metric-description">procedencia documentada</span>
            </div>
          </article>
          <article class="metric-card" aria-label="Propuestas">
            <span class="metric-label">PROPUESTAS</span>
            <span class="metric-value">{totalProposals}</span>
            <div class="metric-foot">
              <strata-badge tone="success">{approvedProposals}</strata-badge>
              <span class="metric-description">aprobadas</span>
            </div>
          </article>
        </section>

        <div class="workspace-primary-grid">
          <section class="workspace-panel featured-panel" aria-labelledby="featured-heading">
            <div class="section-kicker">LECTURA RECOMENDADA</div>
            <div class="featured-topline">
              <strata-badge tone="success">Publicado</strata-badge>
              <span class="mono-meta">{featured.category}</span>
            </div>
            <h2 id="featured-heading">{featured.title}</h2>
            <p class="featured-summary">{featured.summary}</p>
            <div class="featured-footer">
              <div class="author-line">
                <strata-avatar
                  label={featuredAuthor?.name ?? "Autor"}
                  initials={featuredAuthor?.initials ?? "AU"}
                  size="small"
                ></strata-avatar>
                <span>{featuredAuthor?.name}</span>
                <span class="meta-divider">·</span>
                <span>{featured.readingMinutes} min de lectura</span>
              </div>
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <strata-button
                variant="outlined"
                size="small"
                label="Leer artículo"
                onclick={() => openArticleDetail(featured)}
              ></strata-button>
            </div>
          </section>

          <section class="workspace-panel review-panel" aria-labelledby="review-heading">
            <div class="panel-title-row">
              <div>
                <span class="section-kicker">PENDIENTE DE ATENCIÓN</span>
                <h2 id="review-heading">Cola de revisión</h2>
              </div>
              <strata-badge tone="warning">{pending}</strata-badge>
            </div>
            {#each reviewQueue.slice(0, 3) as item}
              <article class="review-item">
                <div class="review-item-top">
                  <strata-badge
                    tone={item.state === "Pendiente de revisión" ? "warning" : "info"}
                  >
                    {item.state}
                  </strata-badge>
                  <span class="mono-meta">{item.comments} comentarios</span>
                </div>
                <h3>{item.article.title}</h3>
                <p>
                  {item.submittedBy.name} <span>·</span> {item.submittedAt}
                </p>
              </article>
            {/each}
            <a
              class="text-link"
              href="#workspace-review"
              onclick={(e: MouseEvent) => {
                e.preventDefault();
                setView("proposals");
              }}
              >Ver cola completa <span aria-hidden="true">→</span></a
            >
          </section>
        </div>

        <section class="workspace-panel content-panel" aria-labelledby="library-heading">
          <div class="panel-title-row">
            <div>
              <span class="section-kicker">CONTENIDO EDITORIAL</span>
              <h2 id="library-heading">Base de conocimiento</h2>
              <p class="section-description">
                Artículos recientes y su estado de publicación.
              </p>
            </div>
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="text"
              size="small"
              label="Explorar artículos"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("library"); }}
            ></strata-button>
          </div>
          <div class="article-list">
            {#each articles.slice(0, 4) as article}
              <article class="list-row article-row">
                <div class="list-index article-index">
                  {String(articles.indexOf(article) + 1).padStart(2, "0")}
                </div>
                <div class="list-main article-main">
                  <h3>{article.title}</h3>
                  <p>
                    {article.category} <span>·</span>
                    {article.wordCount.toLocaleString("es-ES")} palabras
                  </p>
                </div>
                <div class="list-badge">
                  <strata-badge tone={statusTone(article.status)}>
                    {article.status}
                  </strata-badge>
                </div>
                <span class="list-date article-date">{article.updatedAt}</span>
                <div class="list-action">
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <!-- svelte-ignore a11y_no_static_element_interactions -->
                  <strata-button
                    variant="text"
                    size="small"
                    label="Ver detalle"
                    aria-label={`Ver detalle de ${article.title}`}
                    onclick={() => openArticleDetail(article)}
                  >
                    Ver detalle
                  </strata-button>
                </div>
              </article>
            {/each}
          </div>
        </section>

        <div class="workspace-secondary-grid">
          <section class="workspace-panel" aria-labelledby="sources-heading">
            <div class="panel-title-row">
              <div>
                <span class="section-kicker">DOCUMENTACIÓN</span>
                <h2 id="sources-heading">Fuentes y procedencia</h2>
              </div>
              <span class="mono-meta">{sources.length} FUENTES</span>
            </div>
            <div class="compact-list">
              {#each sources.slice(0, 3) as source}
                <article class="compact-row">
                  <span class="resource-mark">↗</span>
                  <div>
                    <h3>{source.title}</h3>
                    <p>
                      {source.kind} <span>·</span> {source.reference}
                    </p>
                  </div>
                  <strata-badge tone={statusTone(source.status)}>
                    {source.status}
                  </strata-badge>
                </article>
              {/each}
            </div>
            <a
              class="text-link"
              href="#workspace-sources"
              onclick={(e: MouseEvent) => {
                e.preventDefault();
                setView("sources");
              }}
              >Ver todas las fuentes <span aria-hidden="true">→</span></a
            >
          </section>

          <section class="workspace-panel" aria-labelledby="assets-heading">
            <div class="panel-title-row">
              <div>
                <span class="section-kicker">RECURSOS DEL ESPACIO</span>
                <h2 id="assets-heading">Biblioteca de activos</h2>
              </div>
              <span class="mono-meta">{assets.length} ACTIVOS</span>
            </div>
            <div class="compact-list">
              {#each assets.slice(0, 3) as asset}
                <article class="compact-row">
                  <span class="resource-mark">▤</span>
                  <div>
                    <h3>{asset.name}</h3>
                    <p>{asset.type} <span>·</span> {asset.size}</p>
                  </div>
                  <span class="asset-date">{asset.updatedAt}</span>
                </article>
              {/each}
            </div>
            <a
              class="text-link"
              href="#workspace-assets"
              onclick={(e: MouseEvent) => {
                e.preventDefault();
                setView("assets");
              }}
              >Ver todos los activos <span aria-hidden="true">→</span></a
            >
          </section>
        </div>

        <section class="workspace-panel activity-panel" aria-labelledby="activity-heading">
          <div class="panel-title-row">
            <div>
              <span class="section-kicker">TRAZABILIDAD</span>
              <h2 id="activity-heading">Actividad reciente</h2>
              <p class="section-description">
                Cambios y acciones registrados en el espacio de conocimiento.
              </p>
            </div>
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="text"
              size="small"
              label="Ver auditoría"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("audit"); }}
            ></strata-button>
          </div>
          <ol class="activity-list">
            {#each recentActivity as activity, index}
              <li class="activity-item">
                <span class="activity-marker" aria-hidden="true"></span>
                <span class="activity-copy">{activity}</span>
                <time class="mono-meta">HACE {index + 1} H</time>
              </li>
            {/each}
          </ol>
        </section>

        <footer class="workspace-footer">
          <p class="synthetic-note">
            Demostración con datos sintéticos deterministas. No representa registros operativos reales.
          </p>
          <span class="mono-meta">MAMAYAWIKI · KNOWLEDGE WORKSPACE</span>
        </footer>
      </section>
    {:else if currentView === "library"}
      <section id="workspace-library" class="workspace-panel library-section" aria-labelledby="library-heading">
        <header class="library-header" id="library-heading">
          <div>
            <span class="eyebrow">ESPACIO DE TRABAJO / BASE DE CONOCIMIENTO</span>
            <h1>Artículos</h1>
            <p>Consulta y administra los artículos del espacio de conocimiento.</p>
          </div>
          <div class="library-actions">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="outlined"
              size="medium"
              label="Volver al resumen"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
            ></strata-button>
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="filled"
              size="medium"
              label="Nuevo artículo"
              icon="carbon:add"
            ></strata-button>
          </div>
        </header>

        <div class="library-toolbar">
          <strata-search-field
            label="Buscar artículos"
            placeholder="Título, categoría…"
            value={librarySearch}
            onstrata-input={onLibrarySearchChange}
          ></strata-search-field>
          <strata-select
            label="Estado"
            value={libraryStatusFilter}
            options={articleStatusOptions}
            onstrata-change={onLibraryStatusChange}
          ></strata-select>
          <strata-select
            label="Categoría"
            value={libraryCategoryFilter}
            options={["todos", ...libraryCategories]}
            onstrata-change={onLibraryCategoryChange}
          ></strata-select>
        </div>

        <div class="article-list">
          {#if filteredArticles.length === 0}
            <strata-empty-state variant="compact">
              <h3 slot="title">No se encontraron artículos</h3>
              <p>Prueba ajustar los filtros de búsqueda o estado.</p>
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <strata-button
                slot="actions"
                variant="outlined"
                size="small"
                label="Limpiar filtros"
                onclick={clearLibraryFilters}
              ></strata-button>
            </strata-empty-state>
          {:else}
            {#each filteredArticles as article}
              <article class="list-row article-row">
                <div class="list-index article-index">
                  {String(articles.indexOf(article) + 1).padStart(2, "0")}
                </div>
                <div class="list-main article-main">
                  <h3>{article.title}</h3>
                  <p>
                    {article.category} <span>·</span>
                    {article.wordCount.toLocaleString("es-ES")} palabras
                  </p>
                </div>
                <div class="list-badge">
                  <strata-badge tone={statusTone(article.status)}>
                    {article.status}
                  </strata-badge>
                </div>
                <span class="list-date article-date">{article.updatedAt}</span>
                <div class="list-action">
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <!-- svelte-ignore a11y_no_static_element_interactions -->
                  <strata-button
                    variant="text"
                    size="small"
                    label="Ver detalle"
                    aria-label={`Ver detalle de ${article.title}`}
                    onclick={() => openArticleDetail(article)}
                  >
                    Ver detalle
                  </strata-button>
                </div>
              </article>
            {/each}
          {/if}
        </div>
      </section>
    {:else if currentView === "proposals"}
      <section id="workspace-review" class="workspace-panel proposals-section" aria-labelledby="proposals-heading">
        <header class="library-header" id="proposals-heading">
          <div>
            <span class="eyebrow">ESPACIO DE TRABAJO / PROPUESTAS</span>
            <h1>Cola de propuestas</h1>
            <p>Gestiona las propuestas editoriales pendientes de atención.</p>
          </div>
          <div class="library-actions">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="outlined"
              size="medium"
              label="Volver al resumen"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
            ></strata-button>
          </div>
        </header>

        <div class="library-toolbar">
          <strata-search-field
            label="Buscar propuestas"
            placeholder="Título, categoría…"
            value={proposalsSearch}
            onstrata-input={onProposalsSearchChange}
          ></strata-search-field>
          <strata-select
            label="Estado"
            value={proposalsStateFilter}
            options={proposalStateOptions}
            onstrata-change={onProposalsStateChange}
          ></strata-select>
        </div>

        <div class="article-list">
          {#if filteredProposals.length === 0}
            <strata-empty-state variant="compact">
              <h3 slot="title">No hay propuestas</h3>
              <p>No se encontraron propuestas con los filtros aplicados.</p>
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <strata-button
                slot="actions"
                variant="outlined"
                size="small"
                label="Limpiar filtros"
                onclick={clearProposalsFilters}
              ></strata-button>
            </strata-empty-state>
          {:else}
            {#each filteredProposals as proposal}
              <article class="list-row article-row">
                <div class="list-index article-index">
                  {String(allProposals.indexOf(proposal) + 1).padStart(2, "0")}
                </div>
                <div class="list-main article-main">
                  <h3>{proposal.title}</h3>
                  <p>
                    {proposal.category} <span>·</span> {proposal.comments} comentarios
                  </p>
                </div>
                <div class="list-badge">
                  <strata-badge tone={proposalStateTone(proposal.state)}>
                    {proposal.state}
                  </strata-badge>
                </div>
                <span class="list-date article-date">{proposal.updatedAt}</span>
                <div class="list-action">
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <!-- svelte-ignore a11y_no_static_element_interactions -->
                  <strata-button
                    variant="text"
                    size="small"
                    label="Ver detalle"
                    aria-label={`Ver detalle de ${proposal.title}`}
                    onclick={() => openProposalDetail(proposal)}
                  >
                    Ver detalle
                  </strata-button>
                </div>
              </article>
            {/each}
          {/if}
        </div>
      </section>
    {:else if currentView === "assets"}
      <section id="workspace-assets" class="workspace-panel assets-section" aria-labelledby="assets-heading">
        <header class="library-header" id="assets-heading">
          <div>
            <span class="eyebrow">ESPACIO DE TRABAJO / BIBLIOTECA DE ACTIVOS</span>
            <h1>Activos</h1>
            <p>Consulta los recursos del espacio de conocimiento.</p>
          </div>
          <div class="library-actions">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="outlined"
              size="medium"
              label="Volver al resumen"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
            ></strata-button>
          </div>
        </header>

        <div class="library-toolbar">
          <strata-search-field
            label="Buscar activos"
            placeholder="Nombre, tipo…"
            value={assetsSearch}
            onstrata-input={onAssetsSearchChange}
          ></strata-search-field>
          <strata-select
            label="Tipo"
            value={assetsTypeFilter}
            options={assetTypeOptions}
            onstrata-change={onAssetsTypeChange}
          ></strata-select>
        </div>

        <div class="article-list">
          {#if filteredAssets.length === 0}
            <strata-empty-state variant="compact">
              <h3 slot="title">No se encontraron activos</h3>
              <p>Prueba ajustar los filtros de búsqueda o tipo.</p>
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <strata-button
                slot="actions"
                variant="outlined"
                size="small"
                label="Limpiar filtros"
                onclick={clearAssetsFilters}
              ></strata-button>
            </strata-empty-state>
          {:else}
            {#each filteredAssets as asset}
              <article class="list-row article-row">
                <div class="list-index article-index">
                  {String(assets.indexOf(asset) + 1).padStart(2, "0")}
                </div>
                <div class="list-main article-main">
                  <h3>{asset.name}</h3>
                  <p>{asset.type} <span>·</span> {asset.size}</p>
                </div>
                <div class="list-badge">
                  <span class="resource-mark">▤</span>
                </div>
                <span class="list-date article-date">{asset.updatedAt}</span>
                <div class="list-action">
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <!-- svelte-ignore a11y_no_static_element_interactions -->
                  <strata-button
                    variant="text"
                    size="small"
                    label="Ver detalle"
                    aria-label={`Ver detalle de ${asset.name}`}
                    onclick={() => openAssetDetail(asset)}
                  >
                    Ver detalle
                  </strata-button>
                </div>
              </article>
            {/each}
          {/if}
        </div>
      </section>
    {:else if currentView === "sources"}
      <section id="workspace-sources" class="workspace-panel sources-section" aria-labelledby="sources-heading">
        <header class="library-header" id="sources-heading">
          <div>
            <span class="eyebrow">ESPACIO DE TRABAJO / FUENTES Y PROCEDENCIA</span>
            <h1>Fuentes documentales</h1>
            <p>Administra las fuentes y su trazabilidad.</p>
          </div>
          <div class="library-actions">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="outlined"
              size="medium"
              label="Volver al resumen"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
            ></strata-button>
          </div>
        </header>

        <div class="library-toolbar">
          <strata-search-field
            label="Buscar fuentes"
            placeholder="Título, tipo…"
            value={sourcesSearch}
            onstrata-input={onSourcesSearchChange}
          ></strata-search-field>
          <strata-select
            label="Estado"
            value={sourcesStatusFilter}
            options={sourceStatusOptions}
            onstrata-change={onSourcesStatusChange}
          ></strata-select>
        </div>

        <div class="article-list">
          {#if filteredSources.length === 0}
            <strata-empty-state variant="compact">
              <h3 slot="title">No se encontraron fuentes</h3>
              <p>Prueba ajustar los filtros de búsqueda o estado.</p>
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <strata-button
                slot="actions"
                variant="outlined"
                size="small"
                label="Limpiar filtros"
                onclick={clearSourcesFilters}
              ></strata-button>
            </strata-empty-state>
          {:else}
            {#each filteredSources as source}
              <article class="list-row article-row">
                <div class="list-index article-index">
                  {String(sources.indexOf(source) + 1).padStart(2, "0")}
                </div>
                <div class="list-main article-main">
                  <h3>{source.title}</h3>
                  <p>{source.kind} <span>·</span> {source.reference}</p>
                </div>
                <div class="list-badge">
                  <strata-badge tone={statusTone(source.status)}>
                    {source.status}
                  </strata-badge>
                </div>
                <span class="list-date article-date">{source.reference}</span>
                <div class="list-action">
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <!-- svelte-ignore a11y_no_static_element_interactions -->
                  <strata-button
                    variant="text"
                    size="small"
                    label="Ver detalle"
                    aria-label={`Ver detalle de ${source.title}`}
                    onclick={() => openSourceDetail(source)}
                  >
                    Ver detalle
                  </strata-button>
                </div>
              </article>
            {/each}
          {/if}
        </div>
      </section>
    {:else if currentView === "audit"}
      <section id="workspace-activity" class="workspace-panel audit-section" aria-labelledby="audit-heading">
        <header class="library-header" id="audit-heading">
          <div>
            <span class="eyebrow">ESPACIO DE TRABAJO / AUDITORÍA</span>
            <h1>Registro de actividad</h1>
            <p>Consulta los acontecimientos registrados en el espacio.</p>
          </div>
          <div class="library-actions">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="outlined"
              size="medium"
              label="Volver al resumen"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
            ></strata-button>
          </div>
        </header>

        <div class="library-toolbar">
          <strata-search-field
            label="Buscar actividad"
            placeholder="Usuario, acción, elemento…"
            value={auditSearch}
            onstrata-input={onAuditSearchChange}
          ></strata-search-field>
          <strata-select
            label="Usuario"
            value={auditUserFilter}
            options={["todos", ...auditUsers]}
            onstrata-change={onAuditUserChange}
          ></strata-select>
          <strata-select
            label="Acción"
            value={auditActionFilter}
            options={["todos", ...auditActions]}
            onstrata-change={onAuditActionChange}
          ></strata-select>
        </div>

        <div class="audit-list">
          {#if filteredAudit.length === 0}
            <strata-empty-state variant="compact">
              <h3 slot="title">Sin actividad registrada</h3>
              <p>No se encontraron eventos con los filtros aplicados.</p>
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <strata-button
                slot="actions"
                variant="outlined"
                size="small"
                label="Limpiar filtros"
                onclick={clearAuditFilters}
              ></strata-button>
            </strata-empty-state>
          {:else}
            <table class="audit-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Elemento</th>
                  <th>Tipo</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                </tr>
              </thead>
              <tbody>
                {#each filteredAudit as event}
                  <tr>
                    <td>{event.user}</td>
                    <td>{event.action}</td>
                    <td>{event.element}</td>
                    <td>{event.elementType}</td>
                    <td>{event.date}</td>
                    <td>{event.time}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          {/if}
        </div>
      </section>
    {:else if currentView === "settings"}
      <section id="workspace-settings" class="workspace-panel settings-section" aria-labelledby="settings-heading">
        <header class="library-header" id="settings-heading">
          <div>
            <span class="eyebrow">ESPACIO DE TRABAJO / CONFIGURACIÓN</span>
            <h1>Preferencias del espacio</h1>
            <p>Administra la configuración general del espacio de conocimiento.</p>
          </div>
          <div class="library-actions">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-button
              variant="outlined"
              size="medium"
              label="Volver al resumen"
              onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
            ></strata-button>
          </div>
        </header>

        <div class="settings-grid">
          <section class="settings-card">
            <h3>Información general</h3>
            <p class="settings-description">
              Nombre y descripción del espacio de trabajo.
            </p>
            <div class="settings-field">
              <strata-text-field
                label="Nombre del espacio"
                value="MamayaWiki · Knowledge Workspace"
                readonly
              ></strata-text-field>
            </div>
            <div class="settings-field">
              <strata-textarea
                label="Descripción"
                value="Espacio editorial para la gestión de conocimiento, documentación y fuentes de referencia."
                readonly
                rows={3}
              ></strata-textarea>
            </div>
          </section>

          <section class="settings-card">
            <h3>Preferencias editoriales</h3>
            <p class="settings-description">
              Configura el flujo de revisión y publicación.
            </p>
            <div class="settings-field">
              <strata-select
                label="Estado predeterminado de nuevos artículos"
                options={["Borrador", "En revisión"]}
              ></strata-select>
            </div>
            <div class="settings-field">
              <strata-checkbox
                checked
                label="Habilitar revisión obligatoria"
              ></strata-checkbox>
            </div>
            <div class="settings-field">
              <strata-select
                label="Umbral de comentarios para revisión"
                options={["3", "5", "10"]}
              ></strata-select>
            </div>
          </section>

          <section class="settings-card">
            <h3>Preferencias de visualización</h3>
            <p class="settings-description">
              Ajusta cómo se presenta la información en el espacio.
            </p>
            <div class="settings-field">
              <strata-select
                label="Tema"
                options={["Claro", "Oscuro", "Sistema"]}
              ></strata-select>
            </div>
            <div class="settings-field">
              <strata-select
                label="Densidad de contenido"
                options={["Cómoda", "Compacta"]}
              ></strata-select>
            </div>
            <div class="settings-field">
              <strata-checkbox
                checked
                label="Activar fechas relativas"
              ></strata-checkbox>
            </div>
          </section>

          <section class="settings-card">
            <h3>Miembros y permisos</h3>
            <p class="settings-description">
              Gestiona el acceso al espacio de trabajo.
            </p>
            <div class="settings-field">
              <span class="settings-label">Miembros actuales</span>
              <div class="settings-member-list">
                {#each authors as author}
                  <div class="settings-member">
                    <strata-avatar
                      label={author.name}
                      initials={author.initials}
                      size="small"
                    ></strata-avatar>
                    <span>{author.name}</span>
                    <span class="settings-member-role">{author.role}</span>
                  </div>
                {/each}
              </div>
            </div>
          </section>
        </div>

        <div class="settings-actions">
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <strata-button
            variant="outlined"
            size="medium"
            label="Restablecer valores predeterminados"
          ></strata-button>
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <strata-button
            variant="filled"
            size="medium"
            label="Guardar cambios"
          ></strata-button>
        </div>
      </section>
    {/if}

    <footer class="workspace-footer">
      <p class="synthetic-note">
        Demostración con datos sintéticos deterministas. No representa registros operativos reales.
      </p>
      <span class="mono-meta">MAMAYAWIKI · KNOWLEDGE WORKSPACE</span>
    </footer>
  </main>

  <strata-modal
    open={modalOpen}
    title={modalTitle}
    show-close
    onmodal-before-close={closeModal}
  >
    {#if modalKind === "article"}
      <article class="detail-panel" aria-labelledby="modal-detail-summary">
        <div class="detail-meta">
          <span class="detail-label">Categoría</span>
          <span class="detail-value">{modalItem.category}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Autor</span>
          <span class="detail-value">
            {authorOf(modalItem)?.name ?? "—"}
          </span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado</span>
          <strata-badge tone={statusTone(modalItem.status)}>
            {modalItem.status}
          </strata-badge>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Lectura</span>
          <span class="detail-value">{modalItem.readingMinutes} min</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Palabras</span>
          <span class="detail-value">
            {modalItem.wordCount.toLocaleString("es-ES")}
          </span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Actualizado</span>
          <span class="detail-value">{modalItem.updatedAt}</span>
        </div>
        <div class="detail-summary" id="modal-detail-summary">
          <span class="detail-label">Resumen</span>
          <p>{modalItem.summary}</p>
        </div>
        {#each modalItem.sections as section}
          <div class="detail-section">
            <h4>{section.heading}</h4>
            {#each section.paragraphs as paragraph}
              <p>{paragraph}</p>
            {/each}
          </div>
        {/each}
      </article>
    {:else if modalKind === "proposal"}
      <article class="detail-panel" aria-labelledby="modal-detail-summary">
        <div class="detail-meta">
          <span class="detail-label">Categoría</span>
          <span class="detail-value">{modalItem.category}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Autor</span>
          <span class="detail-value">{modalItem.author.name}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado</span>
          <strata-badge tone={proposalStateTone(modalItem.state)}>
            {modalItem.state}
          </strata-badge>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Prioridad</span>
          <span class="detail-value">{modalItem.priority}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Comentarios</span>
          <span class="detail-value">{modalItem.comments}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Enviado</span>
          <span class="detail-value">{modalItem.submittedAt}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Actualizado</span>
          <span class="detail-value">{modalItem.updatedAt}</span>
        </div>
        <div class="detail-summary" id="modal-detail-summary">
          <span class="detail-label">Resumen</span>
          <p>{modalItem.summary}</p>
        </div>
      </article>
    {:else if modalKind === "asset"}
      <article class="detail-panel" aria-labelledby="modal-detail-summary">
        <div class="detail-meta">
          <span class="detail-label">Tipo</span>
          <span class="detail-value">{modalItem.asset.type}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Tamaño</span>
          <span class="detail-value">{modalItem.asset.size}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Referencia</span>
          <span class="detail-value">{modalItem.asset.reference}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Fuente</span>
          <span class="detail-value">{modalItem.source?.title ?? "—"}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado fuente</span>
          {#if modalItem.source}
            <strata-badge tone={statusTone(modalItem.source.status)}>
              {modalItem.source.status}
            </strata-badge>
          {:else}
            <span>—</span>
          {/if}
        </div>
        <div class="detail-meta">
          <span class="detail-label">Actualizado</span>
          <span class="detail-value">{modalItem.asset.updatedAt}</span>
        </div>
      </article>
    {:else if modalKind === "source"}
      <article class="detail-panel" aria-labelledby="modal-detail-summary">
        <div class="detail-meta">
          <span class="detail-label">Tipo</span>
          <span class="detail-value">{modalItem.source.kind}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Referencia</span>
          <span class="detail-value">{modalItem.source.reference}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado</span>
          <strata-badge tone={statusTone(modalItem.source.status)}>
            {modalItem.source.status}
          </strata-badge>
        </div>
        <div class="detail-summary" id="modal-detail-summary">
          <span class="detail-label">Extracto</span>
          <p>{modalItem.source.excerpt}</p>
        </div>
        <div class="detail-section">
          <span class="detail-label">Activos relacionados</span>
          {#if modalItem.relatedAssets.length > 0}
            {#each modalItem.relatedAssets as a}
              <div class="related-item">▤ {a.name} ({a.type}, {a.size})</div>
            {/each}
          {:else}
            <span class="related-none">Ningún activo adjunto</span>
          {/if}
        </div>
      </article>
    {/if}

    <div slot="actions">
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <strata-button variant="outlined" size="small" label="Cerrar" onclick={closeModal}>
      </strata-button>
    </div>
  </strata-modal>
</strata-app-shell>

<style>
  /* ── Topbar ── */
  .workspace-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    padding: 0.8rem clamp(1rem, 3vw, 2.5rem);
    background: var(--strata-color-surface-page);
    border-bottom: 1px solid var(--strata-color-border-subtle);
    flex-wrap: wrap;
  }

  .workspace-brand,
  .workspace-profile {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-width: 0;
    color: inherit;
    text-decoration: none;
  }

  .workspace-brand strong,
  .workspace-profile strong {
    display: block;
    font-size: 0.82rem;
    font-weight: 650;
  }

  .workspace-brand small,
  .workspace-profile small {
    display: block;
    margin-top: 0.16rem;
    color: var(--strata-color-text-secondary);
    font-size: 0.7rem;
  }

  .brand-mark {
    display: grid;
    place-items: center;
    width: 2.15rem;
    height: 2.15rem;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-small);
    font: 700 1.15rem var(--strata-font-serif);
  }

  .workspace-top-actions {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
  }

  .workspace-top-actions strata-search-field {
    width: min(25rem, 42vw);
  }

  /* ── Sidebar ── */
  .workspace-nav {
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: 0;
  }

  .workspace-nav strata-menu {
    flex: 1;
  }

  .nav-caption,
  .eyebrow,
  .section-kicker,
  .metric-label,
  .mono-meta {
    color: var(--strata-color-text-secondary);
    font-family: var(--strata-font-mono);
    font-size: 0.64rem;
    letter-spacing: 0.075em;
    line-height: 1.45;
  }

  .nav-caption {
    display: block;
    padding: 0.7rem 0.7rem 0.35rem;
  }

  .nav-spaced {
    margin-top: 1rem;
  }

  .nav-count {
    display: inline-grid;
    min-width: 1.35rem;
    min-height: 1.35rem;
    place-items: center;
    padding: 0 0.3rem;
    border-radius: 999px;
    background: var(--strata-color-surface-raised);
    font-size: 0.7rem;
  }

  .workspace-profile {
    margin-top: auto;
    padding: 0.9rem 0.4rem 0;
    border-top: 1px solid var(--strata-color-border-subtle);
  }

  .profile-copy {
    min-width: 0;
  }

  .profile-copy strong,
  .profile-copy small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* ── Main content ── */
  .workspace-content {
    min-width: 0;
    padding: clamp(1rem, 2vw, 1.6rem);
    min-height: 0;
  }

  .workspace-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--strata-color-border-subtle);
    margin-bottom: 0;
    flex-wrap: wrap;
  }

  .library-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--strata-color-border-subtle);
    margin-bottom: 1rem;
    flex-wrap: wrap;
  }

  .eyebrow {
    display: block;
    margin-bottom: 0.65rem;
  }

  .workspace-heading h1,
  .library-header h1 {
    margin: 0;
    font: 500 clamp(1.8rem, 3cqi, 2.65rem) / 1.08 var(--strata-font-serif);
    letter-spacing: -0.035em;
    min-width: 0;
  }

  .workspace-heading p,
  .library-header p {
    max-width: 42rem;
    margin: 0.65rem 0 0;
    color: var(--strata-color-text-secondary);
    font: 1rem / 1.55 var(--strata-font-serif);
  }

  .heading-actions,
  .library-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
    flex-wrap: wrap;
  }

  /* ── Metrics ── */
  .workspace-metrics {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.8rem;
    margin: 1.25rem 0;
  }

  .metric-card,
  .workspace-panel {
    min-width: 0;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-medium);
    background: var(--strata-color-surface-page);
  }

  .metric-card {
    padding: 1rem 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .metric-label {
    color: var(--strata-color-text-secondary);
    font-family: var(--strata-font-mono);
    font-size: 0.64rem;
    letter-spacing: 0.075em;
    line-height: 1.45;
    white-space: normal;
  }

  .metric-value {
    margin: 0;
    font: 500 2.15rem / 1 var(--strata-font-serif);
    letter-spacing: -0.035em;
    overflow-wrap: break-word;
  }

  .metric-foot {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--strata-color-text-secondary);
    font-size: 0.74rem;
    margin-top: auto;
    flex-wrap: wrap;
  }

  .metric-description {
    white-space: normal;
    overflow-wrap: break-word;
  }

  /* ── Primary grid ── */
  .workspace-primary-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(17rem, 0.85fr);
    gap: 0.8rem;
    align-items: stretch;
    margin-top: 0.8rem;
  }

  .workspace-panel {
    padding: 1.15rem 1.2rem;
    display: flex;
    flex-direction: column;
  }

  .featured-panel {
    align-items: flex-start;
  }

  .featured-topline {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    margin-top: 0.85rem;
  }

  .featured-panel h2 {
    max-width: 42rem;
    margin: 0.75rem 0 0.45rem;
    font: 500 clamp(1.45rem, 2.2cqi, 2rem) / 1.16 var(--strata-font-serif);
    letter-spacing: -0.02em;
  }

  .featured-summary {
    max-width: 42rem;
    margin: 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.88rem;
    line-height: 1.65;
  }

  .featured-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.8rem;
    width: 100%;
    margin-top: auto;
    padding-top: 1.3rem;
  }

  .author-line {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--strata-color-text-secondary);
    font-size: 0.73rem;
  }

  .meta-divider {
    color: var(--strata-color-border-strong);
  }

  .review-panel {
    display: flex;
    flex-direction: column;
  }

  .panel-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.8rem;
    flex-wrap: wrap;
  }

  .panel-title-row h2 {
    margin: 0.3rem 0 0;
    font: 500 1.35rem / 1.2 var(--strata-font-serif);
    letter-spacing: -0.015em;
  }

  .section-description {
    margin: 0.4rem 0 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.78rem;
    line-height: 1.5;
  }

  .review-item {
    padding: 0.85rem 0;
    border-bottom: 1px solid var(--strata-color-border-subtle);
  }

  .review-item:last-of-type {
    border-bottom: 0;
  }

  .review-item-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .review-item h3 {
    margin: 0.5rem 0 0.25rem;
    font-size: 0.82rem;
    line-height: 1.4;
    font-weight: 620;
  }

  .review-item p {
    margin: 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.72rem;
  }

  .text-link {
    display: inline-flex;
    gap: 0.45rem;
    margin-top: auto;
    padding-top: 0.7rem;
    color: var(--strata-color-text-primary);
    font-size: 0.78rem;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }

  .content-panel,
  .activity-panel {
    margin-top: 0.8rem;
  }

  /* ── Article rows ── */
  .article-list {
    margin-top: 0.85rem;
    border-top: 1px solid var(--strata-color-border-subtle);
    display: flex;
    flex-direction: column;
  }

  /* Patrón compartido de filas de lista. Se aplica a artículos, propuestas,
     activos y fuentes. Cada registro distingue: identificador, título,
     metadatos, estado (badge), fecha y acción principal.
     Se usa flexbox (no grid) para que el título (flex: 1 + min-width: 0)
     reciba el espacio flexible y las columnas de ancho intrínseco
     (badge, fecha, acción) nunca se compriman ni se expandan desproporcionadamente. */
  .list-row,
  .article-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--strata-color-border-subtle);
    transition: background var(--strata-motion-fast) var(--strata-ease-standard);
  }

  .list-row:last-child,
  .article-row:last-child {
    border-bottom: 0;
  }

  .list-row:hover,
  .article-row:hover {
    background: var(--strata-color-surface-hover);
  }

  .list-index,
  .article-index {
    flex-shrink: 0;
    color: var(--strata-color-text-secondary);
    font: 0.68rem var(--strata-font-mono);
    white-space: nowrap;
  }

  .list-main,
  .article-main {
    flex: 1;
    min-width: 0;
  }

  .list-main h3,
  .article-main h3 {
    margin: 0;
    font-size: 0.82rem;
    font-weight: 600;
    line-height: 1.4;
    /* Los títulos envuelven por palabras, nunca se fragmentan letra a letra. */
    overflow-wrap: break-word;
  }

  .list-main p,
  .article-main p {
    margin: 0.2rem 0 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.7rem;
    overflow-wrap: break-word;
  }

  .list-main p span,
  .article-main p span,
  .compact-row p span {
    padding: 0 0.2rem;
  }

  .list-date,
  .article-date,
  .asset-date {
    flex-shrink: 0;
    color: var(--strata-color-text-secondary);
    font: 0.65rem var(--strata-font-mono);
    white-space: nowrap;
  }

  /* El badge/estado conserva su ancho intrínseco y nunca se comprime sobre
     el título. */
  .list-badge {
    flex-shrink: 0;
  }

  /* La acción principal conserva su ancho y no se encoge. */
  .list-action {
    flex-shrink: 0;
  }

  .list-action strata-button {
    width: auto;
  }

  /* ── Secondary grid ── */
  .workspace-secondary-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.8rem;
    margin-top: 0.8rem;
  }

  .compact-list {
    margin-top: 0.65rem;
  }

  .compact-row {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
    padding: 0.7rem 0;
    border-top: 1px solid var(--strata-color-border-subtle);
  }

  .resource-mark {
    display: grid;
    width: 1.8rem;
    height: 1.8rem;
    flex: 0 0 auto;
    place-items: center;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-small);
    color: var(--strata-color-text-secondary);
    font-size: 0.9rem;
  }

  .compact-row > div {
    flex: 1;
    min-width: 0;
  }

  .compact-row h3 {
    margin: 0;
    font-size: 0.76rem;
    font-weight: 600;
    line-height: 1.4;
  }

  .compact-row p {
    margin: 0.18rem 0 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.68rem;
  }

  /* ── Activity ── */
  .activity-list {
    list-style: none;
    margin: 0.8rem 0 0;
    padding: 0;
  }

  .activity-item {
    display: grid;
    grid-template-columns: 0.55rem minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 0.75rem;
    padding: 0.75rem 0;
    border-top: 1px solid var(--strata-color-border-subtle);
  }

  .activity-marker {
    width: 0.42rem;
    height: 0.42rem;
    margin-top: 0.25rem;
    border-radius: 50%;
    background: var(--strata-color-text-secondary);
  }

  .activity-copy {
    font-size: 0.78rem;
    line-height: 1.5;
  }

  /* ── Footer ── */
  .workspace-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-top: 1rem;
    padding-top: 0.8rem;
    border-top: 1px solid var(--strata-color-border-subtle);
    flex-wrap: wrap;
  }

  .synthetic-note {
    margin: 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.68rem;
  }

  /* ── Library toolbar ── */
  .library-toolbar {
    display: flex;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
    flex-wrap: nowrap;
    /* Los controles se alinean por su base: el campo de búsqueda (sin etiqueta
       visible) termina en la misma línea horizontal que los selectores, que sí
       tienen etiqueta arriba. nowrap garantiza que nunca se envuelven a otra
       fila. */
    align-items: end;
  }

  .library-toolbar strata-search-field {
    flex: 1;
    min-width: 12rem;
    display: block;
  }

  .library-toolbar strata-select {
    flex: 1;
    min-width: 11rem;
    display: block;
  }

  /* ── Audit table ── */
  .audit-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.78rem;
  }

  .audit-table th {
    text-align: left;
    padding: 0.6rem 0.4rem;
    color: var(--strata-color-text-secondary);
    font-family: var(--strata-font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.05em;
    border-bottom: 1px solid var(--strata-color-border-subtle);
  }

  .audit-table td {
    padding: 0.6rem 0.4rem;
    border-bottom: 1px solid var(--strata-color-border-subtle);
    color: var(--strata-color-text-primary);
  }

  .audit-table tbody tr:hover {
    background: var(--strata-color-surface-hover);
  }

  /* ── Settings ── */
  .settings-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.8rem;
    margin-top: 1rem;
  }

  .settings-card {
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-medium);
    background: var(--strata-color-surface-page);
    padding: 1.15rem 1.2rem;
    display: flex;
    flex-direction: column;
  }

  .settings-card h3 {
    margin: 0 0 0.75rem;
    font: 500 1.15rem / 1.2 var(--strata-font-serif);
    letter-spacing: -0.015em;
  }

  .settings-description {
    margin: 0 0 1rem;
    color: var(--strata-color-text-secondary);
    font-size: 0.78rem;
    line-height: 1.5;
  }

  .settings-field {
    margin-bottom: 0.85rem;
  }

  .settings-member-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .settings-member {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.5rem;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-small);
  }

  .settings-member-role {
    color: var(--strata-color-text-secondary);
    font-family: var(--strata-font-mono);
    font-size: 0.68rem;
  }

  .settings-actions {
    display: flex;
    gap: 0.75rem;
    margin-top: 1.5rem;
    flex-wrap: wrap;
  }

  /* ── Detail modal content ── */
  .detail-panel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .detail-meta {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.78rem;
    color: var(--strata-color-text-primary);
  }

  .detail-label {
    color: var(--strata-color-text-secondary);
    font-family: var(--strata-font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.05em;
    white-space: nowrap;
    min-width: 9rem;
  }

  .detail-value {
    color: var(--strata-color-text-primary);
  }

  .detail-summary {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .detail-summary .detail-label {
    align-self: start;
  }

  .detail-summary p {
    margin: 0;
    color: var(--strata-color-text-secondary);
    line-height: 1.6;
  }

  .detail-section {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--strata-color-border-subtle);
  }

  .detail-section h4 {
    margin: 0;
    font: 500 0.9rem / 1.2 var(--strata-font-serif);
    color: var(--strata-color-text-primary);
  }

  .detail-section p {
    margin: 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.78rem;
    line-height: 1.6;
  }

  .related-item {
    color: var(--strata-color-text-secondary);
    font-size: 0.78rem;
    font-family: var(--strata-font-mono);
  }

  .related-none {
    color: var(--strata-color-text-disabled);
    font-size: 0.78rem;
    font-style: italic;
  }

  /* ── Responsive ──
     All breakpoints are container queries on `strata-app-shell` — the same
     container that switches the sidebar rail into the drawer — so the
     scenario adapts to its real inline size (embedded previews, simulated
     catalog viewports and real windows behave identically). The thresholds
     mirror the previous viewport media queries: 64rem ≈ 1024px,
     48rem ≈ 768px, 40rem ≈ 640px (compact mobile shell) and
     26.25rem ≈ 420px (single-column rows). */
  @container strata-app-shell (width < 64rem) {
    .workspace-primary-grid {
      grid-template-columns: 1fr;
    }
    .workspace-secondary-grid {
      grid-template-columns: 1fr;
    }
    .workspace-metrics {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .settings-grid {
      grid-template-columns: 1fr;
    }
  }

  @container strata-app-shell (width < 48rem) {
    .workspace-content {
      padding: 0.5rem;
    }

    .library-toolbar {
      flex-direction: column;
      align-items: stretch;
      width: 100%;
      gap: 0.6rem;
    }

    .library-toolbar strata-search-field {
      flex: 0 0 100%;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      display: block;
    }

    .library-toolbar strata-select {
      flex: 0 0 100%;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      display: block;
    }

    /* Cabecera en dos filas: marca + acciones en la primera, buscador a
       ancho completo en la segunda. `.workspace-top-actions` colapsa con
       display:contents para que el botón de ayuda comparta la primera fila
       y el campo de búsqueda ocupe la segunda sin crear una tercera. */
    .workspace-topbar {
      gap: 0.5rem 0.75rem;
      padding: 0.65rem 0.75rem;
    }

    .workspace-top-actions {
      display: contents;
    }

    .workspace-top-actions strata-button {
      order: 2;
    }

    .workspace-top-actions strata-search-field {
      order: 3;
      flex: 0 0 100%;
      width: 100%;
      min-width: 0;
    }

    /* En tablet, las filas de lista reducen columnas: el índice se estrecha,
       el badge y la fecha conservan su ancho intrínseco y el título cede
       espacio de forma controlada. */
    .list-row,
    .article-row {
      gap: 0.6rem;
      padding: 0.6rem 0;
    }

    .article-date {
      display: none;
    }

    .list-index,
    .article-index {
      font-size: 0.62rem;
    }

    .heading-actions,
    .library-actions {
      flex-direction: column;
      align-items: stretch;
    }

    .heading-actions strata-button,
    .library-actions strata-button {
      width: 100%;
    }

    .workspace-footer {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.6rem;
      margin-top: 0.75rem;
      padding-top: 0.6rem;
    }

    .settings-grid {
      grid-template-columns: 1fr;
      gap: 0.6rem;
    }

    .audit-table {
      font-size: 0.7rem;
    }

    .audit-table th,
    .audit-table td {
      padding: 0.5rem 0.35rem;
    }
  }

  @container strata-app-shell (width < 40rem) {
    /* El shell ya aporta el padding lateral del panel (clamp 16–32px por
       container query units); el contenido no debe sumarle otro. */
    .workspace-content {
      padding: 0;
    }

    .workspace-brand small {
      display: none;
    }

    .workspace-heading {
      padding-bottom: 0.9rem;
    }

    .workspace-heading h1,
    .library-header h1 {
      font-size: clamp(1.4rem, 6.5cqi, 1.9rem);
    }

    .library-header {
      padding-bottom: 0.75rem;
      margin-bottom: 0.75rem;
    }

    .workspace-panel {
      padding: 0.85rem 1rem;
    }

    .workspace-metrics {
      gap: 0.6rem;
      margin: 0.9rem 0;
    }

    .metric-card {
      padding: 0.75rem 0.85rem;
      gap: 0.35rem;
    }

    .metric-value {
      font-size: 1.6rem;
    }

    .workspace-primary-grid,
    .workspace-secondary-grid {
      gap: 0.6rem;
      margin-top: 0.6rem;
    }

    .content-panel,
    .activity-panel {
      margin-top: 0.6rem;
    }

    .panel-title-row {
      margin-bottom: 0.6rem;
    }

    .panel-title-row h2 {
      font-size: 1.15rem;
    }

    .section-description {
      font-size: 0.74rem;
    }

    .featured-footer {
      padding-top: 0.9rem;
    }

    .article-list {
      margin-top: 0.6rem;
    }

    .compact-list {
      margin-top: 0.5rem;
    }

    .review-item {
      padding: 0.65rem 0;
    }

    .review-item h3 {
      font-size: 0.85rem;
    }

    .compact-row {
      padding: 0.55rem 0;
    }

    .activity-list {
      margin-top: 0.6rem;
    }

    .activity-item {
      padding: 0.55rem 0;
    }

    .settings-card {
      padding: 0.9rem 1rem;
    }

    .settings-actions {
      margin-top: 0.9rem;
    }
  }

  @container strata-app-shell (width < 26.25rem) {
    /* En móvil, cada fila se transforma en una composición vertical:
       1. Título, 2. Descripción, 3. Estado, 4. Metadatos, 5. Acción.
       No se comprime la fila de escritorio para hacerla caber en móvil. */
    .list-row,
    .article-row {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.5rem;
      padding: 0.75rem 0;
    }

    .list-index,
    .article-index {
      order: 1;
      align-self: flex-start;
      font-size: 0.62rem;
    }

    .list-main,
    .article-main {
      order: 2;
      min-width: 0;
      width: 100%;
    }

    .list-main h3,
    .article-main h3 {
      font-size: 0.9rem;
    }

    .list-badge {
      order: 3;
      align-self: flex-start;
    }

    .list-date,
    .article-date,
    .asset-date {
      order: 4;
      align-self: flex-start;
      white-space: normal;
    }

    .list-action {
      order: 5;
      width: 100%;
    }

    .list-action strata-button {
      width: 100%;
    }

    .article-index {
      display: block;
    }

    .settings-grid {
      grid-template-columns: 1fr;
    }

    .audit-list {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    .audit-table {
      min-width: 600px;
    }

    .workspace-primary-grid {
      grid-template-columns: 1fr;
    }

    .workspace-secondary-grid {
      grid-template-columns: 1fr;
    }
  }

</style>
