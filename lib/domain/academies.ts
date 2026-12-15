import type { RoleId } from "@/lib/auth/roles";
import { ACADEMY_LABEL_BY_ID, type ScenarioAcademyId } from "@/lib/domain/admin-scenarios";

export type AcademySlug = ScenarioAcademyId;

export type AssignedExam = {
  id: string;
  title: string;
  academy: AcademySlug;
  scenarioHref: string;
  assignedBy?: string;
  dueDate?: string;
};

export type UserCorporateProfile = {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  dni: string;
  position: string;
  team: string;
  role: RoleId;
  primaryAcademy: AcademySlug;
  enabledAcademies: readonly AcademySlug[];
};

export function formatRoleAcademyLabel(role: RoleId, primaryAcademy: AcademySlug): string {
  const academyLabel = ACADEMY_LABEL_BY_ID[primaryAcademy];
  if (role === "asesor") return `Asesor ${academyLabel}`;
  if (role === "supervisor") return `Supervisor ${academyLabel}`;
  return "Administrador";
}

export function canAccessAcademy(
  role: RoleId,
  enabledAcademies: readonly AcademySlug[],
  targetAcademy?: AcademySlug,
): boolean {
  if (targetAcademy === undefined) return true;
  if (role === "administrador") return true;
  return enabledAcademies.includes(targetAcademy);
}

export function resolveVisibleAcademies(
  role: RoleId,
  primaryAcademy: AcademySlug,
  enabledAcademies: readonly AcademySlug[],
): AcademySlug[] {
  if (role === "administrador") {
    return ["comercial", "atc", "fidelizaciones", "reclamos", "atencion-tecnologica"];
  }
  if (enabledAcademies.length > 0) return [...enabledAcademies];
  return [primaryAcademy];
}
