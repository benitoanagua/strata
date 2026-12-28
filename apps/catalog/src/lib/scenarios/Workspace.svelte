<script lang="ts">
  import { workspace } from "../demo-data";

  const {
    authors,
    articles,
    assets,
    sources,
    reviewQueue,
    recentActivity,
  } = workspace;

  const featured = articles[0];
  const pending = reviewQueue.length;
  const featuredAuthor = authors.find((author) => author.id === featured.authorId);
  const publishedCount = articles.filter((article) => article.status === "Publicado").length;
  const verifiedSources = sources.filter((source) => source.status === "Confirmada").length;
  const statusTone = (status: string) =>
    status === "Publicado" || status === "Confirmada"
      ? "success"
      : status === "En revisión" || status === "Provisional"
        ? "warning"
        : "neutral";
</script>

<div class="workspace-demo">
  <strata-app-shell collapsible="auto" label="Navegación principal">
    <div slot="header" class="workspace-topbar">
      <a class="workspace-brand" href="#/scenario/workspace" aria-label="MamayaWiki, inicio">
        <span class="brand-mark">M</span>
        <span class="brand-copy"><strong>MamayaWiki</strong><small>Base de conocimiento</small></span>
      </a>
      <div class="workspace-top-actions">
        <strata-search-field placeholder="Buscar artículos, fuentes y activos" label="Búsqueda global"></strata-search-field>
        <strata-button variant="text" size="small" label="Ayuda" href="#workspace-help"></strata-button>
      </div>
    </div>

    <div slot="sidebar" class="workspace-nav">
      <strata-menu variant="plain" label="Secciones del espacio de trabajo">
        <span class="nav-caption">ESPACIO DE TRABAJO</span>
        <strata-menu-item href="#workspace-overview" selected>Resumen</strata-menu-item>
        <strata-menu-item href="#workspace-library">Base de conocimiento</strata-menu-item>
        <strata-menu-item href="#workspace-review">Propuestas <span class="nav-count">{pending}</span></strata-menu-item>
        <strata-menu-item href="#workspace-assets">Biblioteca de activos</strata-menu-item>
        <strata-menu-item href="#workspace-sources">Fuentes y procedencia</strata-menu-item>
        <span class="nav-caption nav-spaced">ADMINISTRACIÓN</span>
        <strata-menu-item href="#workspace-activity">Auditoría</strata-menu-item>
        <strata-menu-item href="#workspace-settings">Configuración</strata-menu-item>
      </strata-menu>
      <div class="workspace-profile">
        <strata-avatar label={authors[0].name} initials={authors[0].initials} size="medium"></strata-avatar>
        <span class="profile-copy"><strong>{authors[0].name}</strong><small>{authors[0].role}</small></span>
      </div>
    </div>

    <main class="workspace-content" id="workspace-overview">
      <header class="workspace-heading">
        <div>
          <span class="eyebrow">ESPACIO DE TRABAJO / RESUMEN</span>
          <h1>Centro de conocimiento</h1>
          <p>Actividad editorial, documentación y fuentes de referencia en un solo espacio.</p>
        </div>
        <div class="heading-actions">
          <strata-badge tone="success">Espacio activo</strata-badge>
          <strata-button variant="filled" size="medium" label="Nuevo artículo" icon="carbon:add" href="#workspace-library"></strata-button>
        </div>
      </header>

      <section class="workspace-metrics" aria-label="Indicadores del espacio">
        <article class="metric-card">
          <span class="metric-label">ARTÍCULOS PUBLICADOS</span>
          <div class="metric-value">{128 + publishedCount - 3}</div>
          <div class="metric-foot"><strata-badge tone="success">+8</strata-badge><span>este mes</span></div>
        </article>
        <article class="metric-card">
          <span class="metric-label">EN REVISIÓN</span>
          <div class="metric-value">{pending}</div>
          <div class="metric-foot"><strata-badge tone="warning">Atención</strata-badge><span>requieren validación editorial</span></div>
        </article>
        <article class="metric-card">
          <span class="metric-label">FUENTES VERIFICADAS</span>
          <div class="metric-value">{46 + verifiedSources - 2}</div>
          <div class="metric-foot"><strata-badge tone="success">Trazables</strata-badge><span>procedencia documentada</span></div>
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
            <strata-button variant="outlined" size="small" label="Leer artículo" trailing-icon icon="carbon:arrow-up-right" href="#/scenario/wiki-article"></strata-button>
          </div>
        </section>

        <section class="workspace-panel review-panel" id="workspace-review" aria-labelledby="review-heading">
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
          <a class="text-link" href="#workspace-review">Ver cola completa <span aria-hidden="true">→</span></a>
        </section>
      </div>

      <section class="workspace-panel content-panel" id="workspace-library" aria-labelledby="library-heading">
        <div class="panel-title-row">
          <div><span class="section-kicker">CONTENIDO EDITORIAL</span><h2 id="library-heading">Base de conocimiento</h2><p class="section-description">Artículos recientes y su estado de publicación.</p></div>
          <strata-button variant="text" size="small" label="Explorar artículos" trailing-icon icon="carbon:arrow-right" href="#/scenario/wiki-article"></strata-button>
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
        <section class="workspace-panel" id="workspace-sources" aria-labelledby="sources-heading">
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
        </section>

        <section class="workspace-panel" id="workspace-assets" aria-labelledby="assets-heading">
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
        </section>
      </div>

      <section class="workspace-panel activity-panel" id="workspace-activity" aria-labelledby="activity-heading">
        <div class="panel-title-row"><div><span class="section-kicker">TRAZABILIDAD</span><h2 id="activity-heading">Actividad reciente</h2><p class="section-description">Cambios y acciones registrados en el espacio de conocimiento.</p></div><strata-button variant="text" size="small" label="Ver auditoría" href="#workspace-activity"></strata-button></div>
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
      <span id="workspace-settings" class="anchor-target" aria-hidden="true"></span>
      <span id="workspace-help" class="anchor-target" aria-hidden="true"></span>
    </main>
  </strata-app-shell>
</div>

<style>
  .workspace-demo {
    color: var(--strata-color-text-primary);
    font-family: var(--strata-font-sans);
    background: var(--strata-color-surface-page);
  }
  .workspace-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    padding: .8rem clamp(1rem, 3vw, 2.5rem);
    background: var(--strata-color-surface-page);
  }
  .workspace-brand, .workspace-profile {
    display: flex;
    align-items: center;
    gap: .7rem;
    min-width: 0;
    color: inherit;
    text-decoration: none;
  }
  .workspace-brand strong, .workspace-profile strong {
    display: block;
    font-size: .82rem;
    font-weight: 650;
  }
  .workspace-brand small, .workspace-profile small {
    display: block;
    margin-top: .16rem;
    color: var(--strata-color-text-secondary);
    font-size: .7rem;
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
    gap: .65rem;
    min-width: 0;
  }
  .workspace-top-actions strata-search-field { width: min(25rem, 42vw); }
  .workspace-nav {
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 5rem);
    padding: 1.25rem .85rem;
  }
  .workspace-nav strata-menu { flex: 1; }
  .nav-caption, .eyebrow, .section-kicker, .metric-label, .mono-meta {
    color: var(--strata-color-text-secondary);
    font-family: var(--strata-font-mono);
    font-size: .64rem;
    letter-spacing: .075em;
    line-height: 1.45;
  }
  .nav-caption { display: block; padding: .7rem .7rem .35rem; }
  .nav-spaced { margin-top: 1rem; }
  .nav-count {
    display: inline-grid;
    min-width: 1.35rem;
    min-height: 1.35rem;
    place-items: center;
    padding: 0 .3rem;
    border-radius: 999px;
    background: var(--strata-color-surface-raised);
    font-size: .7rem;
  }
  .workspace-profile {
    margin-top: auto;
    padding: .9rem .4rem 0;
    border-top: 1px solid var(--strata-color-border-subtle);
  }
  .profile-copy { min-width: 0; }
  .profile-copy strong, .profile-copy small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .workspace-content {
    container-type: inline-size;
    max-width: 82rem;
    margin: 0 auto;
    padding: clamp(1.2rem, 3vw, 2.6rem);
  }
  .workspace-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--strata-color-border-subtle);
  }
  .eyebrow { display: block; margin-bottom: .65rem; }
  .workspace-heading h1 {
    margin: 0;
    font: 500 clamp(1.8rem, 3cqi, 2.65rem)/1.08 var(--strata-font-serif);
    letter-spacing: -.035em;
  }
  .workspace-heading p {
    max-width: 42rem;
    margin: .65rem 0 0;
    color: var(--strata-color-text-secondary);
    font: 1rem/1.55 var(--strata-font-serif);
  }
  .heading-actions { display: flex; align-items: center; gap: .75rem; flex-shrink: 0; }
  .workspace-metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: .8rem;
    margin: 1.25rem 0;
  }
  .metric-card, .workspace-panel {
    min-width: 0;
    border: 1px solid var(--strata-color-border-subtle);
    border-radius: var(--strata-radius-medium);
    background: var(--strata-color-surface-page);
  }
  .metric-card { padding: 1rem 1.1rem; }
  .metric-label { display: block; }
  .metric-value {
    margin: .35rem 0 .55rem;
    font: 500 2.15rem/1 var(--strata-font-serif);
    letter-spacing: -.035em;
  }
  .metric-foot { display: flex; align-items: center; gap: .45rem; color: var(--strata-color-text-secondary); font-size: .74rem; }
  .workspace-primary-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(17rem, .85fr);
    gap: .8rem;
    align-items: stretch;
  }
  .workspace-panel { padding: 1.15rem 1.2rem; }
  .featured-panel { display: flex; flex-direction: column; align-items: flex-start; }
  .featured-topline { display: flex; align-items: center; gap: .65rem; margin-top: .85rem; }
  .featured-panel h2 {
    max-width: 42rem;
    margin: .75rem 0 .45rem;
    font: 500 clamp(1.45rem, 2.2cqi, 2rem)/1.16 var(--strata-font-serif);
    letter-spacing: -.02em;
  }
  .featured-summary { max-width: 42rem; margin: 0; color: var(--strata-color-text-secondary); font-size: .88rem; line-height: 1.65; }
  .featured-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: .8rem;
    width: 100%;
    margin-top: auto;
    padding-top: 1.3rem;
  }
  .author-line { display: flex; align-items: center; gap: .45rem; color: var(--strata-color-text-secondary); font-size: .73rem; }
  .meta-divider { color: var(--strata-color-border-strong); }
  .review-panel { display: flex; flex-direction: column; }
  .panel-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
  .panel-title-row h2 {
    margin: .3rem 0 0;
    font: 500 1.35rem/1.2 var(--strata-font-serif);
    letter-spacing: -.015em;
  }
  .section-description { margin: .4rem 0 0; color: var(--strata-color-text-secondary); font-size: .78rem; line-height: 1.5; }
  .review-item { padding: .85rem 0; border-bottom: 1px solid var(--strata-color-border-subtle); }
  .review-item:last-of-type { border-bottom: 0; }
  .review-item-top { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
  .review-item h3 { margin: .5rem 0 .25rem; font-size: .82rem; line-height: 1.4; font-weight: 620; }
  .review-item p { margin: 0; color: var(--strata-color-text-secondary); font-size: .72rem; }
  .text-link { display: inline-flex; gap: .45rem; margin-top: auto; padding-top: .7rem; color: var(--strata-color-text-primary); font-size: .78rem; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .content-panel, .activity-panel { margin-top: .8rem; }
  .article-list { margin-top: .85rem; border-top: 1px solid var(--strata-color-border-subtle); }
  .article-row {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) auto minmax(5.5rem, auto);
    align-items: center;
    gap: .8rem;
    padding: .8rem 0;
    border-bottom: 1px solid var(--strata-color-border-subtle);
  }
  .article-row:last-child { border-bottom: 0; }
  .article-index { color: var(--strata-color-text-secondary); font: .68rem var(--strata-font-mono); }
  .article-main { min-width: 0; }
  .article-main h3 { margin: 0; font-size: .82rem; font-weight: 600; line-height: 1.4; }
  .article-main p { margin: .2rem 0 0; color: var(--strata-color-text-secondary); font-size: .7rem; }
  .article-main p span, .compact-row p span { padding: 0 .2rem; }
  .article-date, .asset-date { color: var(--strata-color-text-secondary); font: .65rem var(--strata-font-mono); white-space: nowrap; }
  .workspace-secondary-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .8rem; margin-top: .8rem; }
  .compact-list { margin-top: .65rem; }
  .compact-row { display: flex; align-items: center; gap: .65rem; min-width: 0; padding: .7rem 0; border-top: 1px solid var(--strata-color-border-subtle); }
  .resource-mark { display: grid; width: 1.8rem; height: 1.8rem; flex: 0 0 auto; place-items: center; border: 1px solid var(--strata-color-border-subtle); border-radius: var(--strata-radius-small); color: var(--strata-color-text-secondary); font-size: .9rem; }
  .compact-row > div { flex: 1; min-width: 0; }
  .compact-row h3 { margin: 0; font-size: .76rem; font-weight: 600; line-height: 1.4; }
  .compact-row p { margin: .18rem 0 0; color: var(--strata-color-text-secondary); font-size: .68rem; }
  .activity-list { list-style: none; margin: .8rem 0 0; padding: 0; }
  .activity-item { display: grid; grid-template-columns: .55rem minmax(0, 1fr) auto; align-items: baseline; gap: .75rem; padding: .75rem 0; border-top: 1px solid var(--strata-color-border-subtle); }
  .activity-marker { width: .42rem; height: .42rem; margin-top: .25rem; border-radius: 50%; background: var(--strata-color-accent-solid, var(--strata-color-text-secondary)); }
  .activity-copy { font-size: .78rem; line-height: 1.5; }
  .workspace-footer { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-top: 1rem; padding-top: .8rem; border-top: 1px solid var(--strata-color-border-subtle); }
  .synthetic-note { margin: 0; color: var(--strata-color-text-secondary); font-size: .68rem; }
  .anchor-target { display: block; scroll-margin-top: 1rem; }
  @container (max-width: 850px) {
    .workspace-primary-grid { grid-template-columns: 1fr; }
    .workspace-heading { align-items: flex-start; flex-direction: column; }
    .heading-actions { width: 100%; justify-content: space-between; }
  }
  @container (max-width: 620px) {
    .workspace-topbar { align-items: stretch; flex-direction: column; }
    .workspace-top-actions, .workspace-top-actions strata-search-field { width: 100%; }
    .workspace-metrics, .workspace-secondary-grid { grid-template-columns: 1fr; }
    .article-row { grid-template-columns: 1.5rem minmax(0, 1fr) auto; }
    .article-date { display: none; }
    .workspace-footer { align-items: flex-start; flex-direction: column; }
  }
  @container (max-width: 420px) {
    .article-row { grid-template-columns: minmax(0, 1fr) auto; }
    .article-index { display: none; }
    .activity-item { grid-template-columns: .5rem minmax(0, 1fr); }
    .activity-item time { grid-column: 2; }
  }
</style>
