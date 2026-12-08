import type {
  AdminScenario,
  AdminScenarioInput,
  HostilityBehavior,
  HostilityLevel,
  ScenarioAcademyId,
  ScenarioDifficulty,
  ScenarioStatus,
} from "@/lib/domain/admin-scenarios";
import { ATC_SCENARIOS } from "@/lib/mock/atc-trainer";
import { PERSONAS } from "@/lib/mock/trainer";
import { supabaseAdminConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function mapCommercialDifficulty(difficulty: string): ScenarioDifficulty {
  if (difficulty === "Básica") return "basico";
  if (difficulty === "Avanzada") return "avanzado";
  return "intermedio";
}

function mapAtcDifficulty(suggestedLevel: string): ScenarioDifficulty {
  const lower = suggestedLevel.toLowerCase();
  if (lower.includes("1") && !lower.includes("3") && !lower.includes("4") && !lower.includes("5")) return "basico";
  if (lower.includes("4") || lower.includes("5")) return "avanzado";
  return "intermedio";
}

function parseAtcHostilityBounds(suggestedLevel: string): { initial: HostilityLevel; max: HostilityLevel } {
  const nums = suggestedLevel.match(/[1-7]/g)?.map(Number) ?? [];
  if (nums.length === 0) return { initial: 1, max: 3 };
  const minVal = Math.min(...nums) as HostilityLevel;
  const maxVal = Math.max(...nums) as HostilityLevel;
  return { initial: minVal, max: maxVal };
}

function buildSeedScenarios(): AdminScenario[] {
  const now = new Date().toISOString();

  const commercial: AdminScenario[] = PERSONAS.map((persona) => {
    const initial: HostilityLevel = persona.difficulty === "Avanzada" ? 3 : 2;
    const max: HostilityLevel = persona.difficulty === "Avanzada" ? 5 : persona.difficulty === "Intermedia" ? 4 : 3;
    return {
      id: `com-${persona.id}`,
      name: persona.name,
      academy: "comercial",
      category: persona.archetype,
      managementType: persona.archetype,
      objective: persona.publicContext,
      expectedOutcome: persona.hidden.acceptanceCondition,
      difficulty: mapCommercialDifficulty(persona.difficulty),
      initialHostility: initial,
      maxHostility: max,
      hostilityBehavior: "decreases",
      protocolIds: ["proto-venta-consultiva"],
      rubricIds: ["rub-saludo", "rub-descubrimiento", "rub-objeciones", "rub-cierre"],
      linkedPersonaIds: ["com-cliente-precio", "com-cliente-competencia"],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    };
  });

  const atc: AdminScenario[] = ATC_SCENARIOS.map((scenario) => {
    const bounds = parseAtcHostilityBounds(scenario.suggestedLevel);
    const defaultLinks =
      scenario.id === "facturacion"
        ? ["atc-cliente-colaborativo", "atc-cliente-molesto", "atc-cliente-hostil"]
        : ["atc-cliente-colaborativo", "atc-cliente-molesto"];
    const defaultProtocols =
      scenario.id === "facturacion"
        ? ["proto-facturacion", "proto-validacion", "proto-encuesta"]
        : ["proto-validacion", "proto-encuesta"];
    return {
      id: `atc-${scenario.id}`,
      name: scenario.title,
      academy: "atc",
      category: scenario.title,
      managementType: scenario.title,
      objective: scenario.description,
      expectedOutcome: scenario.hidden.acceptanceCondition,
      difficulty: mapAtcDifficulty(scenario.suggestedLevel),
      initialHostility: bounds.initial,
      maxHostility: bounds.max,
      hostilityBehavior: "escalates",
      protocolIds: defaultProtocols,
      rubricIds: ["rub-saludo", "rub-empatia", "rub-validacion", "rub-cierre"],
      linkedPersonaIds: defaultLinks,
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    };
  });

  return [...commercial, ...atc];
}

function normalizeScenario(raw: Partial<AdminScenario> & { id: string; name: string }): AdminScenario {
  return {
    id: raw.id,
    name: raw.name,
    academy: raw.academy ?? "comercial",
    category: raw.category ?? raw.managementType ?? "General",
    managementType: raw.managementType ?? raw.category ?? "General",
    objective: raw.objective ?? "",
    expectedOutcome: raw.expectedOutcome ?? raw.objective ?? "",
    difficulty: raw.difficulty ?? "intermedio",
    initialHostility: raw.initialHostility ?? 1,
    maxHostility: raw.maxHostility ?? 3,
    hostilityBehavior: raw.hostilityBehavior ?? "escalates",
    protocolIds: raw.protocolIds && raw.protocolIds.length > 0 ? raw.protocolIds : ["proto-validacion"],
    rubricIds: raw.rubricIds && raw.rubricIds.length > 0 ? raw.rubricIds : ["rub-saludo", "rub-empatia", "rub-cierre"],
    linkedPersonaIds: raw.linkedPersonaIds ?? [],
    status: raw.status ?? "activo",
    version: raw.version ?? 1,
    parentScenarioId: raw.parentScenarioId,
    source: raw.source ?? "seed",
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
  };
}

let memoryScenarios: AdminScenario[] | null = null;

function getMemoryScenarios(): AdminScenario[] {
  if (memoryScenarios === null) {
    memoryScenarios = buildSeedScenarios().map(normalizeScenario);
  }
  return memoryScenarios;
}

type ScenarioRow = {
  id: string;
  name: string;
  academy: string;
  category: string;
  management_type: string;
  objective: string;
  expected_outcome: string;
  difficulty: string;
  initial_hostility: number;
  max_hostility: number;
  hostility_behavior: string;
  protocol_ids: string[] | null;
  rubric_ids: string[] | null;
  linked_persona_ids: string[] | null;
  status: string;
  version: number;
  parent_scenario_id: string | null;
  source: string;
  updated_at: string;
};

function mapRowToScenario(row: ScenarioRow): AdminScenario {
  return normalizeScenario({
    id: row.id,
    name: row.name,
    academy: row.academy as ScenarioAcademyId,
    category: row.category,
    managementType: row.management_type,
    objective: row.objective,
    expectedOutcome: row.expected_outcome,
    difficulty: row.difficulty as ScenarioDifficulty,
    initialHostility: Math.min(7, Math.max(1, row.initial_hostility ?? 1)) as HostilityLevel,
    maxHostility: Math.min(7, Math.max(1, row.max_hostility ?? 5)) as HostilityLevel,
    hostilityBehavior: (row.hostility_behavior as HostilityBehavior) || "escalates",
    protocolIds: row.protocol_ids ?? [],
    rubricIds: row.rubric_ids ?? [],
    linkedPersonaIds: row.linked_persona_ids ?? [],
    status: (row.status as ScenarioStatus) || "activo",
    version: row.version ?? 1,
    ...(row.parent_scenario_id ? { parentScenarioId: row.parent_scenario_id } : {}),
    source: row.source === "custom" ? "custom" : "seed",
    updatedAt: row.updated_at ?? new Date().toISOString(),
  });
}

function mapScenarioToRow(scenario: AdminScenario): Record<string, unknown> {
  return {
    id: scenario.id,
    name: scenario.name,
    academy: scenario.academy,
    category: scenario.category,
    management_type: scenario.managementType,
    objective: scenario.objective,
    expected_outcome: scenario.expectedOutcome,
    difficulty: scenario.difficulty,
    initial_hostility: scenario.initialHostility,
    max_hostility: scenario.maxHostility,
    hostility_behavior: scenario.hostilityBehavior,
    protocol_ids: scenario.protocolIds,
    rubric_ids: scenario.rubricIds,
    linked_persona_ids: scenario.linkedPersonaIds,
    status: scenario.status,
    version: scenario.version,
    parent_scenario_id: scenario.parentScenarioId ?? null,
    source: scenario.source,
    updated_at: scenario.updatedAt,
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

function makeUniqueId(base: string, existing: readonly AdminScenario[]): string {
  const ids = new Set(existing.map((s) => s.id));
  const cleanBase = base || "escenario";
  if (!ids.has(cleanBase)) return cleanBase;
  let counter = 2;
  while (ids.has(`${cleanBase}-${counter}`)) counter += 1;
  return `${cleanBase}-${counter}`;
}

export async function listAdminScenarios(): Promise<AdminScenario[]> {
  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("scenarios")
      .select("*")
      .order("updated_at", { ascending: false });
    if (!error && data) {
      return (data as ScenarioRow[]).map(mapRowToScenario);
    }
  }
  return [...getMemoryScenarios()];
}

export async function createAdminScenario(input: AdminScenarioInput): Promise<AdminScenario> {
  const existing = await listAdminScenarios();
  const id = makeUniqueId(`${input.academy}-${slugify(input.name)}`, existing);
  const now = new Date().toISOString();
  const created: AdminScenario = {
    id,
    ...input,
    version: 1,
    source: "custom",
    updatedAt: now,
  };

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("scenarios")
      .insert(mapScenarioToRow(created))
      .select("*")
      .single();
    if (!error && data) {
      return mapRowToScenario(data as ScenarioRow);
    }
  }

  memoryScenarios = [created, ...getMemoryScenarios()];
  return created;
}

export async function updateAdminScenario(id: string, input: AdminScenarioInput): Promise<AdminScenario | null> {
  const now = new Date().toISOString();

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("scenarios")
      .update({
        name: input.name,
        academy: input.academy,
        category: input.category,
        management_type: input.managementType,
        objective: input.objective,
        expected_outcome: input.expectedOutcome,
        difficulty: input.difficulty,
        initial_hostility: input.initialHostility,
        max_hostility: input.maxHostility,
        hostility_behavior: input.hostilityBehavior,
        protocol_ids: input.protocolIds,
        rubric_ids: input.rubricIds,
        linked_persona_ids: input.linkedPersonaIds,
        status: input.status,
        updated_at: now,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (!error) {
      return data ? mapRowToScenario(data as ScenarioRow) : null;
    }
  }

  const current = getMemoryScenarios();
  const index = current.findIndex((s) => s.id === id);
  if (index === -1) return null;
  const updated: AdminScenario = {
    ...current[index]!,
    ...input,
    updatedAt: now,
  };
  const next = [...current];
  next[index] = updated;
  memoryScenarios = next;
  return updated;
}

export async function toggleAdminScenarioStatus(id: string): Promise<AdminScenario | null> {
  const existing = await listAdminScenarios();
  const current = existing.find((s) => s.id === id);
  if (current === undefined) return null;

  const now = new Date().toISOString();
  const nextStatus: ScenarioStatus = current.status === "activo" ? "inactivo" : "activo";

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("scenarios")
      .update({ status: nextStatus, updated_at: now })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (!error) {
      return data ? mapRowToScenario(data as ScenarioRow) : null;
    }
  }

  const mem = getMemoryScenarios();
  const index = mem.findIndex((s) => s.id === id);
  if (index === -1) return null;
  const updated: AdminScenario = {
    ...mem[index]!,
    status: nextStatus,
    updatedAt: now,
  };
  const next = [...mem];
  next[index] = updated;
  memoryScenarios = next;
  return updated;
}

export async function duplicateAdminScenario(id: string): Promise<AdminScenario | null> {
  const existing = await listAdminScenarios();
  const origin = existing.find((s) => s.id === id);
  if (origin === undefined) return null;

  const now = new Date().toISOString();
  const copyId = makeUniqueId(`${origin.id}-copia`, existing);
  const duplicated: AdminScenario = {
    ...origin,
    id: copyId,
    name: `${origin.name} (Copia)`,
    version: 1,
    parentScenarioId: origin.id,
    source: "custom",
    updatedAt: now,
  };

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("scenarios")
      .insert(mapScenarioToRow(duplicated))
      .select("*")
      .single();
    if (!error && data) {
      return mapRowToScenario(data as ScenarioRow);
    }
  }

  memoryScenarios = [duplicated, ...getMemoryScenarios()];
  return duplicated;
}

export async function versionAdminScenario(id: string): Promise<AdminScenario | null> {
  const existing = await listAdminScenarios();
  const origin = existing.find((s) => s.id === id);
  if (origin === undefined) return null;

  const now = new Date().toISOString();
  const nextVersion = origin.version + 1;
  const versionId = makeUniqueId(`${origin.id}-v${nextVersion}`, existing);
  const versioned: AdminScenario = {
    ...origin,
    id: versionId,
    name: origin.name.replace(/\s+\(v\d+\)$/i, ""),
    version: nextVersion,
    parentScenarioId: origin.id,
    source: "custom",
    updatedAt: now,
  };

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("scenarios")
      .insert(mapScenarioToRow(versioned))
      .select("*")
      .single();
    if (!error && data) {
      return mapRowToScenario(data as ScenarioRow);
    }
  }

  memoryScenarios = [versioned, ...getMemoryScenarios()];
  return versioned;
}

export async function deleteAdminScenario(id: string): Promise<boolean> {
  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { error, count } = await supabase
      .from("scenarios")
      .delete({ count: "exact" })
      .eq("id", id);
    if (!error) {
      return (count ?? 0) > 0;
    }
  }

  const current = getMemoryScenarios();
  const next = current.filter((s) => s.id !== id);
  if (next.length === current.length) return false;
  memoryScenarios = next;
  return true;
}
