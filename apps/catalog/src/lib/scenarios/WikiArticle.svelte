<script lang="ts">
  import { onMount } from "svelte";
  import {
    wikiArticle,
    type WikiAction,
    type WikiCapabilityProfile,
  } from "../demo-data";

  const d = wikiArticle;

  /* ── Capability contract (allowed_actions served by the server) ── */
  let profileIndex = $state(0);
  const profile = $derived<WikiCapabilityProfile>(d.profiles[profileIndex]);
  const allowed = (a: WikiAction) => profile.allowedActions.includes(a);

  function onProfileChange(event: CustomEvent<{ value: string }>) {
    const i = d.profiles.findIndex((p) => p.id === event.detail.value);
    if (i >= 0) profileIndex = i;
  }

  /* ── State dimensions (design-guide §5): editorial ≠ validation ── */
  const editorialMeta: Record<
    string,
    { label: string; tone: "neutral" | "info" | "warning" | "success" | "error" }
  > = {
    Draft: { label: "Borrador", tone: "neutral" },
    InReview: { label: "En revisión", tone: "info" },
    ChangesRequested: { label: "Cambios solicitados", tone: "warning" },
    Approved: { label: "Aprobado", tone: "success" },
    Published: { label: "Publicado", tone: "success" },
    Superseded: { label: "Reemplazado", tone: "neutral" },
    Withdrawn: { label: "Retirado", tone: "warning" },
    Archived: { label: "Archivado", tone: "neutral" },
  };
  const editorial = $derived(editorialMeta[d.editorialState]);

  const validationMeta: Record<
    string,
    { label: string; tone: "neutral" | "info" | "warning" | "success" | "error" }
  > = {
    PROVISIONAL: { label: "Provisional", tone: "warning" },
    CONFIRMED: { label: "Confirmado", tone: "info" },
    OFFICIAL: { label: "Oficial", tone: "success" },
  };

  /* Relations grouped by resource class, each collapsible with a counter. */
  const relationGroups = [
    { kind: "asset", label: "Activos" },
    { kind: "evidence", label: "Evidencias" },
    { kind: "case", label: "Casos" },
    { kind: "conversation", label: "Conversaciones" },
    { kind: "article", label: "Artículos relacionados" },
  ].map((g) => ({
    ...g,
    items: d.relations.filter((r) => r.kind === g.kind),
  }));
  const availableSources = d.sources.filter((s) => s.access === "available");

  /* ── Header composition ── */
  const breadcrumbItems = JSON.stringify([
    { label: d.organization.name, href: "#/scenario/workspace" },
    { label: "Wiki", href: "#/scenario/workspace" },
    { label: d.article.category },
    { label: d.article.title },
  ]);

  const provenanceItems = JSON.stringify(
    d.provenance.map((p) => ({
      id: p.id,
      title: p.title,
      kind: p.kind,
      actor: p.actor,
      date: p.date,
      relation: p.relation,
      hue: p.hue,
    })),
  );

  /* Citation list — only documents actually cited in the body. The full
     source registry with validation/access state lives in the rail. */
  const references = JSON.stringify([
    {
      id: "r1",
      label:
        "Oracle E-Business Suite · Inventory User's Guide, Release 12.2 — «Transaction Entries». Registro DOC-2026-0018.",
    },
    {
      id: "r2",
      label:
        "Procedimiento interno de conciliación de facturas, v5. Registro DOC-2026-0021.",
    },
    {
      id: "r3",
      label:
        "Registro de diagnóstico de interfaz INV→AR, v2. Registro DOC-2026-0034.",
    },
    {
      id: "r4",
      label:
        "Nota técnica sobre ejecución de programas concurrentes, v1. Registro DOC-2026-0040.",
    },
  ]);

  /* ── Collapsible TOC: open while the layout keeps a side rail ── */
  let rootEl: HTMLDivElement | undefined;
  let tocOpen = $state(true);
  onMount(() => {
    if (!rootEl || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      tocOpen = (entries[0]?.contentRect.width ?? 0) >= 768;
    });
    ro.observe(rootEl);
    return () => ro.disconnect();
  });

  /* ── Simulated actions: every visible control has observable behavior ── */
  let modalOpen = $state(false);
  let modalTitle = $state("");
  let modalLines = $state<string[]>([]);
  let converseOpen = $state(false);

  const actionNotes: Partial<
    Record<WikiAction, { title: string; lines: string[] }>
  > = {
    edit: {
      title: "Editar artículo",
      lines: [
        "La edición crea una nueva versión en borrador desde la versión vigente.",
        `Ya existe un borrador abierto (v${d.version.draftNumber}): la acción abre ese borrador, no crea otro (un solo borrador por artículo).`,
        "La versión publicada v3 permanece visible hasta que se publique su reemplazo.",
      ],
    },
    share: {
      title: "Compartir artículo",
      lines: [
        `Vista previa: artículo ${d.article.id}, versión ${d.version.number}, clasificación «${d.article.classification}», audiencia «${d.article.audience}».`,
        `Se comparten ${availableSources.length} fuentes autorizadas; «Extracto conciliado de cuenta por cobrar» no está disponible para este lector y queda excluida.`,
        "Compartir no publica, no aprueba y no concede acceso a las fuentes privadas.",
      ],
    },
    report: {
      title: "Reportar problema",
      lines: [
        "Cualquier lector puede reportar un problema: abre un formulario corto que crea una incidencia editorial.",
        "El reporte queda asociado a la versión exacta que se está consultando (v3).",
      ],
    },
    withdraw: {
      title: "Retirar de consulta",
      lines: [
        "Acción de gestión: exige motivo obligatorio y confirmación crítica («CONFIRMAR»).",
        "El bloqueo de la consulta ordinaria es inmediato; el historial de versiones se conserva.",
        "Un artículo publicado no puede archivarse sin retirarse antes.",
      ],
    },
  };

  function openAction(action: WikiAction) {
    const note = actionNotes[action];
    if (!note) return;
    modalTitle = note.title;
    modalLines = note.lines;
    modalOpen = true;
  }

  function openRestore(version: number) {
    modalTitle = `Restaurar versión ${version} como borrador`;
    modalLines = [
      `Se crearía una nueva versión en borrador a partir de la versión ${version}.`,
      "La restauración nunca modifica el historial ni republica nada: la nueva versión debe pasar por revisión, aprobación y publicación.",
    ];
    modalOpen = true;
  }

  const sqlExample = `-- Solo lectura: diferencias entre movimientos INV y asientos AR.
-- Ejecutar con un usuario de consulta; nunca en sesiones de captura.
SELECT m.transaction_id,
       m.transaction_type,
       m.transaction_date,
       r.receipt_number,
       (m.quantity * m.unit_cost) AS inventory_value
  FROM mtl_transactions m
  JOIN ra_customer_trx_all r
    ON r.interface_line_id = m.transaction_id
 WHERE m.organization_id = :org_id
   AND m.transaction_date BETWEEN :from_date AND :to_date
 ORDER BY m.transaction_date, m.transaction_id;`;
</script>

<div class="scenario scenario-wiki" bind:this={rootEl}>
  <strata-page-header
    heading={d.article.title}
    subheading={d.article.summary}
    size="large"
  >
    <div slot="breadcrumb">
      <strata-breadcrumb
        items={breadcrumbItems}
        label="Ruta del artículo"
      ></strata-breadcrumb>
    </div>
    <div slot="meta" class="wiki-header-meta">
      <div class="meta-group meta-state">
        <strata-badge label={editorial.label} tone={editorial.tone}></strata-badge>
        <strata-badge label={d.article.classification} hue="auto"></strata-badge>
      </div>
      <strata-description-list label="Metadatos del artículo">
        <div>
          <dt>Tipo</dt>
          <dd>
            {d.article.type} · {d.article.category}
          </dd>
        </div>
        <div>
          <dt>Versión</dt>
          <dd>
            v{d.version.number} publicada · borrador v{d.version.draftNumber} abierto
          </dd>
        </div>
        <div>
          <dt>Audiencia</dt>
          <dd>{d.article.audience}</dd>
        </div>
        <div>
          <dt>Autor</dt>
          <dd>{d.article.author}</dd>
        </div>
        <div>
          <dt>Publicación</dt>
          <dd>{d.article.publishedAt}</dd>
        </div>
        <div>
          <dt>Última revisión</dt>
          <dd>{d.article.lastReviewAt}</dd>
        </div>
      </strata-description-list>
    </div>
    <div slot="actions" class="wiki-profile">
      <strata-select
        label="Perfil de demostración"
        value={profile.id}
        options={d.profiles.map((p) => ({ value: p.id, label: p.label }))}
        onstrata-change={onProfileChange}
      ></strata-select>
      <small
        >{profile.description} Las acciones visibles provienen de
        allowed_actions.</small
      >
    </div>
  </strata-page-header>

  <strata-alert
    tone="info"
    message="Escenario de demostración: todos los datos son sintéticos y no provienen de un sistema operativo."
  ></strata-alert>
  {#if d.article.nextReviewOverdue}
    <strata-alert
      tone="warning"
      message={`Pendiente de revisión: la fecha de próxima revisión (${d.article.nextReviewAt}) está superada. El artículo sigue disponible para su audiencia autorizada.`}
    ></strata-alert>
  {/if}

  <strata-card class="wiki-applicability" variant="outlined" size="compact">
    <div slot="header">
      <strata-section-header
        heading="Contexto técnico y aplicabilidad"
        level="2"
        bare
      ></strata-section-header>
    </div>
    <strata-description-list
      label="Contexto técnico y aplicabilidad"
      divider
    >
      <div>
        <dt>Producto o tecnología</dt>
        <dd>{d.technicalContext.product}</dd>
      </div>
      <div>
        <dt>Sistema</dt>
        <dd>{d.technicalContext.system}</dd>
      </div>
      <div>
        <dt>Instancia</dt>
        <dd>{d.technicalContext.instance}</dd>
      </div>
      <div>
        <dt>Ambiente</dt>
        <dd>{d.technicalContext.environment}</dd>
      </div>
      <div>
        <dt>Versión</dt>
        <dd>{d.technicalContext.release}</dd>
      </div>
      <div>
        <dt>Módulo funcional</dt>
        <dd>{d.technicalContext.module}</dd>
      </div>
    </strata-description-list>
  </strata-card>

  <strata-reading-progress
    target="#wiki-article-body"
    placement="inline"
    label="Progreso de lectura"
  ></strata-reading-progress>

  <strata-page-layout>
    <strata-sticky
      slot="aside-start"
      class="wiki-toc-pin"
      position="top"
      offset="16"
      min-width="768"
    >
      <strata-accordion class="wiki-toc-accordion" variant="default">
        <strata-accordion-item open={tocOpen}>
          <span slot="header">Contenido</span>
          <strata-toc
            target="#wiki-article-body"
            variant="rail"
            levels="2-3"
            label="Contenido"
            numbered
            collapsible
            progress
          ></strata-toc>
        </strata-accordion-item>
      </strata-accordion>
    </strata-sticky>

    <!-- Progress, TOC and reading time cover only the knowledge body:
         header, applicability, rails, versions and actions stay out. -->
    <div id="wiki-article-body">
      <strata-reading-time
        target="#wiki-article-body"
        label="min de lectura"
        show-words
        exclude="strata-reading-time"
      ></strata-reading-time>
      <strata-prose class="wiki-prose">
        <p>
          El procedimiento parte de los movimientos de inventario del período y los
          confronta con los asientos de cuentas por cobrar generados por las interfaces,
          dejando evidencia suficiente para cerrar el caso o escalarlo a auditoría.
        </p>

        <h2 id="contexto">Contexto y alcance</h2>
        <p>
          Este procedimiento concilia los movimientos de inventario registrados en Oracle
          EBS con los asientos generados en cuentas por cobrar, con el fin de detectar
          diferencias antes del cierre contable. Aplica a transacciones de los módulos
          Inventory y Receivables del ambiente {d.technicalContext.instance}.
        </p>
        <ul>
          <li>
            Entradas y salidas de almacén, transferencias y ajustes con costo.
          </li>
          <li>
            Facturas de cliente y notas de crédito originadas en Order Management.
          </li>
          <li>
            Interfaces y programas concurrentes que trasladan movimientos entre módulos.
          </li>
        </ul>
        <p>
          El alcance excluye la conciliación bancaria y los asientos de impuestos; para
          esos casos se usan los procedimientos específicos de tesorería.
        </p>

        <h2 id="diagnostico">Diagnóstico de diferencias</h2>
        <p>
          Antes de corregir cualquier diferencia, identifica su origen siguiendo este
          orden. Cada paso genera evidencia que debe conservarse para el caso o la
          auditoría.
        </p>
        <ol>
          <li>
            Registra el identificador de transacción, la organización y la fecha contable
            del movimiento en inventario.
          </li>
          <li>
            Verifica si existe el asiento correspondiente en cuentas por cobrar y su
            estado de contabilización.
          </li>
          <li>
            Revisa los logs de las interfaces INV→AR y la ejecución de los programas
            concurrentes del período.
          </li>
          <li>
            Contrasta el importe valuado del movimiento con el importe facturado; una
            diferencia de redondeo menor a la unidad monetaria se documenta, no se ajusta.
          </li>
        </ol>
        <h3 id="senales">Señales tempranas de diferencia</h3>
        <p>
          Una diferencia pequeña pero sistemática en el importe valuado suele indicar un
          costo congelado desactualizado en el subinventario, no un error de interfaz.
          Verifica el costo vigente antes de escalar el caso.
        </p>
        <p>
          El registro de diagnóstico de la interfaz<strata-cite
            ref="r3"
            format="numeric"
          ></strata-cite>
          resume los motivos más frecuentes por los que un movimiento no genera asiento.
        </p>

        <h2 id="conciliacion">Conciliación de movimientos</h2>
        <p>
          La conciliación compara movimiento a movimiento, no totales agregados. La
          siguiente tabla resume los estados posibles y la acción esperada.
        </p>
        <strata-data-table responsive="auto" striped>
          <table>
            <caption>
              Estados de conciliación entre movimientos de inventario y asientos
              de cuentas por cobrar
            </caption>
            <thead>
              <tr>
                <th scope="col">Estado del movimiento</th>
                <th scope="col">Asiento en CxC</th>
                <th scope="col">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="Estado del movimiento">
                  Facturado e interfaceado
                </td>
                <td data-label="Asiento en CxC">Contabilizado</td>
                <td data-label="Acción">
                  Conciliado; registrar evidencia.
                </td>
              </tr>
              <tr>
                <td data-label="Estado del movimiento">
                  Facturado, pendiente de interface
                </td>
                <td data-label="Asiento en CxC">No generado</td>
                <td data-label="Acción">
                  Verificar programa concurrente; no forzar la interfaz.
                </td>
              </tr>
              <tr>
                <td data-label="Estado del movimiento">
                  Movimiento sin factura asociada
                </td>
                <td data-label="Asiento en CxC">No aplica</td>
                <td data-label="Acción">
                  Revisar si corresponde a nota de crédito o ajuste<strata-cite
                    ref="r2"
                    format="numeric"
                  ></strata-cite>.
                </td>
              </tr>
              <tr>
                <td data-label="Estado del movimiento">
                  Asiento sin movimiento de inventario
                </td>
                <td data-label="Asiento en CxC">Contabilizado</td>
                <td data-label="Acción">
                  Escalar al caso de investigación; posible duplicado.
                </td>
              </tr>
            </tbody>
          </table>
        </strata-data-table>
        <strata-code-block
          language="sql"
          filename="conciliacion-inv-ar.sql"
          label="Consulta de ejemplo, solo lectura"
          code={sqlExample}
        ></strata-code-block>
        <p>
          La consulta anterior es ilustrativa: ajústala al esquema y a los privilegios de
          solo lectura de tu instancia antes de usarla. Nunca ejecutes SQL de escritura
          desde una vista de lectura.
        </p>

        <h2 id="interfaces">Interfaces y programas concurrentes</h2>
        <p>
          Las diferencias suelen concentrarse en los procesos que trasladan datos entre
          Inventory y Receivables. Revisa en este orden:
        </p>
        <ul>
          <li>
            Estado de los programas concurrentes de la ventana del período de
            conciliación.
          </li>
          <li>
            Errores registrados en los logs de la interfaz y su reprogramación.
          </li>
          <li>
            Secuencias de documentos duplicadas o saltadas por reprocesos manuales.
          </li>
        </ul>
        <h3 id="cola-concurrentes">
          Estado de la cola de programas concurrentes
        </h3>
        <p>
          Distingue «En curso» de «Error»: solo los errores con reintento automático
          pendiente justifican una reprogramación manual; el resto requiere análisis del
          log antes de cualquier acción.
        </p>
        <p>
          La nota técnica sobre ejecución de programas concurrentes<strata-cite
            ref="r4"
            format="numeric"
          ></strata-cite>
          detalla cómo interpretar el estado «En curso» frente a «Error» en la cola.
        </p>
        <strata-alert
          tone="warning"
          message="No reproceses una interfaz con errores sin conservar el log previo: la evidencia es requisito del caso y de la auditoría."
        ></strata-alert>

        <h2 id="evidencia">Evidencia y registros</h2>
        <p>
          Cada conciliación debe dejar evidencia reconstruible: identificadores de
          transacción, capturas o exportaciones de las pantallas de consulta, logs de
          programas concurrentes y la tabla de diferencias con su resolución. El manual
          de Inventory define los campos obligatorios del asiento<strata-cite
            ref="r1"
            format="numeric"
          ></strata-cite>,
          y el procedimiento interno fija el formato de la tabla de diferencias<strata-cite
            ref="r2"
            format="numeric"
          ></strata-cite>.
        </p>
        <strata-alert
          tone="info"
          message="Las fuentes marcadas como Provisional deben contrastarse antes de citarlas en un caso de auditoría."
        ></strata-alert>

        <h2 id="cierre">Criterios de cierre y seguimiento</h2>
        <p>La conciliación se considera cerrada cuando:</p>
        <ul>
          <li>
            Todas las diferencias están clasificadas con causa y responsable.
          </li>
          <li>
            La evidencia quedó adjunta al caso o al artículo de seguimiento.
          </li>
          <li>
            Las fuentes provisionales citadas fueron confirmadas o sustituidas.
          </li>
        </ul>
        <p>
          Si una diferencia se repite en períodos consecutivos, abre un caso de
          investigación y relaciona este artículo como contexto.
        </p>

        <strata-references
          heading="Referencias"
          items={references}
        ></strata-references>
      </strata-prose>
    </div>

    <div slot="aside-end" class="wiki-rail">
      <section class="rail-block">
        <strata-section-header
          heading="Procedencia"
          level="2"
          size="small"
          bare
        ></strata-section-header>
        <strata-provenance
          label="Cadena de procedencia del artículo"
          items={provenanceItems}
        ></strata-provenance>
      </section>

      <strata-accordion class="wiki-groups" variant="bordered" multiple>
        <strata-accordion-item open>
          <span slot="header">
            Fuentes y evidencias · {d.sources.length}
          </span>
          <div class="group-body">
            <strata-list
              divided
              density="compact"
              label="Fuentes y evidencias del artículo"
            >
              {#each d.sources as source}
                {#if source.access === "unavailable"}
                  <strata-list-item>
                    <span slot="description"
                      >Fuente no disponible para ti</span
                    >
                  </strata-list-item>
                {:else}
                  <strata-list-item>
                    <span slot="title">{source.title}</span>
                    <span slot="description"
                      >{source.kind} · {source.reference} · v{source.version} ·
                      {source.date}</span
                    >
                    <span slot="meta">Acceso: disponible</span>
                    <strata-badge
                      slot="trailing"
                      label={validationMeta[source.validation].label}
                      tone={validationMeta[source.validation].tone}
                    ></strata-badge>
                  </strata-list-item>
                {/if}
              {/each}
            </strata-list>
            <p class="rail-note">
              La validación de cada fuente es una dimensión independiente: la
              aprobación del artículo no convierte sus fuentes en oficiales.
            </p>
          </div>
        </strata-accordion-item>

        {#each relationGroups as group (group.kind)}
          <strata-accordion-item>
            <span slot="header">{group.label} · {group.items.length}</span>
            <div class="group-body">
              <strata-list divided density="compact" label={group.label}>
                {#each group.items as relation}
                  <strata-list-item>
                    <span slot="title">{relation.title}</span>
                    <span slot="description">{relation.meta}</span>
                    {#if relation.validation}
                      <strata-badge
                        slot="trailing"
                        label={validationMeta[relation.validation].label}
                        tone={validationMeta[relation.validation].tone}
                      ></strata-badge>
                    {/if}
                  </strata-list-item>
                {/each}
              </strata-list>
              <p class="rail-note">
                Las relaciones no conceden acceso: cada recurso mantiene su propia
                autorización.
              </p>
            </div>
          </strata-accordion-item>
        {/each}
      </strata-accordion>
    </div>
  </strata-page-layout>

  <section class="wiki-versions" id="wiki-versions">
    <strata-section-header
      heading="Historial de versiones"
      subheading="Versiones inmutables; restaurar crea un borrador nuevo, nunca modifica el historial."
      level="2"
    ></strata-section-header>
    <strata-accordion variant="bordered" multiple>
      {#each d.versions as versionEntry (versionEntry.version)}
        {@const vmeta = editorialMeta[versionEntry.state]}
        <strata-accordion-item open={versionEntry.version === d.version.number}>
          <span slot="header">
            Versión {versionEntry.version} · {vmeta.label} · {versionEntry.date}
          </span>
          <div class="version-body">
            <p><strong>{versionEntry.author}</strong> — {versionEntry.reason}</p>
            <strata-badge label={vmeta.label} tone={vmeta.tone}></strata-badge>
            {#if versionEntry.version === d.version.number}
              <p class="version-note">
                Versión publicada vigente: es la que se está consultando.
              </p>
            {/if}
            {#if versionEntry.approval}
              <p class="version-approval">{versionEntry.approval}</p>
            {/if}
            {#if versionEntry.version !== d.version.number && allowed("edit")}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <strata-button
                size="small"
                variant="outlined"
                label="Restaurar como borrador"
                onclick={() => openRestore(versionEntry.version)}
              ></strata-button>
            {/if}
          </div>
        </strata-accordion-item>
      {/each}
    </strata-accordion>
  </section>

  <div class="wiki-actions">
    <strata-form-actions class="actions-utility">
      {#if allowed("history")}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="outlined"
          label="Historial"
          href="#wiki-versions"
        ></strata-button>
      {/if}
      {#if allowed("report")}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="text"
          label="Reportar problema"
          onclick={() => openAction("report")}
        ></strata-button>
      {/if}
      {#if allowed("withdraw")}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="outlined"
          color="error"
          label="Retirar de consulta"
          onclick={() => openAction("withdraw")}
        ></strata-button>
      {/if}
    </strata-form-actions>
    <strata-form-actions class="actions-primary">
      {#if allowed("edit")}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="filled"
          label="Editar"
          onclick={() => openAction("edit")}
        ></strata-button>
      {/if}
      {#if allowed("share")}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="outlined"
          label="Compartir"
          onclick={() => openAction("share")}
        ></strata-button>
      {/if}
      {#if allowed("converse")}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="tonal"
          label="Conversar sobre esto"
          onclick={() => (converseOpen = true)}
        ></strata-button>
      {/if}
    </strata-form-actions>
  </div>

  <strata-back-to-top
    variant="floating"
    label="Volver arriba"
    target="#wiki-article-body"
  ></strata-back-to-top>

  <strata-modal
    open={modalOpen}
    title={modalTitle}
    show-close
    onmodal-close={() => (modalOpen = false)}
  >
    <div class="modal-body">
      {#each modalLines as line}
        <p>{line}</p>
      {/each}
      <p class="modal-note">
        Acción simulada con fines de demostración: el contrato real lo decide el
        servidor a través de allowed_actions.
      </p>
      <strata-form-actions>
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="filled"
          label="Cerrar"
          onclick={() => (modalOpen = false)}
        ></strata-button>
      </strata-form-actions>
    </div>
  </strata-modal>

  <strata-modal
    open={converseOpen}
    title="Conversar sobre este artículo"
    show-close
    onmodal-close={() => (converseOpen = false)}
  >
    <div class="modal-body">
      <p>
        Demostración simulada de la conexión Wiki → Chat: se iniciaría o
        continuaría una conversación con este artículo como contexto autorizado.
      </p>
      <strata-description-list label="Contexto que se compartiría">
        <dl>
          <div>
            <dt>Artículo</dt>
            <dd>{d.article.id} · {d.article.title}</dd>
          </div>
          <div>
            <dt>Versión</dt>
            <dd>v{d.version.number} publicada</dd>
          </div>
          <div>
            <dt>Clasificación</dt>
            <dd>{d.article.classification}</dd>
          </div>
          <div>
            <dt>Audiencia</dt>
            <dd>{d.article.audience}</dd>
          </div>
          <div>
            <dt>Fuentes autorizadas</dt>
            <dd>
              {availableSources.length} de {d.sources.length} registradas; la
              evidencia bancaria no está disponible para este lector y queda
              excluida.
            </dd>
          </div>
        </dl>
      </strata-description-list>
      <p class="modal-note">
        No se comparte el artículo completo ni se heredan sus permisos: el
        servidor autoriza cada recurso por separado en la conversación.
      </p>
      <strata-form-actions>
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <strata-button
          variant="filled"
          label="Cerrar"
          onclick={() => (converseOpen = false)}
        ></strata-button>
      </strata-form-actions>
    </div>
  </strata-modal>
</div>

<style>
  .scenario-wiki {
    --strata-editorial-measure: 72ch;
    display: grid;
    gap: 1.25rem;
  }
  .wiki-header-meta {
    display: grid;
    gap: 0.35rem;
  }
  .meta-state {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .wiki-header-meta strata-description-list {
    font-size: 0.8rem;
  }
  .wiki-profile {
    display: grid;
    gap: 0.35rem;
    justify-items: end;
    max-width: 16rem;
  }
  .wiki-profile small {
    color: var(--strata-color-text-secondary);
    font-size: 0.72rem;
    line-height: 1.35;
    text-align: right;
  }
  /* The applicability card keeps a contained measure so the description
     list's term/value tracks stay readable instead of spanning the stage. */
  .wiki-applicability {
    max-width: 46rem;
  }
  .wiki-rail {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }
  .rail-block {
    display: grid;
    gap: 0.6rem;
    min-width: 0;
  }
  .wiki-groups {
    display: grid;
    gap: 0.5rem;
  }
  .group-body {
    display: grid;
    gap: 0.35rem;
    padding-top: 0.5rem;
  }
  .rail-note {
    margin: 0.25rem 0 0;
    color: var(--strata-color-text-secondary);
    font-size: 0.72rem;
    line-height: 1.45;
  }
  .wiki-versions {
    display: grid;
    gap: 0.75rem;
  }
  .version-body {
    display: grid;
    gap: 0.5rem;
    justify-items: start;
  }
  .version-body p {
    margin: 0;
  }
  .version-note {
    color: var(--strata-color-text-secondary);
    font-size: 0.78rem;
    font-style: italic;
  }
  .version-approval {
    color: var(--strata-color-text-secondary);
    font-size: 0.78rem;
  }
  .wiki-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }
  .modal-body {
    display: grid;
    gap: 0.75rem;
  }
  .modal-body p {
    margin: 0;
  }
  .modal-note {
    color: var(--strata-color-text-secondary);
    font-size: 0.78rem;
  }
  /* Reading polish scoped to this scenario: wider measure comes from
     --strata-editorial-measure above; here only rhythm and density. */
  .wiki-prose h2 {
    margin-top: 2.4em;
  }
  .wiki-prose h3 {
    margin-top: 1.9em;
  }
  .wiki-prose strata-code-block,
  .wiki-prose strata-alert {
    display: block;
    margin: 1.3em 0;
  }
  .wiki-prose strata-references {
    margin-top: 2em;
  }
  @media (max-width: 40rem) {
    .wiki-actions {
      flex-direction: column;
      align-items: stretch;
    }
    .wiki-actions strata-form-actions {
      justify-content: flex-start;
    }
  }
</style>
