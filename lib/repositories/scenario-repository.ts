import "server-only";

import type {
  AdminScenario,
  AdminScenarioInput,
  HostilityBehavior,
  HostilityLevel,
  ScenarioAcademyId,
  ScenarioDifficulty,
  ScenarioStatus,
} from "@/lib/domain/admin-scenarios";
import { normalizeAcademySlug } from "@/lib/domain/academies";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseAdminConfigured } from "@/lib/supabase/env";

/**
 * Contrato de persistencia para Escenarios (RFC-0039 / RFC-0057-T6).
 * Persistencia real en Supabase (`public.scenarios`), sin dependencias de `node:fs` en producción.
 */
export interface ScenarioRepository {
  list(): Promise<AdminScenario[]>;
  create(input: AdminScenarioInput): Promise<AdminScenario>;
  update(id: string, input: AdminScenarioInput): Promise<AdminScenario | null>;
  toggleStatus(id: string): Promise<AdminScenario | null>;
  duplicate(id: string): Promise<AdminScenario | null>;
  version(id: string): Promise<AdminScenario | null>;
  delete(id: string): Promise<boolean>;
}

interface ScenarioDbRow {
  id: string;
  name: string;
  academy: string;
  category: string | null;
  management_type: string | null;
  description: string | null;
  objective: string | null;
  expected_outcome: string | null;
  difficulty: string | null;
  initial_hostility: number | null;
  max_hostility: number | null;
  hostility_behavior: string | null;
  protocol_ids: string[] | null;
  rubric_ids: string[] | null;
  linked_persona_ids: string[] | null;
  status: string | null;
  version: number | null;
  parent_scenario_id: string | null;
  source: string | null;
  updated_at: string;
}

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function clampHostility(value: unknown, fallback: HostilityLevel): HostilityLevel {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  const clamped = Math.max(1, Math.min(7, Math.trunc(n)));
  return clamped as HostilityLevel;
}

function mapRowToScenario(row: ScenarioDbRow): AdminScenario {
  const academy: ScenarioAcademyId = normalizeAcademySlug(row.academy) ?? "comercial";
  const difficulty: ScenarioDifficulty =
    row.difficulty === "basico" ||
    row.difficulty === "intermedio" ||
    row.difficulty === "avanzado" ||
    row.difficulty === "experto"
      ? row.difficulty
      : "intermedio";
  const hostilityBehavior: HostilityBehavior =
    row.hostility_behavior === "escalates" ||
    row.hostility_behavior === "maintains" ||
    row.hostility_behavior === "decreases"
      ? row.hostility_behavior
      : "escalates";
  const status: ScenarioStatus = row.status === "inactivo" ? "inactivo" : "activo";
  const initialHostility = clampHostility(row.initial_hostility, 3);
  const maxHostility = Math.max(
    initialHostility,
    clampHostility(row.max_hostility, 5),
  ) as HostilityLevel;

  return {
    id: row.id,
    name: row.name,
    academy,
    category: row.category ?? row.management_type ?? "General",
    managementType: row.management_type ?? row.category ?? "General",
    objective: row.objective ?? row.description ?? "",
    expectedOutcome: row.expected_outcome ?? "",
    difficulty,
    initialHostility,
    maxHostility,
    hostilityBehavior,
    protocolIds: Array.isArray(row.protocol_ids) ? row.protocol_ids : [],
    rubricIds: Array.isArray(row.rubric_ids) ? row.rubric_ids : [],
    linkedPersonaIds: Array.isArray(row.linked_persona_ids) ? row.linked_persona_ids : [],
    status,
    version: typeof row.version === "number" && row.version >= 1 ? row.version : 1,
    parentScenarioId: row.parent_scenario_id ?? undefined,
    source: row.source === "seed" ? "seed" : "custom",
    updatedAt: row.updated_at,
  };
}

async function getDb() {
  if (supabaseAdminConfigured()) {
    return createSupabaseAdminClient();
  }
  return createSupabaseServerClient();
}

const supabaseScenarioRepository: ScenarioRepository = {
  async list() {
    const db = await getDb();
    const { data, error } = await db
      .from("scenarios")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) {
      throw new Error(`No se pudieron consultar escenarios en Supabase: ${error.message}`);
    }
    return ((data ?? []) as ScenarioDbRow[]).map(mapRowToScenario);
  },

  async create(input) {
    const db = await getDb();
    const baseSlug = slugify(input.name) || "escenario";
    const candidateId = `${input.academy}-${baseSlug}`;

    const { data: existingSameId } = await db
      .from("scenarios")
      .select("id")
      .eq("id", candidateId)
      .maybeSingle();

    const id = existingSameId
      ? `${candidateId}-${crypto.randomUUID().slice(0, 6)}`
      : candidateId;

    const nowIso = new Date().toISOString();
    const { data, error } = await db
      .from("scenarios")
      .insert({
        id,
        name: input.name,
        academy: input.academy,
        category: input.category,
        management_type: input.managementType,
        description: input.objective,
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
        version: 1,
        parent_scenario_id: null,
        source: "custom",
        updated_at: nowIso,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "No se pudo crear el escenario en Supabase.");
    }
    return mapRowToScenario(data as ScenarioDbRow);
  },

  async update(id, input) {
    const db = await getDb();
    const nowIso = new Date().toISOString();
    const { data, error } = await db
      .from("scenarios")
      .update({
        name: input.name,
        academy: input.academy,
        category: input.category,
        management_type: input.managementType,
        description: input.objective,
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
        updated_at: nowIso,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    return data ? mapRowToScenario(data as ScenarioDbRow) : null;
  },

  async toggleStatus(id) {
    const db = await getDb();
    const { data: current, error: fetchErr } = await db
      .from("scenarios")
      .select("id, status")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!current) return null;

    const nextStatus: ScenarioStatus = current.status === "activo" ? "inactivo" : "activo";
    const { data, error } = await db
      .from("scenarios")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapRowToScenario(data as ScenarioDbRow);
  },

  async duplicate(id) {
    const db = await getDb();
    const { data: existing, error: fetchErr } = await db
      .from("scenarios")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!existing) return null;

    const row = existing as ScenarioDbRow;
    const copyId = `${row.id}-copia-${crypto.randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();

    const { data, error } = await db
      .from("scenarios")
      .insert({
        id: copyId,
        name: `${row.name} (Copia)`,
        academy: row.academy,
        category: row.category,
        management_type: row.management_type,
        description: row.description ?? row.objective ?? "",
        objective: row.objective ?? "",
        expected_outcome: row.expected_outcome ?? "",
        difficulty: row.difficulty ?? "intermedio",
        initial_hostility: row.initial_hostility ?? 3,
        max_hostility: row.max_hostility ?? 5,
        hostility_behavior: row.hostility_behavior ?? "escalates",
        protocol_ids: row.protocol_ids ?? [],
        rubric_ids: row.rubric_ids ?? [],
        linked_persona_ids: row.linked_persona_ids ?? [],
        status: "activo",
        version: 1,
        parent_scenario_id: row.id,
        source: "custom",
        updated_at: nowIso,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapRowToScenario(data as ScenarioDbRow);
  },

  async version(id) {
    const db = await getDb();
    const { data: existing, error: fetchErr } = await db
      .from("scenarios")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!existing) return null;

    const row = existing as ScenarioDbRow;
    const nextVersion = (row.version ?? 1) + 1;
    const rootId = row.parent_scenario_id ?? row.id;
    let versionId = `${rootId}-v${nextVersion}`;

    const { data: collision } = await db
      .from("scenarios")
      .select("id")
      .eq("id", versionId)
      .maybeSingle();
    if (collision) {
      versionId = `${rootId}-v${nextVersion}-${crypto.randomUUID().slice(0, 4)}`;
    }

    const nowIso = new Date().toISOString();
    const { data, error } = await db
      .from("scenarios")
      .insert({
        id: versionId,
        name: row.name,
        academy: row.academy,
        category: row.category,
        management_type: row.management_type,
        description: row.description ?? row.objective ?? "",
        objective: row.objective ?? "",
        expected_outcome: row.expected_outcome ?? "",
        difficulty: row.difficulty ?? "intermedio",
        initial_hostility: row.initial_hostility ?? 3,
        max_hostility: row.max_hostility ?? 5,
        hostility_behavior: row.hostility_behavior ?? "escalates",
        protocol_ids: row.protocol_ids ?? [],
        rubric_ids: row.rubric_ids ?? [],
        linked_persona_ids: row.linked_persona_ids ?? [],
        status: "activo",
        version: nextVersion,
        parent_scenario_id: rootId,
        source: "custom",
        updated_at: nowIso,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapRowToScenario(data as ScenarioDbRow);
  },

  async delete(id) {
    const db = await getDb();
    const { error, count } = await db
      .from("scenarios")
      .delete({ count: "exact" })
      .eq("id", id);

    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  },
};

export function getScenarioRepository(): ScenarioRepository {
  return supabaseScenarioRepository;
}
