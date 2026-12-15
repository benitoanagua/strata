<script lang="ts">
  import { workspace } from "../demo-data";
  const { authors, articles, reviewQueue, recentActivity } = workspace;
  const featured = articles[0];
  const pending = reviewQueue.length;
  const featuredAuthor = authors.find((author) => author.id === featured.authorId);
</script>

<div class="workspace-demo">
  <strata-app-shell collapsible="auto" label="Navegación principal">
    <div slot="header" class="workspace-topbar">
      <a class="workspace-brand" href="#/scenario/workspace" aria-label="MamayaWiki, inicio">
        <span class="brand-mark">M</span>
        <span><strong>MamayaWiki</strong><small>Base de conocimiento</small></span>
      </a>
      <div class="workspace-top-actions">
        <strata-search-field placeholder="Buscar artículos, fuentes y activos" label="Búsqueda global"></strata-search-field>
        <strata-button variant="text" size="small">Ayuda</strata-button>
      </div>
    </div>

    <div slot="sidebar" class="workspace-nav">
      <strata-menu variant="plain" label="Secciones del espacio de trabajo">
        <span class="nav-caption">ESPACIO DE TRABAJO</span>
        <strata-menu-item href="#/scenario/workspace" selected>Resumen</strata-menu-item>
        <strata-menu-item href="#/scenario/wiki-article">Base de conocimiento</strata-menu-item>
        <strata-menu-item href="#/scenario/workspace">Propuestas <span class="nav-count">{pending}</span></strata-menu-item>
        <strata-menu-item href="#/scenario/workspace">Biblioteca de activos</strata-menu-item>
        <strata-menu-item href="#/scenario/workspace">Fuentes y procedencia</strata-menu-item>
        <span class="nav-caption nav-spaced">ADMINISTRACIÓN</span>
        <strata-menu-item href="#/scenario/workspace">Auditoría</strata-menu-item>
        <strata-menu-item href="#/scenario/workspace">Configuración</strata-menu-item>
      </strata-menu>
      <div class="workspace-profile">
        <span class="profile-avatar">{authors[0].initials}</span>
        <span><strong>{authors[0].name}</strong><small>{authors[0].role}</small></span>
      </div>
    </div>

    <div class="workspace-content">
      <strata-page-header heading="Centro de conocimiento" subheading="Actividad editorial, documentación y fuentes de referencia.">
        <strata-meta slot="meta" items="Espacio de trabajo|Actualizado el 9 dic 2026"></strata-meta>
        <strata-button slot="actions" variant="filled" size="small">Nuevo artículo</strata-button>
      </strata-page-header>

      <section class="workspace-metrics" aria-label="Indicadores del espacio">
        <article><span>Artículos publicados</span><strong>128</strong><small>+8 este mes</small></article>
        <article><span>En revisión</span><strong>{pending}</strong><small>Requieren validación editorial</small></article>
        <article><span>Fuentes verificadas</span><strong>46</strong><small>Procedencia documentada</small></article>
      </section>

      <div class="workspace-columns">
        <section class="workspace-panel">
          <div class="panel-heading"><div><span class="nav-caption">LECTURA RECOMENDADA</span><h2>{featured.title}</h2></div><strata-badge>Publicado</strata-badge></div>
          <p>{featured.summary}</p>
          <div class="panel-meta">{featuredAuthor?.name} · {featured.readingMinutes} min de lectura</div>
          <a class="workspace-link" href="#/scenario/wiki-article">Abrir artículo <span aria-hidden="true">→</span></a>
        </section>
        <section class="workspace-panel">
          <div class="panel-heading"><div><span class="nav-caption">PENDIENTE DE ATENCIÓN</span><h2>Cola de revisión</h2></div><span class="nav-count">{pending}</span></div>
          {#each reviewQueue.slice(0, 3) as item}
            <div class="queue-item"><strong>{item.article.title}</strong><small>{item.submittedBy.name} · {item.submittedAt}</small></div>
          {/each}
        </section>
      </div>

      <section class="workspace-panel activity-panel">
        <div class="panel-heading"><div><span class="nav-caption">TRAZABILIDAD</span><h2>Actividad reciente</h2></div></div>
        {#each recentActivity as activity, index}
          <div class="activity-item"><span class="activity-dot"></span><span>{activity}</span><small>Hace {index + 1} h</small></div>
        {/each}
      </section>
      <p class="synthetic-note">Contenido de demostración generado con datos sintéticos deterministas. No representa registros operativos reales.</p>
    </div>
  </strata-app-shell>
</div>

<style>
  .workspace-demo { color:var(--strata-color-text-primary); font-family:var(--strata-font-sans); }
  .workspace-topbar { display:flex; align-items:center; justify-content:space-between; gap:1.5rem; padding:1rem clamp(1rem,3vw,2.5rem); background:var(--strata-color-surface-page); }
  .workspace-brand,.workspace-profile { display:flex; align-items:center; gap:.75rem; color:inherit; text-decoration:none; }
  .workspace-brand strong,.workspace-profile strong { display:block; font-size:.9rem; }
  .workspace-brand small,.workspace-profile small { display:block; color:var(--strata-color-text-secondary); font-size:.72rem; margin-top:.15rem; }
  .brand-mark,.profile-avatar { display:grid; place-items:center; width:2.25rem; height:2.25rem; border:1px solid var(--strata-color-border-subtle); border-radius:var(--strata-radius-small); font-family:var(--strata-font-serif); font-weight:700; }
  .workspace-top-actions { display:flex; align-items:center; gap:.75rem; min-width:0; }
  .workspace-top-actions strata-search-field { width:min(24rem,42vw); }
  .workspace-nav { display:flex; flex-direction:column; min-height:calc(100vh - 5rem); padding:1.5rem 1rem; }
  .workspace-nav strata-menu { flex:1; }
  .nav-caption { color:var(--strata-color-text-secondary); font:.65rem var(--strata-font-mono); letter-spacing:.09em; padding:.65rem .75rem .25rem; }
  .nav-spaced { margin-top:1rem; }
  .nav-count { padding:.15rem .45rem; border-radius:999px; background:var(--strata-color-surface-raised); font-size:.75rem; }
  .workspace-profile { margin-top:auto; padding:1rem .5rem 0; border-top:1px solid var(--strata-color-border-subtle); }
  .workspace-profile .profile-avatar { border-radius:50%; }
  .workspace-content { max-width:78rem; margin:0 auto; padding:clamp(1.25rem,3vw,2.75rem); }
  .workspace-metrics { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1rem; margin:2rem 0; }
  .workspace-metrics article,.workspace-panel { border:1px solid var(--strata-color-border-subtle); border-radius:var(--strata-radius-medium); padding:1.25rem; background:var(--strata-color-surface-page); }
  .workspace-metrics span,.workspace-metrics small { display:block; color:var(--strata-color-text-secondary); font-size:.8rem; }
  .workspace-metrics strong { display:block; margin:.45rem 0; font:2rem var(--strata-font-serif); }
  .workspace-columns { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(18rem,.8fr); gap:1rem; }
  .panel-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
  .panel-heading h2 { margin:.45rem 0 0; font:1.25rem var(--strata-font-serif); }
  .workspace-panel p { color:var(--strata-color-text-secondary); line-height:1.65; }
  .panel-meta,.queue-item small { color:var(--strata-color-text-secondary); font-size:.78rem; }
  .workspace-link { display:inline-flex; gap:.5rem; margin-top:1rem; color:var(--strata-color-text-primary); font-size:.85rem; }
  .queue-item { padding:.9rem 0; border-bottom:1px solid var(--strata-color-border-subtle); }
  .queue-item:last-child { border:0; }
  .queue-item strong { display:block; font-size:.85rem; line-height:1.4; margin-bottom:.3rem; }
  .activity-panel { margin-top:1rem; }
  .activity-item { display:flex; align-items:center; gap:.75rem; padding:.8rem 0; border-bottom:1px solid var(--strata-color-border-subtle); font-size:.85rem; }
  .activity-item:last-child { border:0; }
  .activity-item small { margin-left:auto; color:var(--strata-color-text-secondary); white-space:nowrap; }
  .activity-dot { width:.45rem; height:.45rem; border-radius:50%; background:var(--strata-color-text-secondary); }
  .synthetic-note { color:var(--strata-color-text-secondary); font-size:.72rem; margin-top:1rem; }
  @media(max-width:760px) { .workspace-topbar { align-items:flex-start; flex-direction:column; } .workspace-top-actions,.workspace-top-actions strata-search-field { width:100%; } .workspace-metrics,.workspace-columns { grid-template-columns:1fr; } }
</style>
