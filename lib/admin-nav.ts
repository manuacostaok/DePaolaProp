import type { AdminNavItem } from "@/components/admin/nav";

export const PRIMARY_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Hoy", icon: "hoy" },
  { href: "/admin/leads", label: "Consultas", icon: "consultas" },
  { href: "/admin/properties", label: "Propiedades", icon: "propiedades" },
  { href: "/admin/eventos", label: "Eventos", icon: "eventos" },
];

export function secondaryNav(isAdmin: boolean): AdminNavItem[] {
  return [
    { href: "/admin/insights", label: "Novedades", icon: "articulos" },
    // Cambian toda la web o exponen datos de terceros: solo administradores.
    ...(isAdmin
      ? ([
          { href: "/admin/contenido", label: "Zonas y Campus", icon: "contenido" },
          { href: "/admin/instagram", label: "Instagram en la web", icon: "contenido" },
          { href: "/admin/suscriptores", label: "Suscriptores", icon: "suscriptores" },
          { href: "/admin/agents", label: "Equipo y accesos", icon: "agentes" },
        ] as const)
      : []),
    { href: "/ayuda", label: "Ayuda", icon: "ayuda" },
  ];
}
