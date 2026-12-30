import type { Component } from "svelte";
import EditorialArticle from "./scenarios/EditorialArticle.svelte";
import WikiArticle from "./scenarios/WikiArticle.svelte";
import Social from "./scenarios/Social.svelte";
import DataScenario from "./scenarios/Data.svelte";
import FormsScenario from "./scenarios/Forms.svelte";
import SortableKanban from "./scenarios/SortableKanban.svelte";
import Workspace from "./scenarios/Workspace.svelte";

export interface ScenarioDef {
  id: string;
  name: string;
  description: string;
  component: Component;
}

export const scenarios: readonly ScenarioDef[] = [
  {
    id: "workspace",
    name: "Espacio de conocimiento",
    description:
      "Shell de aplicación con navegación, búsqueda, actividad editorial y cola de revisión.",
    component: Workspace,
  },
  {
    id: "editorial-article",
    name: "Artículo editorial",
    description:
      "Portada de revista: cabecera, meta, tags, cuerpo, galería, autor y navegación.",
    component: EditorialArticle,
  },
  {
    id: "wiki-article",
    name: "Artículo wiki",
    description:
      "Vista de consulta gobernada: versión, audiencia, aplicabilidad, procedencia, relaciones, historial y acciones por capacidad.",
    component: WikiArticle,
  },
  {
    id: "social",
    name: "Interacción social",
    description:
      "Autor, colaboración editorial y discusión de documentación mediante comentarios y respuestas.",
    component: Social,
  },
  {
    id: "data",
    name: "Componentes de datos",
    description:
      "Tabla, paginación, filtros, índice, ranking y tarjetas con datos coherentes.",
    component: DataScenario,
  },
  {
    id: "forms",
    name: "Formularios",
    description:
      "Todos los controles de formulario agrupados en secciones, con validación en vivo.",
    component: FormsScenario,
  },
  {
    id: "sortable-kanban",
    name: "Flujo Kanban",
    description:
      "Listas conectadas con arrastre entre columnas, controles de movimiento accesibles y eventos en vivo.",
    component: SortableKanban,
  },
];

export function scenarioById(id: string): ScenarioDef | undefined {
  return scenarios.find((s) => s.id === id);
}
