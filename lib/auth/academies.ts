import type { RoleId } from "@/lib/auth/roles";

export type AcademyId =
  | "comercial"
  | "atc"
  | "fidelizaciones"
  | "reclamos"
  | "atencion-tecnologica";

export const DEFAULT_ACADEMY: AcademyId = "atc";

export const ACADEMY_IDS: readonly AcademyId[] = [
  "comercial",
  "atc",
  "fidelizaciones",
  "reclamos",
  "atencion-tecnologica",
];

export const ACADEMY_LABELS: Record<AcademyId, string> = {
  comercial: "Comercial",
  atc: "ATC",
  fidelizaciones: "Fidelizaciones",
  reclamos: "Reclamos",
  "atencion-tecnologica": "Atención Tecnológica",
};

export type ExamAssignmentStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";

export type ExamAssignmentItem = {
  id: string;
  auth_user_id: string;
  correo: string;
  academy: AcademyId;
  title: string;
  scenario_id: string | null;
  persona_id: string | null;
  status: ExamAssignmentStatus;
  assigned_by: string | null;
  scheduled_at: string | null;
  due_at: string | null;
  hostility_level: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export function isValidAcademy(value: unknown): value is AcademyId {
  return (
    value === "comercial" ||
    value === "atc" ||
    value === "fidelizaciones" ||
    value === "reclamos" ||
    value === "atencion-tecnologica"
  );
}

export function normalizeAcademy(value: unknown): AcademyId {
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "at") return "atencion-tecnologica";
    if (isValidAcademy(normalized)) {
      return normalized;
    }
  }
  return DEFAULT_ACADEMY;
}

export function normalizeAcademiesList(
  value: unknown,
  fallback: AcademyId = DEFAULT_ACADEMY,
): AcademyId[] {
  if (!Array.isArray(value)) {
    return [fallback];
  }
  const seen = new Set<AcademyId>();
  for (const item of value) {
    if (typeof item === "string") {
      const normalized = item.trim().toLowerCase();
      if (normalized === "at") {
        seen.add("atencion-tecnologica");
      } else if (isValidAcademy(normalized)) {
        seen.add(normalized);
      }
    }
  }
  return seen.size > 0 ? Array.from(seen) : [fallback];
}

export function canAccessAcademy(
  academiasHabilitadas: readonly AcademyId[] | null | undefined,
  academy: AcademyId,
  role?: RoleId | string | null,
): boolean {
  if (role === "administrador" || role === "Administrador") {
    return true;
  }
  if (!Array.isArray(academiasHabilitadas)) {
    return academy === DEFAULT_ACADEMY;
  }
  return academiasHabilitadas.includes(academy);
}

export function formatRoleWithAcademy(
  roleLabel: string,
  academiaPrincipal: AcademyId,
): string {
  const academyLabel =
    ACADEMY_LABELS[academiaPrincipal] ?? ACADEMY_LABELS[DEFAULT_ACADEMY];
  return `${roleLabel.trim()} ${academyLabel}`.trim();
}

export function getAcademyRoute(academy: AcademyId): string {
  if (academy === "comercial") return "/entrenador";
  if (academy === "atc") return "/entrenador-atc";
  return "/";
}
