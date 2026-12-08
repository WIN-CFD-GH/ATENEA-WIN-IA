/**
 * Sistema de roles y matriz de permisos de ATENEA (Prioridad 1 — RFC-0019).
 * Diseñado como registro extensible para incorporar futuros perfiles
 * (ej. Calidad, Gerencia, Formador) sin alterar la arquitectura base.
 */

export type RoleId = "asesor" | "supervisor" | "administrador";

/** Identificadores reservados para futuras expansiones del roadmap. */
export type FutureRoleId = "calidad" | "gerencia" | "formador";
export type AnyRoleId = RoleId | FutureRoleId;

export type PermissionKey =
  | "view:inicio"
  | "view:simulador-comercial"
  | "view:simulador-atc"
  | "view:mis-practicas"
  | "view:mi-ruta"
  | "view:mis-reportes"
  | "view:mis-certificaciones"
  | "view:dashboard-supervisor"
  | "view:equipo"
  | "view:asignaciones"
  | "view:supervisor-rutas"
  | "view:reporte-practicas"
  | "view:coaching"
  | "view:certificaciones"
  | "view:ranking"
  | "view:protocolos"
  | "view:calidad"
  | "view:rubricas"
  | "view:escenarios"
  | "view:personas-ia"
  | "view:repositorio-conocimiento"
  | "view:usuarios"
  | "view:admin-rutas"
  | "view:admin-certificaciones"
  | "view:configuraciones"
  | "view:integraciones";

export type RoleDefinition = {
  id: RoleId;
  label: string;
  modeLabel: string;
  shortDescription: string;
  badgeTone: "ready" | "note" | "orange";
  defaultRoute: string;
};

export const ROLES: Record<RoleId, RoleDefinition> = {
  asesor: {
    id: "asesor",
    label: "Asesor",
    modeLabel: "Modo Asesor",
    shortDescription: "Experiencia enfocada únicamente en capacitación, prácticas y reportes propios.",
    badgeTone: "ready",
    defaultRoute: "/",
  },
  supervisor: {
    id: "supervisor",
    label: "Supervisor",
    modeLabel: "Modo Supervisor",
    shortDescription: "Seguimiento de equipo, brechas, asignaciones, coaching, evolución y ranking.",
    badgeTone: "note",
    defaultRoute: "/",
  },
  administrador: {
    id: "administrador",
    label: "Administrador",
    modeLabel: "Modo Administrador",
    shortDescription: "Acceso total a academias, protocolos, calidad, rúbricas, escenarios e integraciones.",
    badgeTone: "orange",
    defaultRoute: "/",
  },
};

export const ROLE_LIST: readonly RoleDefinition[] = [
  ROLES.asesor,
  ROLES.supervisor,
  ROLES.administrador,
];

export const DEFAULT_ROLE: RoleId = "asesor";

export const ROLE_PERMISSIONS: Record<RoleId, ReadonlySet<PermissionKey>> = {
  asesor: new Set<PermissionKey>([
    "view:inicio",
    "view:simulador-comercial",
    "view:simulador-atc",
    "view:mis-practicas",
    "view:mi-ruta",
    "view:mis-reportes",
    "view:mis-certificaciones",
  ]),
  supervisor: new Set<PermissionKey>([
    "view:inicio",
    "view:simulador-comercial",
    "view:simulador-atc",
    "view:dashboard-supervisor",
    "view:equipo",
    "view:asignaciones",
    "view:supervisor-rutas",
    "view:reporte-practicas",
    "view:coaching",
    "view:certificaciones",
    "view:ranking",
  ]),
  administrador: new Set<PermissionKey>([
    "view:inicio",
    "view:simulador-comercial",
    "view:simulador-atc",
    "view:mis-practicas",
    "view:mi-ruta",
    "view:mis-reportes",
    "view:mis-certificaciones",
    "view:dashboard-supervisor",
    "view:equipo",
    "view:asignaciones",
    "view:supervisor-rutas",
    "view:reporte-practicas",
    "view:coaching",
    "view:certificaciones",
    "view:ranking",
    "view:protocolos",
    "view:calidad",
    "view:rubricas",
    "view:escenarios",
    "view:personas-ia",
    "view:repositorio-conocimiento",
    "view:usuarios",
    "view:admin-rutas",
    "view:admin-certificaciones",
    "view:configuraciones",
    "view:integraciones",
  ]),
};

export function isValidRole(value: unknown): value is RoleId {
  return value === "asesor" || value === "supervisor" || value === "administrador";
}

export function hasPermission(role: RoleId, permission: PermissionKey): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}

export type PermissionMatrixRow = {
  menu: string;
  permission: PermissionKey;
  asesor: boolean;
  supervisor: boolean;
  administrador: boolean;
};

/** Matriz oficial de visibilidad de menús por rol (Tarea 5 — RFC-0019). */
export const PERMISSION_MATRIX_ROWS: readonly PermissionMatrixRow[] = [
  { menu: "Simulador Comercial", permission: "view:simulador-comercial", asesor: true, supervisor: true, administrador: true },
  { menu: "Simulador ATC", permission: "view:simulador-atc", asesor: true, supervisor: true, administrador: true },
  { menu: "Mis Prácticas / Reportes / Certificaciones", permission: "view:mis-practicas", asesor: true, supervisor: false, administrador: true },
  { menu: "Dashboard / Equipo / Coaching", permission: "view:coaching", asesor: false, supervisor: true, administrador: true },
  { menu: "Asignaciones / Ranking", permission: "view:asignaciones", asesor: false, supervisor: true, administrador: true },
  { menu: "Protocolos", permission: "view:protocolos", asesor: false, supervisor: false, administrador: true },
  { menu: "Calidad", permission: "view:calidad", asesor: false, supervisor: false, administrador: true },
  { menu: "Rúbricas", permission: "view:rubricas", asesor: false, supervisor: false, administrador: true },
  { menu: "Escenarios y Personas IA", permission: "view:escenarios", asesor: false, supervisor: false, administrador: true },
  { menu: "Repositorio de Conocimiento", permission: "view:repositorio-conocimiento", asesor: false, supervisor: false, administrador: true },
  { menu: "Usuarios", permission: "view:usuarios", asesor: false, supervisor: false, administrador: true },
  { menu: "Configuración e Integraciones", permission: "view:configuraciones", asesor: false, supervisor: false, administrador: true },
];
