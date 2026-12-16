import type { RoleId } from "@/lib/auth/roles";
import { ACADEMY_LABEL_BY_ID, type ScenarioAcademyId } from "@/lib/domain/admin-scenarios";

export type AcademySlug = ScenarioAcademyId;

export type CorporateAcademyInfo = {
  id: AcademySlug;
  label: string;
  operational: boolean;
  statusLabel: "Operativa" | "Academia en preparación";
  description: string;
  simulatorHref: string | null;
  hasProtocols: boolean;
  hasQualityRubric: boolean;
  hasScenarios: boolean;
  hasPersonas: boolean;
  hasVoiceAgents: boolean;
  hasEvaluators: boolean;
};

export const CORPORATE_ACADEMIES: readonly CorporateAcademyInfo[] = [
  {
    id: "comercial",
    label: ACADEMY_LABEL_BY_ID.comercial,
    operational: true,
    statusLabel: "Operativa",
    description: "Simulador de ventas consultivas con voz en tiempo real, personas IA, coaching y rúbrica comercial.",
    simulatorHref: "/entrenador",
    hasProtocols: true,
    hasQualityRubric: true,
    hasScenarios: true,
    hasPersonas: true,
    hasVoiceAgents: true,
    hasEvaluators: true,
  },
  {
    id: "atc",
    label: ACADEMY_LABEL_BY_ID.atc,
    operational: true,
    statusLabel: "Operativa",
    description: "Simulador inbound de Atención al Cliente con manuales operativos, Pauta de Calidad ATC y hostilidad progresiva.",
    simulatorHref: "/entrenador-atc",
    hasProtocols: true,
    hasQualityRubric: true,
    hasScenarios: true,
    hasPersonas: true,
    hasVoiceAgents: true,
    hasEvaluators: true,
  },
  {
    id: "fidelizaciones",
    label: ACADEMY_LABEL_BY_ID.fidelizaciones,
    operational: false,
    statusLabel: "Academia en preparación",
    description: "Estructura corporativa habilitada para asignación de usuarios y rutas; pendiente de carga oficial de protocolos, rúbrica y agentes.",
    simulatorHref: null,
    hasProtocols: false,
    hasQualityRubric: false,
    hasScenarios: false,
    hasPersonas: false,
    hasVoiceAgents: false,
    hasEvaluators: false,
  },
  {
    id: "reclamos",
    label: ACADEMY_LABEL_BY_ID.reclamos,
    operational: false,
    statusLabel: "Academia en preparación",
    description: "Estructura corporativa habilitada para asignación de usuarios y rutas; pendiente de carga oficial de protocolos, rúbrica y agentes.",
    simulatorHref: null,
    hasProtocols: false,
    hasQualityRubric: false,
    hasScenarios: false,
    hasPersonas: false,
    hasVoiceAgents: false,
    hasEvaluators: false,
  },
  {
    id: "atencion-tecnologica",
    label: ACADEMY_LABEL_BY_ID["atencion-tecnologica"],
    operational: false,
    statusLabel: "Academia en preparación",
    description: "Estructura corporativa habilitada (identificador único atencion-tecnologica); pendiente de carga oficial de protocolos, rúbrica y agentes.",
    simulatorHref: null,
    hasProtocols: false,
    hasQualityRubric: false,
    hasScenarios: false,
    hasPersonas: false,
    hasVoiceAgents: false,
    hasEvaluators: false,
  },
] as const;

export const CORPORATE_ACADEMY_BY_ID: Record<AcademySlug, CorporateAcademyInfo> = Object.fromEntries(
  CORPORATE_ACADEMIES.map((item) => [item.id, item]),
) as Record<AcademySlug, CorporateAcademyInfo>;

/** Normaliza identificadores de academia (incluyendo compatibilidad con 'at' -> 'atencion-tecnologica'). */
export function normalizeAcademySlug(value: unknown): AcademySlug | null {
  if (typeof value !== "string") return null;
  const clean = value.trim().toLowerCase();
  if (clean === "comercial") return "comercial";
  if (clean === "atc") return "atc";
  if (clean === "fidelizaciones") return "fidelizaciones";
  if (clean === "reclamos") return "reclamos";
  if (clean === "at" || clean === "atencion-tecnologica") return "atencion-tecnologica";
  return null;
}

export function getCorporateAcademyInfo(slug: AcademySlug): CorporateAcademyInfo {
  return CORPORATE_ACADEMY_BY_ID[slug];
}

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
