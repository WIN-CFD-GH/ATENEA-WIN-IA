import "server-only";

import { CORPORATE_ACADEMY_BY_ID, normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import type { AdminScenario } from "@/lib/domain/admin-scenarios";
import type { AiPersona } from "@/lib/domain/ai-personas";
import { ATC_SCENARIO_BY_ID } from "@/lib/mock/atc-trainer";
import { PERSONA_BY_ID } from "@/lib/mock/trainer";
import { getPersonaRepository } from "@/lib/repositories/persona-repository";
import { getScenarioRepository } from "@/lib/repositories/scenario-repository";

import type { AtcScenarioContext } from "./atc-server";
import type { CoachPersonaContext } from "./server";
import type { CoachContextSummary } from "./types";

const CACHE_TTL_MS = 30_000;

let cachedCatalog: { expiresAt: number; scenarios: AdminScenario[]; personas: AiPersona[] } | null = null;

async function getDynamicCatalog(): Promise<{ scenarios: AdminScenario[]; personas: AiPersona[] }> {
  const now = Date.now();
  if (cachedCatalog !== null && now < cachedCatalog.expiresAt) {
    return { scenarios: cachedCatalog.scenarios, personas: cachedCatalog.personas };
  }
  const [scenarios, personas] = await Promise.all([
    getScenarioRepository().list().catch(() => [] as AdminScenario[]),
    getPersonaRepository().list().catch(() => [] as AiPersona[]),
  ]);
  cachedCatalog = { expiresAt: now + CACHE_TTL_MS, scenarios, personas };
  return { scenarios, personas };
}

function mapAiPersonaDifficulty(persona: AiPersona): CoachPersonaContext["difficulty"] {
  if (persona.hostilityLevel >= 5) return "Avanzada";
  if (persona.hostilityLevel <= 2) return "Básica";
  return "Intermedia";
}

function mapScenarioDifficultyLabel(difficulty: AdminScenario["difficulty"]): string {
  switch (difficulty) {
    case "basico":
      return "Básico";
    case "intermedio":
      return "Intermedio";
    case "avanzado":
      return "Avanzado";
    case "experto":
      return "Experto";
  }
}

export type ResolvedComercialContext =
  | {
      ok: true;
      academy: AcademySlug;
      persona: CoachPersonaContext;
      scenario?: AdminScenario;
      summary: CoachContextSummary;
    }
  | {
      ok: false;
      reason: "academy_in_preparation" | "not_found";
      message: string;
    };

export async function resolveComercialCoachContext(params: {
  personaId: string;
  scenarioId?: string;
  academy?: string;
}): Promise<ResolvedComercialContext> {
  const requestedAcademy = normalizeAcademySlug(params.academy);
  if (requestedAcademy !== null && !CORPORATE_ACADEMY_BY_ID[requestedAcademy].operational) {
    const info = CORPORATE_ACADEMY_BY_ID[requestedAcademy];
    return {
      ok: false,
      reason: "academy_in_preparation",
      message: `${info.label}: Academia en preparación. Aún no cuenta con protocolos ni pautas oficiales para coaching.`,
    };
  }

  const { scenarios, personas } = await getDynamicCatalog();
  const dbPersona = personas.find((p) => p.id === params.personaId && p.status === "activo");
  const staticPersona = Object.hasOwn(PERSONA_BY_ID, params.personaId) ? PERSONA_BY_ID[params.personaId] : undefined;

  const dbScenario = params.scenarioId
    ? scenarios.find((s) => s.id === params.scenarioId && s.status === "activo")
    : undefined;

  const resolvedAcademy =
    requestedAcademy ?? dbPersona?.academy ?? dbScenario?.academy ?? "comercial";
  const academyInfo = CORPORATE_ACADEMY_BY_ID[resolvedAcademy];
  if (!academyInfo.operational) {
    return {
      ok: false,
      reason: "academy_in_preparation",
      message: `${academyInfo.label}: Academia en preparación. Aún no cuenta con protocolos ni pautas oficiales para coaching.`,
    };
  }

  if (dbPersona !== undefined) {
    const persona: CoachPersonaContext = {
      name: dbPersona.name,
      archetype: dbPersona.clientType || "Cliente WIN",
      attitude: dbPersona.personality || `Hostilidad ${dbPersona.hostilityLevel}/7`,
      publicContext: dbPersona.objective,
      difficulty: mapAiPersonaDifficulty(dbPersona),
    };
    return {
      ok: true,
      academy: resolvedAcademy,
      persona,
      scenario: dbScenario,
      summary: {
        academy: resolvedAcademy,
        academyLabel: academyInfo.label,
        personaName: dbPersona.name,
        scenarioName: dbScenario?.name,
        difficulty: dbScenario ? mapScenarioDifficultyLabel(dbScenario.difficulty) : undefined,
      },
    };
  }

  if (staticPersona !== undefined) {
    return {
      ok: true,
      academy: resolvedAcademy,
      persona: {
        name: staticPersona.name,
        archetype: staticPersona.archetype,
        attitude: staticPersona.attitude,
        publicContext: staticPersona.publicContext,
        difficulty: staticPersona.difficulty,
      },
      scenario: dbScenario,
      summary: {
        academy: resolvedAcademy,
        academyLabel: academyInfo.label,
        personaName: staticPersona.name,
        scenarioName: dbScenario?.name,
        difficulty: dbScenario ? mapScenarioDifficultyLabel(dbScenario.difficulty) : undefined,
      },
    };
  }

  return {
    ok: false,
    reason: "not_found",
    message: "La persona indicada no existe o no está activa.",
  };
}

export type ResolvedAtcContext =
  | {
      ok: true;
      academy: AcademySlug;
      scenario: AtcScenarioContext;
      dbScenario?: AdminScenario;
      dbPersona?: AiPersona;
      summary: CoachContextSummary;
    }
  | {
      ok: false;
      reason: "academy_in_preparation" | "not_found";
      message: string;
    };

export async function resolveAtcCoachContext(params: {
  scenarioId: string;
  personaId?: string;
  academy?: string;
}): Promise<ResolvedAtcContext> {
  const requestedAcademy = normalizeAcademySlug(params.academy);
  if (requestedAcademy !== null && !CORPORATE_ACADEMY_BY_ID[requestedAcademy].operational) {
    const info = CORPORATE_ACADEMY_BY_ID[requestedAcademy];
    return {
      ok: false,
      reason: "academy_in_preparation",
      message: `${info.label}: Academia en preparación. Aún no cuenta con protocolos ni pautas oficiales para coaching.`,
    };
  }

  const { scenarios, personas } = await getDynamicCatalog();
  const dbScenario = scenarios.find((s) => s.id === params.scenarioId && s.status === "activo");
  const staticScenario = Object.hasOwn(ATC_SCENARIO_BY_ID, params.scenarioId)
    ? ATC_SCENARIO_BY_ID[params.scenarioId]
    : undefined;

  const linkedPersonaId = params.personaId ?? dbScenario?.linkedPersonaIds[0];
  const dbPersona = linkedPersonaId
    ? personas.find((p) => p.id === linkedPersonaId && p.status === "activo")
    : undefined;

  const resolvedAcademy =
    requestedAcademy ?? dbScenario?.academy ?? (staticScenario ? "atc" : null) ?? "atc";
  const academyInfo = CORPORATE_ACADEMY_BY_ID[resolvedAcademy];
  if (!academyInfo.operational) {
    return {
      ok: false,
      reason: "academy_in_preparation",
      message: `${academyInfo.label}: Academia en preparación. Aún no cuenta con protocolos ni pautas oficiales para coaching.`,
    };
  }

  if (staticScenario !== undefined) {
    const scenario: AtcScenarioContext = {
      title: dbScenario?.name ?? staticScenario.title,
      attitude: dbPersona?.personality ?? staticScenario.attitude,
      publicContext: dbScenario?.objective || staticScenario.publicContext,
      protocolRef: dbScenario?.protocolIds.join(", ") || staticScenario.protocolRef,
      requiresIdentityValidation: staticScenario.requiresIdentityValidation,
      requiresToken: staticScenario.requiresToken,
      customerName: dbPersona?.name ?? staticScenario.customerName,
    };
    return {
      ok: true,
      academy: resolvedAcademy,
      scenario,
      dbScenario,
      dbPersona,
      summary: {
        academy: resolvedAcademy,
        academyLabel: academyInfo.label,
        scenarioName: scenario.title,
        personaName: dbPersona?.name ?? staticScenario.customerName,
        difficulty: dbScenario ? mapScenarioDifficultyLabel(dbScenario.difficulty) : undefined,
      },
    };
  }

  if (dbScenario !== undefined) {
    const protocolsJoined = dbScenario.protocolIds.join(" ").toLowerCase();
    const textForFlags = `${dbScenario.name} ${dbScenario.objective} ${protocolsJoined}`.toLowerCase();
    const scenario: AtcScenarioContext = {
      title: dbScenario.name,
      attitude: dbPersona?.personality ?? `Hostilidad inicial ${dbScenario.initialHostility}/7`,
      publicContext: dbScenario.objective,
      protocolRef: dbScenario.protocolIds.join(", ") || "Pauta de Calidad ATC",
      requiresIdentityValidation: /identidad|titular|dni|validaci|baja|traslado|cambio|portabilidad|suspension/.test(textForFlags),
      requiresToken: /token|codigo|6 digitos|clave/.test(textForFlags),
      customerName: dbPersona?.name ?? "Cliente WIN",
    };
    return {
      ok: true,
      academy: resolvedAcademy,
      scenario,
      dbScenario,
      dbPersona,
      summary: {
        academy: resolvedAcademy,
        academyLabel: academyInfo.label,
        scenarioName: dbScenario.name,
        personaName: dbPersona?.name,
        difficulty: mapScenarioDifficultyLabel(dbScenario.difficulty),
      },
    };
  }

  return {
    ok: false,
    reason: "not_found",
    message: "El escenario indicado no existe o no está activo.",
  };
}
