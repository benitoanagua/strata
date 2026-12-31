import type { Component } from "svelte";

export interface ScenarioDef {
  id: string;
  name: string;
  description: string;
  load: () => Promise<{ default: Component }>;
}

export const scenarios: readonly ScenarioDef[] = [
  {
    id: "workspace",
    name: "Espacio de conocimiento",
    description:
      "Shell de aplicación con navegación, búsqueda, actividad editorial y cola de revisión.",
    load: () => import("./scenarios/Workspace.svelte"),
  },
  {
    id: "editorial-article",
    name: "Artículo editorial",
    description:
      "Portada de revista: cabecera, meta, tags, cuerpo, galería, autor y navegación.",
    load: () => import("./scenarios/EditorialArticle.svelte"),
  },
  {
    id: "wiki-article",
    name: "Artículo wiki",
    description:
      "Vista de consulta gobernada: versión, audiencia, aplicabilidad, procedencia, relaciones, historial y acciones por capacidad.",
    load: () => import("./scenarios/WikiArticle.svelte"),
  },
  {
    id: "social",
    name: "Interacción social",
    description:
      "Autor, colaboración editorial y discusión de documentación mediante comentarios y respuestas.",
    load: () => import("./scenarios/Social.svelte"),
  },
  {
    id: "data",
    name: "Componentes de datos",
    description:
      "Tabla, paginación, filtros, índice, ranking y tarjetas con datos coherentes.",
    load: () => import("./scenarios/Data.svelte"),
  },
  {
    id: "forms",
    name: "Formularios",
    description:
      "Todos los controles de formulario agrupados en secciones, con validación en vivo.",
    load: () => import("./scenarios/Forms.svelte"),
  },
  {
    id: "sortable-kanban",
    name: "Flujo Kanban",
    description:
      "Listas conectadas con arrastre entre columnas, controles de movimiento accesibles y eventos en vivo.",
    load: () => import("./scenarios/SortableKanban.svelte"),
  },
];

export function scenarioById(id: string): ScenarioDef | undefined {
  return scenarios.find((s) => s.id === id);
}
