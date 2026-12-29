<script lang="ts">
  // Scenario — editorial article. Shares stable authors and metadata with
  // the catalog datasets; all copy is deterministic and on-topic.
  import { editorialWorkflow } from "../demo-data";

  const items = editorialWorkflow.editorialItems;
  const story = items[0];
  const next = items[1];
  const related = items.filter(
    (item) => item.id !== story.id && item.status === "Publicado",
  );
  const shareUrl = `https://strata.dev/articulos/${story.slug}`;

  // Cover and gallery use license-clean remote photography verified for the
  // catalog (Rawpixel CC0, Wikimedia Commons CC BY).
  const COVER =
    "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHgxMDYxNDMyLWltYWdlLWt3eXJjbnBnLmpwZw.jpg";

  const detail = (e: Event) =>
    (e as CustomEvent).detail as Record<string, unknown>;

  let readingMode = $state(false);
  let printing = $state(false);

  $effect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia("print");
    const sync = () => (printing = mq.matches);
    mq.addEventListener("change", sync);
    sync();
    return () => mq.removeEventListener("change", sync);
  });
</script>

<div class="scenario scenario-article">
  <div class="article-top">
    <div class="article-tools">
      <strata-switch
        label="Modo de lectura"
        checked={readingMode}
        onstrata-change={(e: Event) => (readingMode = Boolean(detail(e).value))}
      ></strata-switch>
    </div>
    {#if !readingMode}
      <strata-reading-progress
        target="#article-flow"
        placement="inline"
        label="Progreso de lectura"
      ></strata-reading-progress>
    {/if}
  </div>

  <strata-article-header
    category={story.category}
    heading={story.title}
    deck={story.summary}
    author={story.author.name}
    date={story.updatedAt}
    meta={`${story.readingMinutes} min de lectura`}
    image={COVER}
    image-alt="Documentos contables y registros de inventario sobre un escritorio"
    caption="Documentación de respaldo del proceso de conciliación. Rawpixel, CC0."
  >
    {#if !readingMode}
      <div slot="share" class="share-slot">
        <strata-share
          networks="copy|email|x|linkedin"
          url={shareUrl}
          text={story.title}
        ></strata-share>
      </div>
    {/if}
  </strata-article-header>

  <strata-page-layout sticky>
    {#if !readingMode && !printing}
      <strata-toc
        slot="aside-start"
        target="#article-body"
        levels="2-3"
        heading="Contenido"
        collapsible
      ></strata-toc>
    {/if}

    <div class="article-flow" id="article-flow">
      <!-- TOC and progress target only the reading column: author, related
           and navigation live outside #article-body so they never enter the
           index. -->
      <div class="article-body" id="article-body">
        <strata-prose>
        <p class="hatnote">
          Este artículo forma parte de la serie <em>Operación y control</em>,
          dentro de la línea editorial de registros y trazabilidad.
        </p>
        <p>
          La conciliación entre movimientos de inventario y cuentas por cobrar
          es uno de los puntos donde los errores de integración se vuelven
          visibles con mayor rapidez. Cuando un embarque descuenta existencias
          pero la factura tarda en registrarse —o viceversa—, la diferencia no
          es un número abstracto: es mercancía que ya salió del almacén y un
          saldo que el cliente todavía no reconoce.
        </p>
        <p>
          Este artículo describe un procedimiento de conciliación repetible:
          cómo identificar las transacciones relacionadas, qué evidencias
          conservar y cómo documentar las regularizaciones sin alterar los
          registros originales. El enfoque sirve tanto para revisiones
          periódicas como para investigar una diferencia puntual detectada por
          control interno.
        </p>

        <h2 id="contexto">Contexto y alcance</h2>
        <p>
          El análisis parte de una premisa operativa: inventario y cuentas por
          cobrar comparten documentos, pero no comparten el mismo ciclo de
          vida. Una transacción puede tener líneas de inventario liquidadas y
          documentos por cobrar pendientes de aprobación, o al contrario. Por
          eso la conciliación nunca compara «el total del mes» contra «el total
          del mes»: compara transacción contra transacción.
        </p>

        <h3 id="documentos">Documentos y claves de relación</h3>
        <p>
          Cada conciliación debe comenzar por fijar el universo de documentos y
          las claves que los relacionan:
        </p>
        <ul>
          <li>
            <strong>Encabezado de la transacción:</strong> número, organización,
            fecha y estado del proceso.
          </li>
          <li>
            <strong>Líneas de inventario:</strong> artículo, cantidad, almacén y
            referencia de movimiento.
          </li>
          <li>
            <strong>Documentos de cuentas por cobrar:</strong> factura, cliente,
            importe y estado de aprobación.
          </li>
          <li>
            <strong>Interfaces:</strong> identificadores de integración que
            enlazan ambos lados del flujo.
          </li>
        </ul>
        <p>
          Conservar esas claves en cada consulta permite reconstruir el estado
          en cualquier punto del proceso, incluso cuando participan varios
          módulos. Si una clave falta en el resultado, la consulta está
          incompleta aunque devuelva filas.
        </p>

        <h3 id="alcance">Alcance del análisis</h3>
        <p>
          El procedimiento no pretende corregir diferencias de forma
          automática. Su objetivo es acotar el problema, medir su impacto y
          producir una regularización documentada que un revisor pueda validar
          sin repetir todo el diagnóstico. Cuando la diferencia supera el umbral
          definido por la organización, el caso se escala con la evidencia ya
          reunida en lugar de reiniciarse la investigación.
        </p>

        <h2 id="diagnostico">Procedimiento de diagnóstico</h2>
        <p>
          El diagnóstico se ejecuta en cuatro pasos que deben registrarse por
          separado, en el orden en que se obtienen las evidencias:
        </p>
        <ol>
          <li>
            Reunir los documentos candidatos y confirmar que pertenecen a la
            misma transacción.
          </li>
          <li>
            Comparar cantidades, fechas e importes entre inventario y cuentas
            por cobrar.
          </li>
          <li>
            Clasificar cada diferencia: pendiente de integración, error de
            registro o ausencia de movimiento.
          </li>
          <li>
            Documentar el hallazgo antes de proponer cualquier regularización.
          </li>
        </ol>
        <strata-quote cite="Dirección de control interno">
          La trazabilidad convierte una corrección técnica en una decisión que
          puede revisarse y explicarse.
        </strata-quote>
        <p>
          Cuando el inventario muestra la salida de mercancía pero no existe
          documento por cobrar, la diferencia suele deberse a una interfaz
          detenida o a un rechazo silencioso en la aprobación. En esos casos la
          evidencia —el identificador de transacción y la fecha del
          movimiento— es tan importante como el importe.
        </p>
        <strata-quote variant="pull">
          Cada diferencia documentada reduce el tiempo de la siguiente
          conciliación: el patrón se repite mucho antes de que el problema
          vuelva a aparecer.
        </strata-quote>
      </strata-prose>

      <strata-gallery
        columns="3"
        layout="masonry"
        label="Evidencia documental del proceso"
        class="article-gallery"
      >
        <figure>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/e/eb/Invoice.jpg"
            alt="Factura de proveedor con líneas de detalle"
            loading="lazy"
          />
          <figcaption>
            Fig. 1 — Documento de cuentas por cobrar. Wikimedia Commons, CC BY
            2.0.
          </figcaption>
        </figure>
        <figure>
          <img
            src="https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA0L3Vwd2s2MjA3MDM2NS13aWtpbWVkaWEtaW1hZ2Uta293bzA4MjguanBn.jpg"
            alt="Estanterías de archivo con cajas y expedientes"
            loading="lazy"
          />
          <figcaption>
            Fig. 2 — Archivo documental. Rawpixel, CC0.
          </figcaption>
        </figure>
        <figure>
          <img
            src="https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHg2Mjg0NTctaW1hZ2Uta3d5cDFnYzEuanBn.jpg"
            alt="Sala de servidores de un centro de datos"
            loading="lazy"
          />
          <figcaption>
            Fig. 3 — Consola de integración. Rawpixel, CC0.
          </figcaption>
        </figure>
      </strata-gallery>

      <strata-prose>
        <h2 id="validacion">Validación y conciliación</h2>
        <p>
          La validación no consiste solo en cuadrar importes. También debe
          comprobarse que las fechas de registro respetan el período contable,
          que el cliente y el almacén corresponden a la organización operativa
          y que no existen movimientos duplicados que expliquen la diferencia.
          Un descuadre «explicado» por un duplicado sigue siendo un defecto de
          proceso, aunque la suma final cuadre.
        </p>
        <p>
          Cuando la conciliación confirma una ausencia real —por ejemplo,
          mercancía entregada sin factura emitida—, el siguiente paso es generar
          el documento faltante desde el módulo correspondiente, nunca
          insertando asientos directamente en las tablas. La interfaz entre
          inventario y cuentas por cobrar debe ser el único camino por el que
          circula la información.
        </p>

        <h2 id="regularizacion">Criterios de regularización</h2>
        <p>
          Una regularización correcta deja tres evidencias: el estado anterior
          del proceso, la acción ejecutada y el resultado verificado. Sin esas
          tres piezas, la corrección es indistinguible de una manipulación de
          datos.
        </p>
        <ul>
          <li>
            <strong>Estado previo:</strong> captura del identificador, las
            líneas afectadas y los importes originales.
          </li>
          <li>
            <strong>Acción:</strong> procedimiento estándar aplicado, con
            usuario y fecha de ejecución.
          </li>
          <li>
            <strong>Resultado:</strong> conciliación posterior que confirma la
            desaparición de la diferencia.
          </li>
        </ul>
        <hr />
        <p>
          El objetivo último no es eliminar diferencias, sino hacerlas visibles,
          explicables y reversibles. Una cartera que concilia no es la que
          nunca falla: es la que sabe demostrar por qué falló y cómo se corrigió.
        </p>
      </strata-prose>
      </div>

      <strata-author-box
        name={story.author.name}
        meta={`${story.author.role}|${story.author.organization}|${story.author.articleCount} artículos`}
        description={story.author.bio}
        href={`/autores/${story.author.id}`}
      >
        <strata-share
          slot="links"
          networks="x|linkedin|email"
          text={story.title}
          url={shareUrl}
        ></strata-share>
      </strata-author-box>

      {#if !readingMode && related.length}
        <section class="related" aria-labelledby="related-title">
          <h2 id="related-title" class="related-title">
            Artículos relacionados
          </h2>
          <div class="related-grid">
            {#each related as item (item.id)}
              <strata-card size="compact" url={`/articulos/${item.slug}`}>
                <div slot="header" class="related-head">
                  <strata-badge label={item.category} hue="auto"></strata-badge>
                  <h3 class="related-name">{item.title}</h3>
                </div>
                <p class="related-summary">{item.summary}</p>
                <span slot="footer" class="related-meta"
                  >{item.updatedAt}</span
                >
              </strata-card>
            {/each}
          </div>
        </section>
      {/if}

      {#if next}
        <strata-article-nav
          next={next.title}
          next-href={`/articulos/${next.slug}`}
          next-label="Siguiente artículo"
        ></strata-article-nav>
      {/if}
    </div>
  </strata-page-layout>

  <strata-back-to-top
    variant="floating"
    target="#article-flow"
    label="Volver arriba"
  ></strata-back-to-top>
</div>

<style>
  .scenario-article {
    display: grid;
    gap: var(--strata-space-5);
  }
  .article-top {
    display: grid;
    gap: var(--strata-space-2);
  }
  .article-tools {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--strata-space-2);
  }
  .share-slot {
    display: flex;
  }
  .article-flow {
    min-width: 0;
    display: grid;
    gap: var(--strata-space-8);
  }
  .article-body {
    min-width: 0;
    display: grid;
  }
  .article-body > * + * {
    margin-top: var(--strata-space-8);
  }
  .article-body strata-quote {
    margin-block: var(--strata-space-6);
  }
  .related {
    display: grid;
    gap: var(--strata-space-3);
  }
  .related-title {
    margin: 0;
    font: var(--strata-type-title-medium) var(--strata-font-serif);
    color: var(--strata-color-text-primary);
  }
  .related-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--strata-space-4);
  }
  .related-head {
    display: grid;
    gap: var(--strata-space-2);
  }
  .related-name {
    margin: 0;
    font: var(--strata-type-title-medium) var(--strata-font-serif);
    color: var(--strata-color-text-primary);
  }
  .related-summary {
    margin: 0;
    font: var(--strata-type-reading-small) var(--strata-font-serif);
    color: var(--strata-color-text-secondary);
  }
  .related-meta {
    font: var(--strata-type-label-medium) var(--strata-font-sans);
    color: var(--strata-color-text-secondary);
  }

  @media print {
    .article-tools,
    .share-slot,
    .related,
    strata-reading-progress,
    strata-back-to-top {
      display: none !important;
    }
  }
</style>
