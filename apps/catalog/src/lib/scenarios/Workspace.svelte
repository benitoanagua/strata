<script lang="ts">
  import { workspace } from "../demo-data";
  import {
    createProposals,
    createAuditEvents,
  } from "../demo-data";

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

  // ── Navigation state ──
  let currentView: string = "overview";
  let sidebarOpen = false;

  const isView = (view: string) => currentView === view;
  const setView = (view: string) => {
    currentView = view;
    if (sidebarOpen) sidebarOpen = false;
  };

  // ── Library filters ──
  let librarySearch = "";
  let libraryStatusFilter = "todos";
  let libraryCategoryFilter = "todos";

  const libraryCategories = [
    ...new Set(articles.map((a) => a.category)),
  ].sort();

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

  const articleStatusOptions = ["todos", "Publicado", "En revisión", "Borrador"];

  // ── Assets filters ──
  let assetsSearch = "";
  let assetsTypeFilter = "todos";

  const assetTypes = [...new Set(assets.map((a) => a.type))].sort();

  const filteredAssets = assets.filter((asset) => {
    const matchSearch =
      assetsSearch === "" ||
      asset.name.toLowerCase().includes(assetsSearch.toLowerCase()) ||
      asset.type.toLowerCase().includes(assetsSearch.toLowerCase());
    const matchType =
      assetsTypeFilter === "todos" || asset.type === assetsTypeFilter;
    return matchSearch && matchType;
  });

  const assetTypeOptions = ["todos", ...assetTypes];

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
      proposalsStateFilter === "todos" ||
      proposal.state === proposalsStateFilter;
    return matchSearch && matchState;
  });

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

  // ── Detail modals ──
  let modalOpen = false;
  let modalTitle = "";
  let modalContent = "";

  function openArticleDetail(article: (typeof articles)[number]) {
    modalTitle = article.title;
    modalContent = `
      <div class="detail-panel">
        <div class="detail-meta">
          <span class="detail-label">Categoría</span>
          <span class="detail-value">${article.category}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Autor</span>
          <span class="detail-value">${featuredAuthor?.name ?? "—"}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado</span>
          <strata-badge tone="${statusTone(article.status)}">${article.status}</strata-badge>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Lectura</span>
          <span class="detail-value">${article.readingMinutes} min</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Palabras</span>
          <span class="detail-value">${article.wordCount.toLocaleString("es-ES")}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Actualizado</span>
          <span class="detail-value">${article.updatedAt}</span>
        </div>
        <div class="detail-summary">
          <span class="detail-label">Resumen</span>
          <p>${article.summary}</p>
        </div>
        ${article.sections.map((s) => `
          <div class="detail-section">
            <h4>${s.heading}</h4>
            ${s.paragraphs.map((p) => `<p>${p}</p>`).join("")}
          </div>
        `).join("")}
      </div>
    `;
    modalOpen = true;
  }

  function openProposalDetail(proposal: (typeof allProposals)[number]) {
    modalTitle = proposal.title;
    modalContent = `
      <div class="detail-panel">
        <div class="detail-meta">
          <span class="detail-label">Categoría</span>
          <span class="detail-value">${proposal.category}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Autor</span>
          <span class="detail-value">${proposal.author.name}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado</span>
          <strata-badge tone="${proposalStateTone(proposal.state)}">${proposal.state}</strata-badge>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Prioridad</span>
          <span class="detail-value">${proposal.priority}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Comentarios</span>
          <span class="detail-value">${proposal.comments}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Enviado</span>
          <span class="detail-value">${proposal.submittedAt}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Actualizado</span>
          <span class="detail-value">${proposal.updatedAt}</span>
        </div>
        <div class="detail-summary">
          <span class="detail-label">Resumen</span>
          <p>${proposal.summary}</p>
        </div>
      </div>
    `;
    modalOpen = true;
  }

  function openAssetDetail(asset: (typeof assets)[number]) {
    const source = sources.find((s) => s.reference === asset.reference);
    modalTitle = asset.name;
    modalContent = `
      <div class="detail-panel">
        <div class="detail-meta">
          <span class="detail-label">Tipo</span>
          <span class="detail-value">${asset.type}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Tamaño</span>
          <span class="detail-value">${asset.size}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Referencia</span>
          <span class="detail-value">${asset.reference}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Fuente</span>
          <span class="detail-value">${source?.title ?? "—"}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado fuente</span>
          ${source ? `<strata-badge tone="${statusTone(source.status)}">${source.status}</strata-badge>` : "<span>—</span>"}
        </div>
        <div class="detail-meta">
          <span class="detail-label">Actualizado</span>
          <span class="detail-value">${asset.updatedAt}</span>
        </div>
      </div>
    `;
    modalOpen = true;
  }

  function openSourceDetail(source: (typeof sources)[number]) {
    const relatedAssets = assets.filter((a) => a.reference === source.reference);
    const relatedArticles = articles.filter((a) => {
      // Articles don't have a direct source reference in the demo data model,
      // so we show sources that are conceptually related by kind
      return true;
    }).slice(0, 2);
    modalTitle = source.title;
    modalContent = `
      <div class="detail-panel">
        <div class="detail-meta">
          <span class="detail-label">Tipo</span>
          <span class="detail-value">${source.kind}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Referencia</span>
          <span class="detail-value">${source.reference}</span>
        </div>
        <div class="detail-meta">
          <span class="detail-label">Estado</span>
          <strata-badge tone="${statusTone(source.status)}">${source.status}</strata-badge>
        </div>
        <div class="detail-summary">
          <span class="detail-label">Extracto</span>
          <p>${source.excerpt}</p>
        </div>
        <div class="detail-section">
          <span class="detail-label">Activos relacionados</span>
          ${relatedAssets.length > 0
            ? relatedAssets.map((a) => `<div class='related-item'>▤ ${a.name} (${a.type}, ${a.size})</div>`).join("")
            : "<span class='related-none'>Ningún activo adjunto</span>"}
        </div>
      </div>
    `;
    modalOpen = true;
  }
</script>

<div class="workspace-demo">
  <strata-app-shell collapsible="auto" label="Navegación principal">
    <div slot="header" class="workspace-topbar">
      <a class="workspace-brand" href="#workspace-overview" onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }} aria-label="MamayaWiki, inicio">
        <span class="brand-mark">M</span>
        <span class="brand-copy"><strong>MamayaWiki</strong><small>Base de conocimiento</small></span>
      </a>
      <div class="workspace-top-actions">
        <strata-search-field placeholder="Buscar artículos, fuentes y activos" label="Búsqueda global"></strata-search-field>
        <strata-button variant="text" size="small" label="Ayuda"></strata-button>
      </div>
    </div>

    <div
      slot="sidebar"
      class={`workspace-nav ${sidebarOpen ? "open" : ""}`}
    >
      <strata-menu variant="plain" label="Secciones del espacio de trabajo">
        <span class="nav-caption">ESPACIO DE TRABAJO</span>
        <strata-menu-item
          href="#workspace-overview"
          selected={isView("overview")}
          onclick={(e: MouseEvent) => { e.preventDefault(); setView("overview"); }}
        >
          Resumen
        </strata-menu-item>
        <strata-menu-item
          href="#workspace-library"
          selected={isView("library")}
          onclick={(e: MouseEvent) => { e.preventDefault(); setView("library"); }}
        >
          Base de conocimiento
        </strata-menu-item>
        <strata-menu-item
          href="#workspace-review"
          selected={isView("proposals")}
          onclick={(e: MouseEvent) => { e.preventDefault(); setView("proposals"); }}
        >
          Propuestas
          <span class="nav-count">{totalProposals}</span>
        </strata-menu-item>
        <strata-menu-item
          href="#workspace-assets"
          selected={isView("assets")}
          onclick={(e: MouseEvent) => { e.preventDefault(); setView("assets"); }}
        >
          Biblioteca de activos
        </strata-menu-item>
        <strata-menu-item
          href="#workspace-sources"
          selected={isView("sources")}
          onclick={(e: MouseEvent) => { e.preventDefault(); setView("sources"); }}
        >
          Fuentes y procedencia
        </strata-menu-item>
        <span class="nav-caption nav-spaced">ADMINISTRACIÓN</span>
        <strata-menu-item
          href="#workspace-activity"
          selected={isView("audit")}
          onclick={(e: MouseEvent) => { e.preventDefault(); setView("audit"); }}
        >
          Auditoría
        </strata-menu-item>
        <strata-menu-item
          href="#workspace-settings"
          selected={isView("settings")}
          onclick={(e: MouseEvent) => { e.preventDefault(); setView("settings"); }}
        >
          Configuración
        </strata-menu-item>
      </strata-menu>
      <div class="workspace-profile">
        <strata-avatar label={authors[0].name} initials={authors[0].initials} size="medium"></strata-avatar>
        <span class="profile-copy"><strong>{authors[0].name}</strong><small>{authors[0].role}</small></span>
      </div>
    </div>

    <main class="workspace-content">
      {#if currentView === "overview"}
        <section id="workspace-overview" class="workspace-panel overview-section" aria-labelledby="overview-heading">
          <header class="workspace-heading" id="overview-heading">
            <div>
              <span class="eyebrow">ESPACIO DE TRABAJO / RESUMEN</span>
              <h1>Centro de conocimiento</h1>
              <p>Actividad editorial, documentación y fuentes de referencia en un solo espacio.</p>
            </div>
            <div class="heading-actions">
              <strata-badge tone="success">Espacio activo</strata-badge>
              <strata-button variant="filled" size="medium" label="Nuevo artículo" icon="carbon:add" onclick={() => setView("library")}></strata-button>
            </div>
          </header>

          <section class="workspace-metrics" aria-label="Indicadores del espacio">
            <article class="metric-card">
              <div class="metric-head">
                <span class="metric-label">ARTÍCULOS PUBLICADOS</span>
              </div>
              <div class="metric-value">{publishedCount}</div>
              <div class="metric-foot"><strata-badge tone="success">+8</strata-badge><span>este mes</span></div>
            </article>
            <article class="metric-card">
              <div class="metric-head">
                <span class="metric-label">EN REVISIÓN</span>
              </div>
              <div class="metric-value">{pending}</div>
              <div class="metric-foot"><strata-badge tone="warning">Atención</strata-badge><span>requieren validación editorial</span></div>
            </article>
            <article class="metric-card">
              <div class="metric-head">
                <span class="metric-label">FUENTES VERIFICADAS</span>
              </div>
              <div class="metric-value">{verifiedSources}</div>
              <div class="metric-foot"><strata-badge tone="success">Trazables</strata-badge><span>procedencia documentada</span></div>
            </article>
            <article class="metric-card">
              <div class="metric-head">
                <span class="metric-label">PROPUESTAS</span>
              </div>
              <div class="metric-value">{totalProposals}</div>
              <div class="metric-foot"><strata-badge tone="success">{approvedProposals}</strata-badge><span>aprobadas</span></div>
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
                  <strata-avatar label={featuredAuthor?.name ?? "Autor"} initials={featuredAuthor?.initials ?? "AU"} size="small"></strata-avatar>
                  <span>{featuredAuthor?.name}</span>
                  <span class="meta-divider">·</span>
                  <span>{featured.readingMinutes} min de lectura</span>
                </div>
                <strata-button variant="outlined" size="small" label="Leer artículo" onclick={() => openArticleDetail(featured)}></strata-button>
              </div>
            </section>

            <section class="workspace-panel review-panel" aria-labelledby="review-heading">
              <div class="panel-title-row">
                <div><span class="section-kicker">PENDIENTE DE ATENCIÓN</span><h2 id="review-heading">Cola de revisión</h2></div>
                <strata-badge tone="warning">{pending}</strata-badge>
              </div>
              {#each reviewQueue.slice(0, 3) as item}
                <article class="review-item">
                  <div class="review-item-top"><strata-badge tone={item.state === "Pendiente de revisión" ? "warning" : "info"}>{item.state}</strata-badge><span class="mono-meta">{item.comments} comentarios</span></div>
                  <h3>{item.article.title}</h3>
                  <p>{item.submittedBy.name} <span>·</span> {item.submittedAt}</p>
                </article>
              {/each}
              <a class="text-link" href="#workspace-review" onclick={(e: MouseEvent) => { e.preventDefault(); setView("proposals"); }}>Ver cola completa <span aria-hidden="true">→</span></a>
            </section>
          </div>

          <section class="workspace-panel content-panel" aria-labelledby="library-heading">
            <div class="panel-title-row">
              <div><span class="section-kicker">CONTENIDO EDITORIAL</span><h2 id="library-heading">Base de conocimiento</h2><p class="section-description">Artículos recientes y su estado de publicación.</p></div>
              <strata-button variant="text" size="small" label="Explorar artículos" onclick={() => setView("library")}></strata-button>
            </div>
            <div class="article-list">
              {#each articles.slice(0, 4) as article}
                <article class="article-row">
                  <div class="article-index">{String(articles.indexOf(article) + 1).padStart(2, "0")}</div>
                  <div class="article-main"><h3>{article.title}</h3><p>{article.category} <span>·</span> {article.wordCount.toLocaleString("es-ES")} palabras</p></div>
                  <strata-badge tone={statusTone(article.status)}>{article.status}</strata-badge>
                  <span class="article-date">{article.updatedAt}</span>
                </article>
              {/each}
            </div>
          </section>

          <div class="workspace-secondary-grid">
            <section class="workspace-panel" aria-labelledby="sources-heading">
              <div class="panel-title-row"><div><span class="section-kicker">DOCUMENTACIÓN</span><h2 id="sources-heading">Fuentes y procedencia</h2></div><span class="mono-meta">{sources.length} FUENTES</span></div>
              <div class="compact-list">
                {#each sources.slice(0, 3) as source}
                  <article class="compact-row">
                    <span class="resource-mark">↗</span>
                    <div><h3>{source.title}</h3><p>{source.kind} <span>·</span> {source.reference}</p></div>
                    <strata-badge tone={statusTone(source.status)}>{source.status}</strata-badge>
                  </article>
                {/each}
              </div>
              <a class="text-link" href="#workspace-sources" onclick={(e: MouseEvent) => { e.preventDefault(); setView("sources"); }}>Ver todas las fuentes <span aria-hidden="true">→</span></a>
            </section>

            <section class="workspace-panel" aria-labelledby="assets-heading">
              <div class="panel-title-row"><div><span class="section-kicker">RECURSOS DEL ESPACIO</span><h2 id="assets-heading">Biblioteca de activos</h2></div><span class="mono-meta">{assets.length} ACTIVOS</span></div>
              <div class="compact-list">
                {#each assets.slice(0, 3) as asset}
                  <article class="compact-row">
                    <span class="resource-mark">▤</span>
                    <div><h3>{asset.name}</h3><p>{asset.type} <span>·</span> {asset.size}</p></div>
                    <span class="asset-date">{asset.updatedAt}</span>
                  </article>
                {/each}
              </div>
              <a class="text-link" href="#workspace-assets" onclick={(e: MouseEvent) => { e.preventDefault(); setView("assets"); }}>Ver todos los activos <span aria-hidden="true">→</span></a>
            </section>
          </div>

          <section class="workspace-panel activity-panel" aria-labelledby="activity-heading">
            <div class="panel-title-row"><div><span class="section-kicker">TRAZABILIDAD</span><h2 id="activity-heading">Actividad reciente</h2><p class="section-description">Cambios y acciones registrados en el espacio de conocimiento.</p></div><strata-button variant="text" size="small" label="Ver auditoría" onclick={() => setView("audit")}></strata-button></div>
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
            <p class="synthetic-note">Demostración con datos sintéticos deterministas. No representa registros operativos reales.</p>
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
              <strata-button variant="outlined" size="small" label="Volver al resumen" onclick={() => setView("overview")}></strata-button>
              <strata-button variant="filled" size="medium" label="Nuevo artículo" icon="carbon:add"></strata-button>
            </div>
          </header>

          <div class="library-toolbar">
            <strata-search-field
              label="Buscar artículos"
              placeholder="Título, categoría…"
            ></strata-search-field>
            <strata-select
              label="Estado"
              options={articleStatusOptions}
            ></strata-select>
            <strata-select
              label="Categoría"
              options={["todos", ...libraryCategories]}
            ></strata-select>
          </div>

          <div class="article-list">
            {#if filteredArticles.length === 0}
              <strata-empty-state variant="compact">
                <h3 slot="title">No se encontraron artículos</h3>
                <p>Prueba ajustar los filtros de búsqueda o estado.</p>
                <strata-button slot="actions" variant="outlined" size="small" label="Limpiar filtros" onclick={() => { librarySearch = ""; libraryStatusFilter = "todos"; libraryCategoryFilter = "todos"; }}></strata-button>
              </strata-empty-state>
            {:else}
              {#each filteredArticles as article}
                <article class="article-row" onclick={() => openArticleDetail(article)}>
                  <div class="article-index">{String(articles.indexOf(article) + 1).padStart(2, "0")}</div>
                  <div class="article-main"><h3>{article.title}</h3><p>{article.category} <span>·</span> {article.wordCount.toLocaleString("es-ES")} palabras</p></div>
                  <strata-badge tone={statusTone(article.status)}>{article.status}</strata-badge>
                  <span class="article-date">{article.updatedAt}</span>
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
              <strata-button variant="outlined" size="small" label="Volver al resumen" onclick={() => setView("overview")}></strata-button>
            </div>
          </header>

          <div class="library-toolbar">
            <strata-search-field
              label="Buscar propuestas"
              placeholder="Título, categoría…"
            ></strata-search-field>
            <strata-select
              label="Estado"
              options={proposalStateOptions}
            ></strata-select>
          </div>

          <div class="article-list">
            {#if filteredProposals.length === 0}
              <strata-empty-state variant="compact">
                <h3 slot="title">No hay propuestas</h3>
                <p>No se encontraron propuestas con los filtros aplicados.</p>
                <strata-button slot="actions" variant="outlined" size="small" label="Limpiar filtros" onclick={() => { proposalsSearch = ""; proposalsStateFilter = "todos"; }}></strata-button>
              </strata-empty-state>
            {:else}
              {#each filteredProposals as proposal}
                <article class="article-row" onclick={() => openProposalDetail(proposal)}>
                  <div class="article-index">{String(allProposals.indexOf(proposal) + 1).padStart(2, "0")}</div>
                  <div class="article-main"><h3>{proposal.title}</h3><p>{proposal.category} <span>·</span> {proposal.comments} comentarios</p></div>
                  <strata-badge tone={proposalStateTone(proposal.state)}>{proposal.state}</strata-badge>
                  <span class="article-date">{proposal.updatedAt}</span>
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
              <strata-button variant="outlined" size="small" label="Volver al resumen" onclick={() => setView("overview")}></strata-button>
            </div>
          </header>

          <div class="library-toolbar">
            <strata-search-field
              label="Buscar activos"
              placeholder="Nombre, tipo…"
            ></strata-search-field>
            <strata-select
              label="Tipo"
              options={assetTypeOptions}
            ></strata-select>
          </div>

          <div class="article-list">
            {#if filteredAssets.length === 0}
              <strata-empty-state variant="compact">
                <h3 slot="title">No se encontraron activos</h3>
                <p>Prueba ajustar los filtros de búsqueda o tipo.</p>
                <strata-button slot="actions" variant="outlined" size="small" label="Limpiar filtros" onclick={() => { assetsSearch = ""; assetsTypeFilter = "todos"; }}></strata-button>
              </strata-empty-state>
            {:else}
              {#each filteredAssets as asset}
                <article class="article-row" onclick={() => openAssetDetail(asset)}>
                  <div class="article-index">{String(assets.indexOf(asset) + 1).padStart(2, "0")}</div>
                  <div class="article-main"><h3>{asset.name}</h3><p>{asset.type} <span>·</span> {asset.size}</p></div>
                  <span class="resource-mark">▤</span>
                  <span class="article-date">{asset.updatedAt}</span>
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
              <strata-button variant="outlined" size="small" label="Volver al resumen" onclick={() => setView("overview")}></strata-button>
            </div>
          </header>

          <div class="library-toolbar">
            <strata-search-field
              label="Buscar fuentes"
              placeholder="Título, tipo…"
            ></strata-search-field>
            <strata-select
              label="Estado"
              options={sourceStatusOptions}
            ></strata-select>
          </div>

          <div class="article-list">
            {#if filteredSources.length === 0}
              <strata-empty-state variant="compact">
                <h3 slot="title">No se encontraron fuentes</h3>
                <p>Prueba ajustar los filtros de búsqueda o estado.</p>
                <strata-button slot="actions" variant="outlined" size="small" label="Limpiar filtros" onclick={() => { sourcesSearch = ""; sourcesStatusFilter = "todos"; }}></strata-button>
              </strata-empty-state>
            {:else}
              {#each filteredSources as source}
                <article class="article-row" onclick={() => openSourceDetail(source)}>
                  <div class="article-index">{String(sources.indexOf(source) + 1).padStart(2, "0")}</div>
                  <div class="article-main"><h3>{source.title}</h3><p>{source.kind} <span>·</span> {source.reference}</p></div>
                  <strata-badge tone={statusTone(source.status)}>{source.status}</strata-badge>
                  <span class="article-date">{source.reference}</span>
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
              <strata-button variant="outlined" size="small" label="Volver al resumen" onclick={() => setView("overview")}></strata-button>
            </div>
          </header>

          <div class="library-toolbar">
            <strata-search-field
              label="Buscar actividad"
              placeholder="Usuario, acción, elemento…"
            ></strata-search-field>
            <strata-select
              label="Usuario"
              options={["todos", ...auditUsers]}
            ></strata-select>
            <strata-select
              label="Acción"
              options={["todos", ...auditActions]}
            ></strata-select>
          </div>

          <div class="audit-list">
            {#if filteredAudit.length === 0}
              <strata-empty-state variant="compact">
                <h3 slot="title">Sin actividad registrada</h3>
                <p>No se encontraron eventos con los filtros aplicados.</p>
                <strata-button slot="actions" variant="outlined" size="small" label="Limpiar filtros" onclick={() => { auditSearch = ""; auditUserFilter = "todos"; auditActionFilter = "todos"; }}></strata-button>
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
              <strata-button variant="outlined" size="small" label="Volver al resumen" onclick={() => setView("overview")}></strata-button>
            </div>
          </header>

          <div class="settings-grid">
            <section class="settings-card">
              <h3>Información general</h3>
              <p class="settings-description">Nombre y descripción del espacio de trabajo.</p>
              <div class="settings-field">
                <span class="settings-label">Nombre del espacio</span>
                <input type="text" class="settings-input" value="MamayaWiki · Knowledge Workspace" readonly />
              </div>
              <div class="settings-field">
                <span class="settings-label">Descripción</span>
                <textarea class="settings-input" readonly>Espacio editorial para la gestión de conocimiento, documentación y fuentes de referencia.</textarea>
              </div>
            </section>

            <section class="settings-card">
              <h3>Preferencias editoriales</h3>
              <p class="settings-description">Configura el flujo de revisión y publicación.</p>
              <div class="settings-field">
                <span class="settings-label">Estado predeterminado de nuevos artículos</span>
                <strata-select options={["Borrador", "En revisión"]}></strata-select>
              </div>
              <div class="settings-field">
                <span class="settings-label">Requerir revisión antes de publicar</span>
                <strata-checkbox checked label="Habilitar revisión obligatoria"></strata-checkbox>
              </div>
              <div class="settings-field">
                <span class="settings-label">Umbral de comentarios para revisión</span>
                <strata-select options={["3", "5", "10"]}></strata-select>
              </div>
            </section>

            <section class="settings-card">
              <h3>Preferencias de visualización</h3>
              <p class="settings-description">Ajusta cómo se presenta la información en el espacio.</p>
              <div class="settings-field">
                <span class="settings-label">Tema</span>
                <strata-select options={["Claro", "Oscuro", "Sistema"]}></strata-select>
              </div>
              <div class="settings-field">
                <span class="settings-label">Densidad de contenido</span>
                <strata-select options={["Cómoda", "Compacta"]}></strata-select>
              </div>
              <div class="settings-field">
                <span class="settings-label">Mostrar fechas relativas</span>
                <strata-checkbox checked label="Activar fechas relativas"></strata-checkbox>
              </div>
            </section>

            <section class="settings-card">
              <h3>Miembros y permisos</h3>
              <p class="settings-description">Gestiona el acceso al espacio de trabajo.</p>
              <div class="settings-field">
                <span class="settings-label">Miembros actuales</span>
                <div class="settings-member-list">
                  {#each authors as author}
                    <div class="settings-member">
                      <strata-avatar label={author.name} initials={author.initials} size="small"></strata-avatar>
                      <span>{author.name}</span>
                      <span class="settings-member-role">{author.role}</span>
                    </div>
                  {/each}
                </div>
              </div>
            </section>
          </div>

          <div class="settings-actions">
            <strata-button variant="outlined" size="small" label="Restablecer valores predeterminados"></strata-button>
            <strata-button variant="filled" size="medium" label="Guardar cambios"></strata-button>
          </div>
        </section>
      {/if}

      <footer class="workspace-footer">
        <p class="synthetic-note">Demostración con datos sintéticos deterministas. No representa registros operativos reales.</p>
        <span class="mono-meta">MAMAYAWIKI · KNOWLEDGE WORKSPACE</span>
      </footer>
    </main>

    <strata-modal
      open={modalOpen}
      title={modalTitle}
      show-close
      onmodal-before-close={() => { modalOpen = false; }}
    >
      <div class="modal-content">{@html modalContent}</div>
      <div slot="actions">
        <strata-button variant="outlined" size="small" label="Cerrar" role="button" onclick={() => { modalOpen = false; }} onkeydown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { modalOpen = false; } }}></strata-button>
      </div>
    </strata-modal>
  </strata-app-shell>
</div>

<style>
  .workspace-demo {
    color: var(--strata-color-text-primary);
    font-family: var(--strata-font-sans);
    background: var(--strata-color-surface-page);
    height: 100%;
    min-height: 0;
  }

  /* ── Topbar ── */
  .workspace-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    padding: 0.8rem clamp(1rem, 3vw, 2.5rem);
    background: var(--strata-color-surface-page);
    border-bottom: 1px solid var(--strata-color-border-subtle);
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
    min-height: calc(100vh - 5rem);
    padding: 1.25rem 0.85rem;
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
    container-type: inline-size;
    max-width: 82rem;
    margin: 0 auto;
    padding: clamp(1.2rem, 3vw, 2.6rem);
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
  }

  .library-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--strata-color-border-subtle);
    margin-bottom: 1rem;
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

  .metric-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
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

  .article-row {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) auto minmax(5.5rem, auto);
    align-items: center;
    gap: 0.8rem;
    padding: 0.8rem 0;
    border-bottom: 1px solid var(--strata-color-border-subtle);
    cursor: pointer;
    transition: background var(--strata-motion-fast) var(--strata-ease-standard);
  }

  .article-row:hover {
    background: var(--strata-color-surface-hover);
  }

  .article-row:last-child {
    border-bottom: 0;
  }

  .article-index {
    color: var(--strata-color-text-secondary);
    font: 0.68rem var(--strata-font-mono);
  }

  .article-main {
    min-width: 0;
  }

  .article-main h3 {
    margin: 0;
    font-size: 0.82rem;
    font-weight: 600;
    line-height: 1.4;
  }

  .article-main p {
    margin: 0.2rem 0 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.7rem;
  }

  .article-main p span,
  .compact-row p span {
    padding: 0 0.2rem;
  }

  .article-date,
  .asset-date {
    color: var(--strata-color-text-secondary);
    font: 0.65rem var(--strata-font-mono);
    white-space: nowrap;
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
    cursor: pointer;
  }

  .compact-row:hover {
    background: var(--strata-color-surface-hover);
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
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .library-toolbar strata-search-field {
    flex: 1;
    min-width: 14rem;
    display: block;
  }

  .library-toolbar strata-select {
    width: 14rem;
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

  .settings-label {
    display: block;
    margin-bottom: 0.35rem;
    color: var(--strata-color-text-secondary);
    font-family: var(--strata-font-mono);
    font-size: 0.64rem;
    letter-spacing: 0.075em;
  }

  .settings-input {
    width: 100%;
    min-width: 0;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-small);
    background: var(--strata-color-surface-page);
    color: var(--strata-color-text-primary);
    font: var(--strata-type-body-medium) var(--strata-font-sans);
    resize: vertical;
  }

  .settings-input:read-only {
    background: var(--strata-color-surface-subtle);
    color: var(--strata-color-text-secondary);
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
  }

  /* ── Detail modal content ── */
  .modal-content {
    font-family: var(--strata-font-sans);
  }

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

  /* ── Responsive ── */
  @media (max-width: 1024px) {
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

  @media (max-width: 768px) {
    .workspace-menu-toggle {
      display: flex;
    }

    .workspace-nav {
      position: fixed;
      inset: 0;
      z-index: 100;
      transform: translateX(100%);
      transition: transform 0.24s ease;
      width: 70vw;
      max-width: 280px;
      background: var(--strata-color-surface-page);
      border-right: none;
      border-bottom: none;
      box-shadow: var(--strata-shadow-popover);
    }

    .workspace-nav.open {
      transform: translateX(0);
    }

    .workspace-topbar {
      padding-left: 1rem;
      padding-right: 1rem;
    }

    .workspace-content {
      padding: 1rem;
    }

    .workspace-metrics {
      grid-template-columns: 1fr;
    }

    .library-toolbar {
      flex-direction: column;
    }

    .library-toolbar strata-search-field,
    .library-toolbar strata-select {
      width: 100%;
    }

    .article-row {
      grid-template-columns: 1.5rem minmax(0, 1fr) auto;
    }

    .article-date {
      display: none;
    }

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
      gap: 0.75rem;
    }

    .workspace-topbar {
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .workspace-top-actions {
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .workspace-top-actions strata-search-field {
      width: 100%;
    }
  }

  @media (max-width: 768px) {
    .workspace-content {
      padding: 1rem;
    }

    .workspace-metrics {
      grid-template-columns: 1fr;
    }

    .library-toolbar {
      flex-direction: column;
    }

    .library-toolbar strata-search-field,
    .library-toolbar strata-select {
      width: 100%;
    }

    .article-row {
      grid-template-columns: 1.5rem minmax(0, 1fr) auto;
    }

    .article-date {
      display: none;
    }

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
      gap: 0.75rem;
    }

    .settings-grid {
      grid-template-columns: 1fr;
    }

    .audit-table {
      font-size: 0.7rem;
    }

    .audit-table th,
    .audit-table td {
      padding: 0.5rem 0.35rem;
    }
  }

  @media (max-width: 420px) {
    .article-row {
      grid-template-columns: minmax(0, 1fr) auto;
    }

    .article-index {
      display: none;
    }

    .workspace-brand small {
      display: none;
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

    .workspace-metrics {
      grid-template-columns: 1fr;
    }

    .workspace-primary-grid {
      grid-template-columns: 1fr;
    }

    .workspace-secondary-grid {
      grid-template-columns: 1fr;
    }
  }
</style>