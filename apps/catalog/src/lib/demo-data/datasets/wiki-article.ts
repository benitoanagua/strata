/**
 * Synthetic demo data for the "Artículo wiki" scenario (MamayaWiki SCR-W03).
 *
 * Everything here is deterministic and hand-curated: the article is a
 * fictional knowledge record about Oracle E-Business Suite. No value is a
 * real operational record — the scenario exists to demonstrate the reading
 * contract (version, editorial state, audience, provenance, relations and
 * capability-driven actions), not to ship real data.
 */

export type WikiEditorialState =
  | "Draft"
  | "InReview"
  | "ChangesRequested"
  | "Approved"
  | "Published"
  | "Superseded"
  | "Withdrawn"
  | "Archived";

/** Validation dimension — orthogonal to the editorial state (UXC-19). */
export type WikiValidationState = "PROVISIONAL" | "CONFIRMED" | "OFFICIAL";

export interface WikiSource {
  id: string;
  title: string;
  kind: string;
  reference: string;
  version: string;
  date: string;
  validation: WikiValidationState;
  /** Whether the current reader profile can open this source. */
  access: "available" | "unavailable";
}

export interface WikiRelation {
  id: string;
  kind: "asset" | "evidence" | "case" | "conversation" | "article";
  title: string;
  meta: string;
  validation?: WikiValidationState;
  /** Real in-catalog destination, when one exists. */
  href?: string;
}

export interface WikiProvenanceStep {
  id: string;
  title: string;
  kind: string;
  actor: string;
  date: string;
  relation: string;
  hue?: "blue" | "green" | "violet" | "orange";
  href?: string;
}

export interface WikiVersionEntry {
  version: number;
  date: string;
  author: string;
  reason: string;
  state: WikiEditorialState;
  approval?: string;
}

/** Capability contract as served by the server (`allowed_actions`). */
export type WikiAction =
  | "read"
  | "edit"
  | "share"
  | "history"
  | "converse"
  | "report"
  | "withdraw"
  | "archive"
  | "delete";

export interface WikiCapabilityProfile {
  id: string;
  label: string;
  description: string;
  allowedActions: WikiAction[];
}

export interface WikiArticleDemo {
  organization: { name: string };
  article: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    type: string;
    classification: string;
    audience: string;
    author: string;
    publishedAt: string;
    lastReviewAt: string;
    nextReviewAt: string;
    nextReviewOverdue: boolean;
  };
  editorialState: WikiEditorialState;
  /** Version being consulted; a newer draft may coexist (UXC-08). */
  version: {
    number: number;
    state: "published" | "draft";
    draftNumber?: number;
  };
  technicalContext: {
    product: string;
    system: string;
    instance: string;
    environment: string;
    release: string;
    module: string;
  };
  sources: WikiSource[];
  relations: WikiRelation[];
  provenance: WikiProvenanceStep[];
  versions: WikiVersionEntry[];
  profiles: WikiCapabilityProfile[];
}

export const wikiArticle: WikiArticleDemo = {
  organization: { name: "Almacenes del Norte (sintético)" },
  article: {
    id: "art-0157",
    slug: "conciliacion-inventario-cxc",
    title: "Conciliación de movimientos de inventario y cuentas por cobrar",
    summary:
      "Procedimiento para conciliar los movimientos de inventario de Oracle EBS con los asientos de cuentas por cobrar, identificar diferencias en interfaces y documentar la evidencia de cierre.",
    category: "Cuentas por cobrar",
    type: "Procedimiento",
    classification: "Uso interno",
    audience:
      "Personas seleccionadas: Finanzas, Operaciones e interna de auditoría",
    author: "Laura Cárdenas",
    publishedAt: "2026-10-28",
    lastReviewAt: "2026-11-14",
    nextReviewAt: "2026-12-01",
    nextReviewOverdue: true,
  },
  editorialState: "Published",
  version: { number: 3, state: "published", draftNumber: 4 },
  technicalContext: {
    product: "Oracle E-Business Suite",
    system: "Oracle EBS",
    instance: "PROD",
    environment: "Producción",
    release: "R12.2",
    module: "Inventory (INV)",
  },
  sources: [
    {
      id: "src-manual-inv",
      title: "Oracle E-Business Suite · Inventory User's Guide",
      kind: "Manual",
      reference: "DOC-2026-0018",
      version: "Rel 12.2",
      date: "2026-08-11",
      validation: "OFFICIAL",
      access: "available",
    },
    {
      id: "src-proc-conc",
      title: "Procedimiento interno de conciliación de facturas",
      kind: "Procedimiento",
      reference: "DOC-2026-0021",
      version: "v5",
      date: "2026-09-30",
      validation: "CONFIRMED",
      access: "available",
    },
    {
      id: "src-reg-diag",
      title: "Registro de diagnóstico de interfaz INV→AR",
      kind: "Registro de diagnóstico",
      reference: "DOC-2026-0034",
      version: "v2",
      date: "2026-10-02",
      validation: "PROVISIONAL",
      access: "available",
    },
    {
      id: "src-nota-tec",
      title: "Nota técnica sobre programas concurrentes",
      kind: "Nota técnica",
      reference: "DOC-2026-0040",
      version: "v1",
      date: "2026-10-09",
      validation: "CONFIRMED",
      access: "available",
    },
    {
      id: "src-evidencia-bancaria",
      title: "Extracto conciliado de cuenta por cobrar",
      kind: "Evidencia",
      reference: "DOC-2026-0051",
      version: "—",
      date: "2026-10-15",
      validation: "PROVISIONAL",
      access: "unavailable",
    },
  ],
  relations: [
    {
      id: "rel-activo-extracto",
      kind: "asset",
      title: "Extracto de interfaz Inventory → Receivables (octubre)",
      meta: "Activo · v3 · 2026-10-31",
      validation: "CONFIRMED",
    },
    {
      id: "rel-evidencia-log",
      kind: "evidence",
      title: "Log del programa concurrente Create Accounting",
      meta: "Evidencia · 2026-11-02",
      validation: "PROVISIONAL",
    },
    {
      id: "rel-caso-cierre",
      kind: "case",
      title: "Caso CS-1042 · Cierre contable de octubre",
      meta: "Caso · vinculado como procedencia",
    },
    {
      id: "rel-conv-origen",
      kind: "conversation",
      title: "Conversación «Diferencias en nota de crédito 4412»",
      meta: "Conversación · origen del artículo",
    },
    {
      id: "rel-art-previo",
      kind: "article",
      title: "Diagnóstico de interfaces entre Order Management e Inventory",
      meta: "Artículo · misma categoría",
    },
    {
      id: "rel-art-trece",
      kind: "article",
      title: "Trazabilidad de facturas y documentos tributarios",
      meta: "Artículo · mismo módulo",
    },
  ],
  provenance: [
    {
      id: "prov-conv",
      title: "Conversación «Diferencias en nota de crédito 4412»",
      kind: "Conversación",
      actor: "M. Ríos",
      date: "2026-10-12",
      relation: "Origen",
      hue: "blue",
    },
    {
      id: "prov-caso",
      title: "Caso CS-1042 · Cierre contable de octubre",
      kind: "Caso",
      actor: "Equipo de Finanzas",
      date: "2026-10-20",
      relation: "Contexto",
      hue: "green",
    },
    {
      id: "prov-fuente",
      title: "Procedimiento interno de conciliación de facturas",
      kind: "Fuente",
      actor: "L. Cárdenas",
      date: "2026-09-30",
      relation: "Base documental",
      hue: "orange",
    },
    {
      id: "prov-art",
      title: "Artículo art-0157 · versión 3",
      kind: "Artículo",
      actor: "L. Cárdenas",
      date: "2026-10-28",
      relation: "Este artículo",
      hue: "violet",
    },
  ],
  versions: [
    {
      version: 3,
      date: "2026-10-28",
      author: "Laura Cárdenas",
      reason:
        "Incorpora el criterio de conciliación de notas de crédito y la tabla de causas frecuentes.",
      state: "Published",
      approval: "Aprobada por R. Salas el 2026-10-27",
    },
    {
      version: 2,
      date: "2026-09-15",
      author: "Laura Cárdenas",
      reason:
        "Primera publicación del procedimiento tras la revisión del caso CS-0987.",
      state: "Superseded",
      approval: "Aprobada por R. Salas el 2026-09-14",
    },
    {
      version: 1,
      date: "2026-08-02",
      author: "Diego Paredes",
      reason:
        "Borrador inicial capturado desde una conversación del equipo de operaciones.",
      state: "Superseded",
    },
  ],
  profiles: [
    {
      id: "lector",
      label: "Lector",
      description: "Consulta y navegación; sin acciones editoriales.",
      allowedActions: ["read", "history", "converse", "report"],
    },
    {
      id: "editor",
      label: "Editor autorizado",
      description: "Lectura, historial, edición y compartición.",
      allowedActions: [
        "read",
        "edit",
        "share",
        "history",
        "converse",
        "report",
      ],
    },
    {
      id: "responsable",
      label: "Responsable editorial",
      description: "Todas las acciones autorizadas sobre el artículo.",
      allowedActions: [
        "read",
        "edit",
        "share",
        "history",
        "converse",
        "report",
        "withdraw",
      ],
    },
  ],
};
