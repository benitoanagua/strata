export interface DemoOrganization {
  id: string;
  name: string;
  description: string;
}
export const organizations: DemoOrganization[] = [
  {
    id: "org-1",
    name: "Centro de conocimiento ERP",
    description: "Documentación funcional y técnica de Oracle EBS.",
  },
  {
    id: "org-2",
    name: "Equipo de aplicaciones empresariales",
    description: "Integraciones, soporte y operación de aplicaciones.",
  },
  {
    id: "org-3",
    name: "MamayaWiki · Editorial",
    description: "Curación, revisión y publicación de conocimiento.",
  },
];
