<script lang="ts">
  import { editorialWorkflow, knowledgeBase } from "../demo-data";
  const { articles, sources } = knowledgeBase;
  const article = articles[0];
  const editorial = editorialWorkflow.editorialItems[0];
  const articleSources = sources.slice(0, 3);
  const hatnoteItems = JSON.stringify([
    { label: "Historial de revisiones", href: "#" },
    { label: "Documentación relacionada", href: "#" },
  ]);
  const references = JSON.stringify(articleSources.map((source, index) => ({
    id: `r${index + 1}`,
    label: `${source.title}. ${source.reference}. Estado: ${source.status}.`,
  })));
</script>

<div class="scenario scenario-wiki">
  <strata-page-header heading={article.title} subheading={article.summary} size="large">
    <strata-meta slot="meta" items={`${article.category}|${editorial.author.name}|${article.updatedAt}|${article.readingMinutes} min de lectura`}></strata-meta>
  </strata-page-header>

  <strata-hatnote lead="En esta página" items={hatnoteItems}></strata-hatnote>
  <strata-reading-progress target="#wiki-body" placement="inline" label="Progreso de lectura"></strata-reading-progress>

  <strata-page-layout sticky>
    <strata-toc slot="aside-start" target="#wiki-body" variant="rail" levels="2-3" heading="Contenido" numbered></strata-toc>

    <div class="wiki-body" id="wiki-body">
      <strata-reading-time target="#wiki-body" label="min de lectura" show-words></strata-reading-time>
      <strata-prose>
        <p><strong>{article.title}</strong>. {article.summary} Este documento reúne el contexto funcional, los pasos de diagnóstico y los criterios de validación para mantener una trazabilidad clara entre procesos y fuentes.</p>
        {#each article.sections as section, index}
          <h2 id={section.id}>{section.heading}</h2>
          {#each section.paragraphs as paragraph}
            <p>{paragraph}</p>
          {/each}
          {#if index === 0}
            <p>Antes de modificar datos, registra el identificador de la transacción, la organización operativa y el estado del proceso. La evidencia debe permitir reconstruir el origen y el resultado de cada intervención.</p>
          {/if}
        {/each}
        <h2 id="referencias">Referencias</h2>
        <p>Las fuentes asociadas a esta demostración son sintéticas. Sus estados ilustran la diferencia entre una referencia confirmada, provisional y pendiente de validación.</p>
        <strata-references heading="Fuentes documentales" items={references}></strata-references>
        <strata-article-nav prev="Interfaces de inventario" prev-href="#" next="Auditoría de procesos concurrentes" next-href="#"></strata-article-nav>
      </strata-prose>
    </div>

    <section slot="aside-end" class="wiki-source-rail" aria-label="Fuentes y procedencia">
      <span class="rail-caption">PROCEDENCIA</span>
      <h2>Fuentes relacionadas</h2>
      {#each articleSources as source}
        <article>
          <strong>{source.title}</strong>
          <small>{source.reference}</small>
          <span class:confirmed={source.status === "Confirmada"}>{source.status}</span>
        </article>
      {/each}
      <p>Contenido ficticio para demostración del catálogo.</p>
    </section>
  </strata-page-layout>

  <strata-back-to-top variant="floating" label="Volver arriba" target="#wiki-body"></strata-back-to-top>
  <strata-heading-anchors target="#wiki-body" levels="2-4"></strata-heading-anchors>
</div>

<style>
  .scenario-wiki { display:grid; gap:1.25rem; }
  .wiki-body { min-width:0; }
  .wiki-source-rail { display:grid; gap:.75rem; font-family:var(--strata-font-sans); }
  .rail-caption { color:var(--strata-color-text-secondary); font:.65rem var(--strata-font-mono); letter-spacing:.08em; }
  .wiki-source-rail h2 { margin:0; font:1.1rem var(--strata-font-serif); }
  .wiki-source-rail article { display:grid; gap:.25rem; padding:.75rem 0; border-bottom:1px solid var(--strata-color-border-subtle); }
  .wiki-source-rail article strong { font-size:.82rem; line-height:1.4; }
  .wiki-source-rail small,.wiki-source-rail p { color:var(--strata-color-text-secondary); font-size:.72rem; }
  .wiki-source-rail article span { width:max-content; padding:.15rem .4rem; border-radius:var(--strata-radius-small); background:var(--strata-color-surface-raised); font-size:.68rem; }
  .wiki-source-rail article span.confirmed { font-weight:600; }
</style>
