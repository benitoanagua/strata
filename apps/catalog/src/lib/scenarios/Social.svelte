<script lang="ts">
  // Scenario C — internal editorial collaboration: author identity, link-only
  // sharing and a comment thread with nested replies. No public diffusion.
  import { editorialWorkflow, knowledgeBase } from "../demo-data";
  const { authors } = knowledgeBase;
  const { conversations } = editorialWorkflow;
  const leadAuthor = authors[0];
  const secondAuthor = authors[1];
  const thirdAuthor = authors[2];
  const articleUrl = "https://example.org/diseno";
  let replies = $state(0);
  let replyTo = $state("");
</script>

<div class="scenario scenario-social">
  <strata-article-header
    category="Oracle EBS"
    heading="Trazabilidad y documentación técnica"
    deck="Criterios para documentar diagnósticos reproducibles y decisiones de regularización."
    author={leadAuthor.name}
    date="20 nov 2026"
  >
    <strata-share
      slot="share"
      mode="link"
      url={articleUrl}
      label="Copiar enlace"
      tooltip="Copiar enlace del artículo"
    ></strata-share>
  </strata-article-header>

  <strata-author-box
    name={leadAuthor.name}
    eyebrow="Autora"
    avatar={leadAuthor.initials}
    meta={`Editora|Desde 2021|${leadAuthor.articleCount} artículos`}
    description={leadAuthor.bio}
    href="/autores/ana-rios"
  ></strata-author-box>

  <strata-comment-thread heading="Discusión" count="3">
    <strata-comment
      author={secondAuthor.name}
      avatar={secondAuthor.initials}
      date="hace 2 h"
      date-time="2026-11-21T18:00"
      role-label="Lector"
      replyable
      onstrata-reply={(e: CustomEvent<{ author: string }>) => {
        replies += 1;
        replyTo = e.detail.author;
      }}
    >
      <p>{conversations[0].body}</p>
      <strata-comment slot="replies" author={leadAuthor.name} avatar={leadAuthor.initials} date="hace 1 h" role-label="Autora" status="edited">
        <p>De acuerdo. La evidencia y la interpretación deben quedar diferenciadas en el artículo.</p>
      </strata-comment>
    </strata-comment>
    <strata-comment author={thirdAuthor.name} avatar={thirdAuthor.initials} date="hace 45 min" role-label="Lector" replyable>
      <p>{conversations[1].body}</p>
    </strata-comment>
    <strata-comment author="Diego Vargas" avatar="DV" date="hace 10 min" role-label="Moderador">
      <p>{conversations[2].body}</p>
    </strata-comment>
    <div slot="form" class="comment-form">
      {#if replyTo}
        <p class="reply-context" role="status">
          Respondiendo a <strong>{replyTo}</strong>
          <button type="button" class="reply-cancel" onclick={() => (replyTo = "")}>Cancelar</button>
        </p>
      {/if}
      <strata-textarea
        label="Comentario"
        placeholder={replyTo ? `Respuesta a ${replyTo}…` : "Escribe tu comentario…"}
        rows="3"
        maxlength="2000"
        counter
        required
      ></strata-textarea>
      <strata-button label="Publicar comentario" variant="filled"></strata-button>
    </div>
  </strata-comment-thread>

  {#if replies > 0}
    <p class="reply-note" role="status">Respuesta solicitada ({replies}).</p>
  {/if}
</div>

<style>
  .reply-context {
    margin: 0;
    font: var(--strata-type-label-medium) var(--strata-font-sans);
    color: var(--strata-color-text-secondary);
  }
  .reply-cancel {
    margin-left: var(--strata-space-2);
    border: 0;
    padding: 0;
    background: transparent;
    color: var(--strata-color-text-secondary);
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .reply-cancel:hover {
    color: var(--strata-color-text-primary);
  }
  .reply-cancel:focus-visible {
    outline: 2px solid var(--strata-color-focus-ring);
    outline-offset: 2px;
  }
</style>
