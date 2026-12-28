import type { Faker } from "@faker-js/faker";
import type { DemoAuthor } from "./authors";
import { betweenDays, formatEs } from "../dates";

export interface DemoAuditEvent {
  id: string;
  user: string;
  userId: string;
  action: string;
  element: string;
  elementType: string;
  timestamp: string;
  date: string;
  time: string;
  details?: string;
}

const AUDIT_ACTIONS: { action: string; elementType: string }[] = [
  { action: "Publicó artículo", elementType: "Artículo" },
  { action: "Envió a revisión", elementType: "Artículo" },
  { action: "Solicitó cambios", elementType: "Artículo" },
  { action: "Aprobó propuesta", elementType: "Propuesta" },
  { action: "Rechazó propuesta", elementType: "Propuesta" },
  { action: "Verificó fuente", elementType: "Fuente" },
  { action: "Actualizó activo", elementType: "Activo" },
  { action: "Creó artículo", elementType: "Artículo" },
  { action: "Eliminó activo", elementType: "Activo" },
  { action: "Modificó configuración", elementType: "Espacio de trabajo" },
];

const AUDIT_ELEMENTS: { element: string; details?: string }[] = [
  {
    element: "Conciliación de movimientos de inventario",
    details: "Estado cambiado a Publicado",
  },
  {
    element: "Diagnóstico de interfaces OM–INV",
    details: "Enviado a revisión editorial",
  },
  {
    element: "Trazabilidad de facturas electrónicas",
    details: "Cambios solicitados por el revisor",
  },
  {
    element: "Procedimiento de conciliación de inventario",
    details: "Propuesta aprobada por el editor",
  },
  {
    element: "Integración de interfaces Order Management",
    details: "Propuesta rechazada, requiere ajustes",
  },
  {
    element: "Oracle EBS · Inventory User's Guide",
    details: "Estado verificado como Confirmada",
  },
  {
    element: "Flujo de conciliación de transacciones",
    details: "Activo actualizado, versión 2.1",
  },
  {
    element: "Trazabilidad de facturas y documentos tributarios",
    details: "Nuevo artículo creado",
  },
  {
    element: "Matriz de estados de factura",
    details: "Activo eliminado del espacio",
  },
  {
    element: "Preferencias de revisión",
    details: "Umbral de comentarios ajustado a 5",
  },
];

export function createAuditEvents(
  faker: Faker,
  { authors, count = 12 }: { authors: DemoAuthor[]; count?: number },
): DemoAuditEvent[] {
  return Array.from({ length: count }, (_, index) => {
    const author = authors[index % authors.length];
    const actionItem = AUDIT_ACTIONS[index % AUDIT_ACTIONS.length];
    const elementItem = AUDIT_ELEMENTS[index % AUDIT_ELEMENTS.length];
    const date = betweenDays(faker, 0, 7);
    return {
      id: `audit-${index + 1}`,
      user: author.name,
      userId: author.id,
      action: actionItem.action,
      element: elementItem.element,
      elementType: actionItem.elementType,
      timestamp: date.toISOString(),
      date: formatEs(date),
      time: date.toLocaleTimeString("es-BO", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      }),
      details: elementItem.details,
    };
  });
}
