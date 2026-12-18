import type { RoleId } from "@/lib/auth/roles";
import type { AcademySlug } from "@/lib/domain/academies";

/**
 * The sidebar as data. The sidebar is a client component, so each entry names
 * its icon by key and the component maps the key to a lucide icon on its side.
 */
export type NavIconKey =
  | "home"
  | "calls"
  | "insights"
  | "trainer"
  | "coaching"
  | "practices"
  | "reports"
  | "certifications"
  | "team"
  | "assignments"
  | "ranking"
  | "protocols"
  | "rubrics"
  | "scenarios"
  | "personas"
  | "knowledge"
  | "users"
  | "settings"
  | "integrations";

export type NavSection =
  | "main"
  | "academies"
  | "advisor"
  | "tracking"
  | "content"
  | "admin";

export type AppNavItem = {
  key: string;
  href: string;
  /** Spanish UI copy; also the link's accessible name. */
  label: string;
  icon: NavIconKey;
  section: NavSection;
  roles: readonly RoleId[];
  academy?: AcademySlug;
};

export const NAV_SECTIONS: readonly NavSection[] = [
  "main",
  "academies",
  "advisor",
  "tracking",
  "content",
  "admin",
];

export const NAV_SECTION_LABELS: Record<NavSection, string | null> = {
  main: null,
  academies: "Academias",
  advisor: "Mi Capacitación",
  tracking: "Seguimiento",
  content: "Contenido y Calidad",
  admin: "Administración",
};

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  // Principal
  {
    key: "home",
    href: "/",
    label: "Inicio",
    icon: "home",
    section: "main",
    roles: ["asesor", "administrador"],
  },
  {
    key: "supervisor-dashboard",
    href: "/",
    label: "Dashboard",
    icon: "home",
    section: "main",
    roles: ["supervisor"],
  },

  // Academias (Comercial + ATC) — segregadas por academia habilitada (RFC-0046)
  {
    key: "trainer",
    href: "/entrenador",
    label: "Comercial",
    icon: "trainer",
    section: "academies",
    roles: ["asesor", "supervisor", "administrador"],
    academy: "comercial",
  },
  {
    key: "trainer-atc",
    href: "/entrenador-atc",
    label: "ATC",
    icon: "trainer",
    section: "academies",
    roles: ["asesor", "supervisor", "administrador"],
    academy: "atc",
  },

  // Mi Capacitación (Asesor)
  // Oculto para perfiles de asesor de las distintas academias
  {
    key: "mi-ruta",
    href: "/mi-ruta",
    label: "Mi Ruta de Aprendizaje",
    icon: "rubrics",
    section: "advisor",
    roles: [],
  },
  {
    key: "mis-practicas",
    href: "/mis-practicas",
    label: "Mis Prácticas",
    icon: "practices",
    section: "advisor",
    roles: ["asesor"],
  },
  {
    key: "mis-reportes",
    href: "/mis-reportes",
    label: "Mis Reportes",
    icon: "reports",
    section: "advisor",
    roles: ["asesor"],
  },
  {
    key: "mi-retroalimentacion",
    href: "/mi-retroalimentacion",
    label: "Mi Retroalimentación",
    icon: "coaching",
    section: "advisor",
    roles: ["asesor"],
  },
  // Oculto para perfiles de asesor de las distintas academias
  {
    key: "mis-certificaciones",
    href: "/mis-certificaciones",
    label: "Mis Certificaciones",
    icon: "certifications",
    section: "advisor",
    roles: [],
  },
  {
    key: "evaluaciones",
    href: "/evaluaciones",
    label: "Evaluaciones",
    icon: "assignments",
    section: "advisor",
    roles: ["asesor"],
  },

  // Seguimiento (Supervisor)
  {
    key: "supervisor-equipo",
    href: "/supervisor/equipo",
    label: "Equipo",
    icon: "team",
    section: "tracking",
    roles: ["supervisor"],
  },
  {
    key: "supervisor-rutas",
    href: "/supervisor/rutas",
    label: "Progreso de Rutas",
    icon: "rubrics",
    section: "tracking",
    roles: ["supervisor"],
  },
  {
    key: "supervisor-asignaciones",
    href: "/supervisor/asignaciones",
    label: "Asignaciones",
    icon: "assignments",
    section: "tracking",
    roles: ["supervisor"],
  },
  {
    key: "supervisor-evaluaciones",
    href: "/evaluaciones",
    label: "Evaluaciones del Equipo",
    icon: "assignments",
    section: "tracking",
    roles: ["supervisor"],
  },
  {
    key: "calls",
    href: "/llamadas",
    label: "Reporte de Prácticas",
    icon: "calls",
    section: "tracking",
    roles: ["supervisor"],
  },
  {
    key: "coaching",
    href: "/coaching",
    label: "Coaching",
    icon: "coaching",
    section: "tracking",
    roles: ["supervisor", "administrador"],
  },
  {
    key: "certificaciones",
    href: "/certificaciones",
    label: "Seguimiento de Certificaciones",
    icon: "certifications",
    section: "tracking",
    roles: ["supervisor", "administrador"],
  },
  {
    key: "supervisor-ranking",
    href: "/supervisor/ranking",
    label: "Ranking",
    icon: "ranking",
    section: "tracking",
    roles: ["supervisor"],
  },

  // Contenido y Calidad (Solo Administrador)
  {
    key: "admin-protocolos",
    href: "/admin/protocolos",
    label: "Protocolos",
    icon: "protocols",
    section: "content",
    roles: ["administrador"],
  },
  {
    key: "admin-calidad",
    href: "/llamadas",
    label: "Calidad",
    icon: "calls",
    section: "content",
    roles: ["administrador"],
  },
  {
    key: "insights",
    href: "/llamadas/insights",
    label: "Insights de llamadas",
    icon: "insights",
    section: "content",
    roles: ["administrador"],
  },
  {
    key: "admin-rubricas",
    href: "/admin/rubricas",
    label: "Rúbricas",
    icon: "rubrics",
    section: "content",
    roles: ["administrador"],
  },
  {
    key: "admin-escenarios",
    href: "/admin/escenarios",
    label: "Escenarios",
    icon: "scenarios",
    section: "content",
    roles: ["administrador"],
  },
  {
    key: "admin-personas-ia",
    href: "/admin/personas-ia",
    label: "Personas IA",
    icon: "personas",
    section: "content",
    roles: ["administrador"],
  },
  {
    key: "admin-conocimiento",
    href: "/admin/conocimiento",
    label: "Repositorio de Conocimiento",
    icon: "knowledge",
    section: "content",
    roles: ["administrador"],
  },

  // Administración (Solo Administrador)
  {
    key: "admin-rutas",
    href: "/admin/rutas",
    label: "Administración de Rutas",
    icon: "rubrics",
    section: "admin",
    roles: ["administrador"],
  },
  {
    key: "admin-certificaciones",
    href: "/admin/certificaciones",
    label: "Administración de Certificaciones",
    icon: "certifications",
    section: "admin",
    roles: ["administrador"],
  },
  {
    key: "admin-evaluaciones",
    href: "/admin/evaluaciones",
    label: "Modo Examen y Evaluaciones",
    icon: "assignments",
    section: "admin",
    roles: ["administrador"],
  },
  {
    key: "admin-usuarios",
    href: "/admin/usuarios",
    label: "Usuarios",
    icon: "users",
    section: "admin",
    roles: ["administrador"],
  },
  {
    key: "admin-configuraciones",
    href: "/admin/configuraciones",
    label: "Configuraciones",
    icon: "settings",
    section: "admin",
    roles: ["administrador"],
  },
  {
    key: "admin-integraciones",
    href: "/admin/integraciones",
    label: "Integraciones",
    icon: "integrations",
    section: "admin",
    roles: ["administrador"],
  },
];

/** The id of the page column, made inert while the narrow-screen drawer is open. */
export const APP_CONTENT_ID = "app-content";

export function getNavItemsForRole(
  role: RoleId,
  academiasHabilitadas?: readonly AcademySlug[],
): AppNavItem[] {
  return APP_NAV_ITEMS.filter((item) => {
    if (!item.roles.includes(role)) return false;
    if (item.academy && Array.isArray(academiasHabilitadas) && academiasHabilitadas.length > 0) {
      return academiasHabilitadas.includes(item.academy);
    }
    return true;
  });
}

function matches(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The one entry that is open for `pathname`: the longest matching href wins, so
 * `/llamadas/insights` opens "Insights de llamadas" and not "Calidad",
 * while `/llamadas/CL-2301` still opens the call list.
 */
export function activeNavKey(
  pathname: string,
  items: readonly AppNavItem[] = APP_NAV_ITEMS,
): string | null {
  let best: AppNavItem | null = null;
  for (const item of items) {
    if (
      matches(pathname, item.href) &&
      (best === null || item.href.length > best.href.length)
    ) {
      best = item;
    }
  }
  return best?.key ?? null;
}
