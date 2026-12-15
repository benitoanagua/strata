<script lang="ts">
  // Scenario A — editorial article shares stable authors and metadata with the catalog.
  import { editorialWorkflow } from "../demo-data";
  const story = editorialWorkflow.editorialItems[0];
</script>

<div class="scenario scenario-article">
  <strata-article-header
    category={story.category}
    heading={story.title}
    deck={story.summary}
    author={story.author.name}
    date={story.updatedAt}
  >
    <strata-share slot="share" networks="x|email|copy" url="https://example.org/rio"></strata-share>
  </strata-article-header>

  <strata-meta items={`${story.updatedAt}|${story.category}|${story.author.name}|${story.readingMinutes} min de lectura`}></strata-meta>
  <strata-tag-list items="Historia|Ríos|Cartografía|Andes" hue="auto"></strata-tag-list>

  <strata-prose>
    <p class="hatnote">Este artículo forma parte de la serie <em>Geografía viva</em>.</p>
    <p>Una conciliación fiable comienza por identificar el origen del documento, su identificador de transacción y los módulos que participaron en el flujo. El objetivo no es modificar registros a ciegas, sino reconstruir el estado que tenía el proceso y conservar evidencia suficiente para explicar cada decisión.</p>
    <strata-section-header heading="Identificación de la transacción" subheading="Contexto y claves de relación" level="2"></strata-section-header>
    <p>El análisis debe comenzar con la cabecera de la transacción y continuar con sus líneas, referencias de inventario y documentos de cuentas por cobrar. Cada consulta debe conservar la clave de relación y el contexto de organización utilizado para obtener los resultados.</p>
    <strata-quote cite="Ana Ríos" source="https://example.org/entrevista">
      La trazabilidad convierte una corrección técnica en una decisión que puede revisarse y explicarse.
    </strata-quote>
    <strata-section-header heading="Validación de resultados" subheading="Inventario y cuentas por cobrar" level="2"></strata-section-header>
    <p>Una vez identificados los registros relacionados, compara cantidades, fechas y estados antes de proponer una regularización. Si no existen movimientos asociados, documenta esa ausencia y evita ejecutar procedimientos diseñados para escenarios con registros presentes.</p>
  </strata-prose>

  <strata-gallery columns="3" label="Evidencia de diagnóstico">
    <figure><div class="ph ph-tall"></div><figcaption>Fig. 1 — Identificador de transacción</figcaption></figure>
    <figure><div class="ph"></div><figcaption>Fig. 2 — Estado de inventario</figcaption></figure>
    <figure><div class="ph ph-tall"></div><figcaption>Fig. 3 — Conciliación de cuentas por cobrar</figcaption></figure>
  </strata-gallery>

  <strata-prose>
    <p>Hoy el río sigue su curso, indiferente a trescientos años de líneas. Lo que permanece es la lección metodológica: cada generación cree que el mapa anterior se equivocó, cuando en realidad cada mapa responde a una pregunta distinta.</p>
  </strata-prose>

  <strata-author-box
    name={story.author.name}
    eyebrow="Autora"
    avatar={story.author.initials}
    meta={`Editora|Desde 2021|${story.author.articleCount} artículos`}
    description={story.author.bio}
    href="/autores/ana-rios"
  >
    <strata-share slot="links" networks="x|linkedin|email" text="Ana Ríos" url="https://example.org/rio"></strata-share>
  </strata-author-box>

  <strata-article-nav prev="Cuenca del Plata" prev-href="/prev" next="Río Bermejo" next-href="/next"></strata-article-nav>
</div>
