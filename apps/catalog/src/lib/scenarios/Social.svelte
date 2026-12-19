<script lang="ts">
  // Scenario C — social interaction uses the same author identities as the editorial scenarios.
  import { editorialWorkflow, knowledgeBase } from "../demo-data";
  const { authors } = knowledgeBase;
  const { conversations } = editorialWorkflow;
  const leadAuthor = authors[0];
  const secondAuthor = authors[1];
  const thirdAuthor = authors[2];
  let replies = $state(0);
</script>

<div class="scenario scenario-social">
  <strata-article-header
    category="Oracle EBS"
    heading="Trazabilidad y documentación técnica"
    deck="Criterios para documentar diagnósticos reproducibles y decisiones de regularización."
    author={leadAuthor.name}
    date="20 nov 2026"
  ></strata-article-header>

  <strata-share networks="x|facebook|linkedin|whatsapp|email|copy" url="https://example.org/diseno" text="Notas sobre el diseño silencioso"></strata-share>

  <strata-author-box
    name={leadAuthor.name}
    eyebrow="Autora"
    avatar={leadAuthor.initials}
    meta={`Editora|Desde 2021|${leadAuthor.articleCount} artículos`}
    description={leadAuthor.bio}
    href="/autores/ana-rios"
  >
    <strata-share slot="links" networks="x|email" text="Ana Ríos" url="https://example.org"></strata-share>
  </strata-author-box>

  <strata-comment-thread heading="Discusión" count="3">
    <strata-comment
      author={secondAuthor.name}
      avatar={secondAuthor.initials}
      date="hace 2 h"
      date-time="2026-11-21T18:00"
      role-label="Lector"
      replyable
      onstrata-reply={() => (replies += 1)}
    >
      <p>{conversations[0].body}</p>
      <strata-comment slot="replies" author={leadAuthor.name} avatar={leadAuthor.initials} date="hace 1 h" role-label="Autora">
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
      <strata-text-field label="Tu nombre" placeholder="Nombre"></strata-text-field>
      <strata-text-field label="Comentario" placeholder="Escribe tu comentario…"></strata-text-field>
      <strata-button label="Publicar comentario" variant="filled"></strata-button>
    </div>
  </strata-comment-thread>

  {#if replies > 0}
    <p class="reply-note" role="status">Respuesta solicitada ({replies}).</p>
  {/if}
</div>
