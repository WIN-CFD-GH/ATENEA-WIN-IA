export type ScenarioAcademyId =
  | "comercial"
  | "atc"
  | "fidelizaciones"
  | "reclamos"
  | "atencion-tecnologica";

export type ScenarioDifficulty = "basico" | "intermedio" | "avanzado" | "experto";
export type ScenarioStatus = "activo" | "inactivo";
export type HostilityLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type HostilityBehavior = "escalates" | "maintains" | "decreases";

export type AcademyDefinition = {
  id: ScenarioAcademyId;
  label: string;
  operational: boolean;
};

export const SCENARIO_ACADEMIES: readonly AcademyDefinition[] = [
  { id: "comercial", label: "Comercial", operational: true },
  { id: "atc", label: "ATC", operational: true },
  { id: "fidelizaciones", label: "Fidelizaciones", operational: false },
  { id: "reclamos", label: "Reclamos", operational: false },
  { id: "atencion-tecnologica", label: "Atención Tecnológica", operational: false },
] as const;

export const ACADEMY_LABEL_BY_ID: Record<ScenarioAcademyId, string> = {
  comercial: "Comercial",
  atc: "ATC",
  fidelizaciones: "Fidelizaciones",
  reclamos: "Reclamos",
  "atencion-tecnologica": "Atención Tecnológica",
};

export const DIFFICULTY_LABELS: Record<ScenarioDifficulty, string> = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
  experto: "Experto",
};

export const STATUS_LABELS: Record<ScenarioStatus, string> = {
  activo: "Activo",
  inactivo: "Inactivo",
};

export const HOSTILITY_BEHAVIOR_LABELS: Record<HostilityBehavior, string> = {
  escalates: "Escala",
  maintains: "Se mantiene",
  decreases: "Disminuye",
};

export const AVAILABLE_PROTOCOLS: readonly { id: string; label: string }[] = [
  { id: "proto-venta-consultiva", label: "Protocolo Venta Consultiva" },
  { id: "proto-facturacion", label: "Protocolo Facturación" },
  { id: "proto-validacion", label: "Protocolo Validación de Identidad" },
  { id: "proto-encuesta", label: "Protocolo Encuesta" },
  { id: "proto-reclamos", label: "Protocolo Reclamos" },
  { id: "proto-retencion", label: "Protocolo Retención / Fidelización" },
  { id: "proto-soporte", label: "Protocolo Soporte 1ra Línea" },
] as const;

export const AVAILABLE_RUBRICS: readonly { id: string; label: string }[] = [
  { id: "rub-saludo", label: "Saludo" },
  { id: "rub-empatia", label: "Empatía" },
  { id: "rub-validacion", label: "Validación" },
  { id: "rub-descubrimiento", label: "Descubrimiento" },
  { id: "rub-objeciones", label: "Manejo de Objeciones" },
  { id: "rub-resolucion", label: "Resolución / Oferta" },
  { id: "rub-cierre", label: "Cierre" },
] as const;

export type AdminScenario = {
  id: string;
  name: string;
  academy: ScenarioAcademyId;
  category: string;
  managementType: string;
  objective: string;
  expectedOutcome: string;
  difficulty: ScenarioDifficulty;
  initialHostility: HostilityLevel;
  maxHostility: HostilityLevel;
  hostilityBehavior: HostilityBehavior;
  protocolIds: string[];
  rubricIds: string[];
  linkedPersonaIds: string[];
  status: ScenarioStatus;
  version: number;
  parentScenarioId?: string;
  source: "seed" | "custom";
  updatedAt: string;
};

export type AdminScenarioInput = {
  name: string;
  academy: ScenarioAcademyId;
  category: string;
  managementType: string;
  objective: string;
  expectedOutcome: string;
  difficulty: ScenarioDifficulty;
  initialHostility: HostilityLevel;
  maxHostility: HostilityLevel;
  hostilityBehavior: HostilityBehavior;
  protocolIds: string[];
  rubricIds: string[];
  linkedPersonaIds: string[];
  status: ScenarioStatus;
};

const VALID_ACADEMIES = new Set<string>(SCENARIO_ACADEMIES.map((a) => a.id));
const VALID_DIFFICULTIES = new Set<string>(["basico", "intermedio", "avanzado", "experto"]);
const VALID_STATUSES = new Set<string>(["activo", "inactivo"]);
const VALID_BEHAVIORS = new Set<string>(["escalates", "maintains", "decreases"]);

function isHostility(value: unknown): value is HostilityLevel {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 7;
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim() !== "");
}

export function validateScenarioInput(
  raw: unknown,
): { ok: true; data: AdminScenarioInput } | { ok: false; message: string } {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, message: "Datos de escenario inválidos." };
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === "string" ? obj.name.trim() : "";
  const academy = typeof obj.academy === "string" ? obj.academy : "";
  const category = typeof obj.category === "string" ? obj.category.trim() : "";
  const managementType = typeof obj.managementType === "string" ? obj.managementType.trim() : "";
  const objective = typeof obj.objective === "string" ? obj.objective.trim() : "";
  const expectedOutcome = typeof obj.expectedOutcome === "string" ? obj.expectedOutcome.trim() : "";
  const difficulty = typeof obj.difficulty === "string" ? obj.difficulty : "";
  const status = typeof obj.status === "string" ? obj.status : "";
  const initialHostility = Number(obj.initialHostility);
  const maxHostility = Number(obj.maxHostility);
  const hostilityBehavior = typeof obj.hostilityBehavior === "string" ? obj.hostilityBehavior : "escalates";
  const protocolIds = cleanStringArray(obj.protocolIds);
  const rubricIds = cleanStringArray(obj.rubricIds);
  const linkedPersonaIds = cleanStringArray(obj.linkedPersonaIds);

  if (name.length < 3) return { ok: false, message: "El nombre del escenario es obligatorio (mínimo 3 caracteres)." };
  if (!VALID_ACADEMIES.has(academy)) return { ok: false, message: "La academia seleccionada no es válida." };
  if (!VALID_DIFFICULTIES.has(difficulty)) return { ok: false, message: "Selecciona un nivel de dificultad válido." };
  if (objective.length < 5) return { ok: false, message: "El objetivo es obligatorio (mínimo 5 caracteres)." };
  if (protocolIds.length === 0) return { ok: false, message: "Asocia al menos un protocolo al escenario." };
  if (linkedPersonaIds.length === 0) return { ok: false, message: "Selecciona al menos una Persona IA para el escenario." };
  if (!VALID_STATUSES.has(status)) return { ok: false, message: "Estado inválido." };
  if (!VALID_BEHAVIORS.has(hostilityBehavior)) return { ok: false, message: "Comportamiento de hostilidad inválido." };
  if (!isHostility(initialHostility) || !isHostility(maxHostility)) {
    return { ok: false, message: "La hostilidad inicial y máxima deben estar entre 1 y 7." };
  }
  if (maxHostility < initialHostility) {
    return { ok: false, message: "La hostilidad máxima no puede ser menor que la hostilidad inicial." };
  }

  return {
    ok: true,
    data: {
      name,
      academy: academy as ScenarioAcademyId,
      category: category || managementType || "General",
      managementType: managementType || category || "General",
      objective,
      expectedOutcome: expectedOutcome || objective,
      difficulty: difficulty as ScenarioDifficulty,
      initialHostility,
      maxHostility,
      hostilityBehavior: hostilityBehavior as HostilityBehavior,
      protocolIds,
      rubricIds: rubricIds.length > 0 ? rubricIds : ["rub-saludo", "rub-empatia", "rub-cierre"],
      linkedPersonaIds,
      status: status as ScenarioStatus,
    },
  };
}
