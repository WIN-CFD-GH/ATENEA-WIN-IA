import type { ScenarioAcademyId } from "@/lib/domain/admin-scenarios";
import { SCENARIO_ACADEMIES } from "@/lib/domain/admin-scenarios";

export type PersonaHostilityLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type PersonaKnowledgeLevel = "basico" | "intermedio" | "alto";
export type PersonaUrgency = "baja" | "media" | "alta" | "critica";
export type PersonaStatus = "activo" | "inactivo";

export const PERSONA_HOSTILITY_SCALE: readonly {
  level: PersonaHostilityLevel;
  label: string;
  tone: "ready" | "info" | "neutral" | "progress" | "orange" | "failed";
}[] = [
  { level: 1, label: "Muy colaborativo", tone: "ready" },
  { level: 2, label: "Colaborativo", tone: "ready" },
  { level: 3, label: "Neutro", tone: "neutral" },
  { level: 4, label: "Molesto", tone: "progress" },
  { level: 5, label: "Hostil", tone: "orange" },
  { level: 6, label: "Muy Hostil", tone: "failed" },
  { level: 7, label: "Crítico", tone: "failed" },
] as const;

export const HOSTILITY_LABEL_BY_LEVEL: Record<PersonaHostilityLevel, string> = {
  1: "Nivel 1 · Muy colaborativo",
  2: "Nivel 2 · Colaborativo",
  3: "Nivel 3 · Neutro",
  4: "Nivel 4 · Molesto",
  5: "Nivel 5 · Hostil",
  6: "Nivel 6 · Muy Hostil",
  7: "Nivel 7 · Crítico",
};

export const KNOWLEDGE_LABELS: Record<PersonaKnowledgeLevel, string> = {
  basico: "Básico",
  intermedio: "Intermedio",
  alto: "Alto",
};

export const URGENCY_LABELS: Record<PersonaUrgency, string> = {
  baja: "Baja",
  media: "Media",
  alta: "Alta",
  critica: "Crítica",
};

export const PERSONA_STATUS_LABELS: Record<PersonaStatus, string> = {
  activo: "Activo",
  inactivo: "Inactivo",
};

export type AiPersona = {
  id: string;
  name: string;
  academy: ScenarioAcademyId;
  clientType: string;
  hostilityLevel: PersonaHostilityLevel;
  personality: string;
  knowledgeLevel: PersonaKnowledgeLevel;
  urgency: PersonaUrgency;
  objective: string;
  behavior: string;
  frequentPhrases: string[];
  status: PersonaStatus;
  version: number;
  parentPersonaId?: string;
  source: "seed" | "custom";
  updatedAt: string;
};

export type AiPersonaInput = {
  name: string;
  academy: ScenarioAcademyId;
  clientType: string;
  hostilityLevel: PersonaHostilityLevel;
  personality: string;
  knowledgeLevel: PersonaKnowledgeLevel;
  urgency: PersonaUrgency;
  objective: string;
  behavior: string;
  frequentPhrases: string[];
  status: PersonaStatus;
};

/**
 * Proyección segura para Vista Asesor (TAREA 8):
 * oculta configuración, prompts, hostilidad técnica y reglas internas.
 */
export type AdvisorPersonaView = {
  id: string;
  name: string;
  context: string;
  objective: string;
};

export function toAdvisorPersonaView(persona: AiPersona): AdvisorPersonaView {
  return {
    id: persona.id,
    name: persona.name,
    context: persona.clientType,
    objective: persona.objective,
  };
}

const VALID_ACADEMIES = new Set<string>(SCENARIO_ACADEMIES.map((a) => a.id));
const VALID_KNOWLEDGE = new Set<string>(["basico", "intermedio", "alto"]);
const VALID_URGENCY = new Set<string>(["baja", "media", "alta", "critica"]);
const VALID_STATUS = new Set<string>(["activo", "inactivo"]);

function isHostility(value: unknown): value is PersonaHostilityLevel {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 7;
}

export function validateAiPersonaInput(
  raw: unknown,
): { ok: true; data: AiPersonaInput } | { ok: false; message: string } {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, message: "Datos de Persona IA inválidos." };
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === "string" ? obj.name.trim() : "";
  const academy = typeof obj.academy === "string" ? obj.academy : "";
  const clientType = typeof obj.clientType === "string" ? obj.clientType.trim() : "";
  const hostilityLevel = Number(obj.hostilityLevel);
  const personality = typeof obj.personality === "string" ? obj.personality.trim() : "";
  const knowledgeLevel = typeof obj.knowledgeLevel === "string" ? obj.knowledgeLevel : "";
  const urgency = typeof obj.urgency === "string" ? obj.urgency : "";
  const objective = typeof obj.objective === "string" ? obj.objective.trim() : "";
  const behavior = typeof obj.behavior === "string" ? obj.behavior.trim() : "";
  const status = typeof obj.status === "string" ? obj.status : "";

  const phrasesRaw = Array.isArray(obj.frequentPhrases)
    ? obj.frequentPhrases
    : typeof obj.frequentPhrases === "string"
      ? obj.frequentPhrases.split("\n")
      : [];
  const frequentPhrases = phrasesRaw
    .map((p) => (typeof p === "string" ? p.trim() : ""))
    .filter((p) => p.length > 0);

  if (name.length < 3) return { ok: false, message: "El nombre debe tener al menos 3 caracteres." };
  if (!VALID_ACADEMIES.has(academy)) return { ok: false, message: "La academia seleccionada no es válida." };
  if (clientType.length < 3) return { ok: false, message: "Indica el tipo de cliente." };
  if (!isHostility(hostilityLevel)) return { ok: false, message: "El nivel de hostilidad debe estar entre 1 y 7." };
  if (personality.length < 3) return { ok: false, message: "Describe la personalidad del cliente." };
  if (!VALID_KNOWLEDGE.has(knowledgeLevel)) return { ok: false, message: "Nivel de conocimiento inválido." };
  if (!VALID_URGENCY.has(urgency)) return { ok: false, message: "Nivel de urgencia inválido." };
  if (objective.length < 5) return { ok: false, message: "Indica el objetivo de la persona IA." };
  if (behavior.length < 5) return { ok: false, message: "Describe el comportamiento esperado." };
  if (!VALID_STATUS.has(status)) return { ok: false, message: "Estado inválido." };

  return {
    ok: true,
    data: {
      name,
      academy: academy as ScenarioAcademyId,
      clientType,
      hostilityLevel,
      personality,
      knowledgeLevel: knowledgeLevel as PersonaKnowledgeLevel,
      urgency: urgency as PersonaUrgency,
      objective,
      behavior,
      frequentPhrases,
      status: status as PersonaStatus,
    },
  };
}
