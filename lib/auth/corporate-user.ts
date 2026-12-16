import type { RoleId } from "@/lib/auth/roles";
import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";

export type CorporateUserRow = {
  id: string;
  auth_user_id: string;
  nombres: string;
  apellidos: string;
  tipo_documento: string;
  numero_documento: string | null;
  correo: string;
  cargo: string;
  equipo: string;
  rol: string;
  estado: string;
  primer_ingreso_completado: boolean;
  academia_principal: string;
  academias_habilitadas: string[];
};

export function normalizeCorporateRole(value: unknown): RoleId | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "administrador") return "administrador";
  if (normalized === "supervisor") return "supervisor";
  if (normalized === "asesor") return "asesor";
  return null;
}

export function isValidAcademySlug(value: unknown): value is AcademySlug {
  return normalizeAcademySlug(value) !== null && value === normalizeAcademySlug(value);
}

export type CorporateValidationResult =
  | {
      ok: true;
      role: RoleId;
      primaryAcademy: AcademySlug;
      enabledAcademies: readonly AcademySlug[];
      primerIngresoCompletado: boolean;
    }
  | {
      ok: false;
      reason: "missing_profile" | "inactive_user" | "missing_role" | "missing_academy";
      message: string;
    };

export function validateCorporateUser(row: CorporateUserRow | null): CorporateValidationResult {
  if (!row) {
    return {
      ok: false,
      reason: "missing_profile",
      message: "Tu cuenta no tiene un perfil corporativo registrado en ATENEA. Contacta al administrador.",
    };
  }

  if (row.estado.trim().toLowerCase() !== "activo") {
    return {
      ok: false,
      reason: "inactive_user",
      message: "Tu usuario corporativo se encuentra inactivo o suspendido. Contacta al administrador.",
    };
  }

  const role = normalizeCorporateRole(row.rol);
  if (!role) {
    return {
      ok: false,
      reason: "missing_role",
      message: "Tu usuario no tiene un rol corporativo válido asignado.",
    };
  }

  const primaryAcademy = normalizeAcademySlug(row.academia_principal);
  if (!primaryAcademy) {
    return {
      ok: false,
      reason: "missing_academy",
      message: "Tu usuario no tiene una academia principal asignada.",
    };
  }

  const enabledRaw = Array.isArray(row.academias_habilitadas)
    ? Array.from(
        new Set(
          row.academias_habilitadas
            .map((item) => normalizeAcademySlug(item))
            .filter((item): item is AcademySlug => item !== null),
        ),
      )
    : [];
  const enabledAcademies =
    role === "administrador"
      ? (["comercial", "atc", "fidelizaciones", "reclamos", "atencion-tecnologica"] as const)
      : enabledRaw.length > 0
        ? enabledRaw
        : [primaryAcademy];

  return {
    ok: true,
    role,
    primaryAcademy,
    enabledAcademies,
    primerIngresoCompletado: Boolean(row.primer_ingreso_completado),
  };
}

/**
 * Ruta de inicio oficial tras autenticación según el rol obtenido desde Supabase:
 * - Asesor -> Inicio Asesor (`/`)
 * - Supervisor -> Dashboard Supervisor (`/`)
 * - Administrador -> Panel Administrador (`/`)
 */
export function getDefaultRouteForRole(role: RoleId): string {
  switch (role) {
    case "asesor":
    case "supervisor":
    case "administrador":
      return "/";
  }
}
