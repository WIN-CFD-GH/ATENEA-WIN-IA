import "server-only";

import type { ScenarioAcademyId } from "@/lib/domain/admin-scenarios";
import type {
  AiPersona,
  AiPersonaInput,
  PersonaHostilityLevel,
  PersonaKnowledgeLevel,
  PersonaStatus,
  PersonaUrgency,
} from "@/lib/domain/ai-personas";
import { normalizeAcademySlug } from "@/lib/domain/academies";
import { supabaseAdminConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Contrato de persistencia para Personas IA (RFC-0039 / RFC-0057-T6).
 * Persistencia real en Supabase (`public.personas`), sin dependencias de `node:fs` en producción.
 */
export interface PersonaRepository {
  list(): Promise<AiPersona[]>;
  create(input: AiPersonaInput): Promise<AiPersona>;
  update(id: string, input: AiPersonaInput): Promise<AiPersona | null>;
  toggleStatus(id: string): Promise<AiPersona | null>;
  duplicate(id: string): Promise<AiPersona | null>;
  version(id: string): Promise<AiPersona | null>;
  delete(id: string): Promise<boolean>;
}

interface PersonaDbRow {
  id: string;
  name: string;
  academy: string;
  archetype: string | null;
  client_type: string | null;
  hostility_level: number | null;
  personality: string | null;
  attitude: string | null;
  knowledge_level: string | null;
  urgency: string | null;
  objective: string | null;
  public_context: string | null;
  behavior: string | null;
  frequent_phrases: string[] | null;
  opening_line: string | null;
  status: string | null;
  version: number | null;
  parent_persona_id: string | null;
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

function clampHostility(value: unknown): PersonaHostilityLevel {
  const n = Number(value);
  if (!Number.isFinite(n)) return 3;
  return Math.max(1, Math.min(7, Math.trunc(n))) as PersonaHostilityLevel;
}

function mapRowToPersona(row: PersonaDbRow): AiPersona {
  const academy: ScenarioAcademyId = normalizeAcademySlug(row.academy) ?? "comercial";
  const knowledgeLevel: PersonaKnowledgeLevel =
    row.knowledge_level === "basico" ||
    row.knowledge_level === "intermedio" ||
    row.knowledge_level === "alto"
      ? row.knowledge_level
      : "intermedio";
  const urgency: PersonaUrgency =
    row.urgency === "baja" ||
    row.urgency === "media" ||
    row.urgency === "alta" ||
    row.urgency === "critica"
      ? row.urgency
      : "media";
  const status: PersonaStatus = row.status === "inactivo" ? "inactivo" : "activo";

  const phrases = Array.isArray(row.frequent_phrases) && row.frequent_phrases.length > 0
    ? row.frequent_phrases
    : row.opening_line
      ? [row.opening_line]
      : [];

  return {
    id: row.id,
    name: row.name,
    academy,
    clientType: row.client_type ?? row.archetype ?? "",
    hostilityLevel: clampHostility(row.hostility_level),
    personality: row.personality ?? row.attitude ?? "",
    knowledgeLevel,
    urgency,
    objective: row.objective ?? row.public_context ?? "",
    behavior: row.behavior ?? "",
    frequentPhrases: phrases,
    status,
    version: typeof row.version === "number" && row.version >= 1 ? row.version : 1,
    parentPersonaId: row.parent_persona_id ?? undefined,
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

const supabasePersonaRepository: PersonaRepository = {
  async list() {
    const db = await getDb();
    const { data, error } = await db
      .from("personas")
      .select("*")
      .order("updated_at", { ascending: false });
    if (error) {
      throw new Error(`No se pudieron consultar Personas IA en Supabase: ${error.message}`);
    }
    return ((data ?? []) as PersonaDbRow[]).map(mapRowToPersona);
  },

  async create(input) {
    const db = await getDb();
    const baseSlug = slugify(input.name) || "persona";
    const candidateId = `${input.academy}-${baseSlug}`;

    const { data: existingSameId } = await db
      .from("personas")
      .select("id")
      .eq("id", candidateId)
      .maybeSingle();

    const id = existingSameId
      ? `${candidateId}-${crypto.randomUUID().slice(0, 6)}`
      : candidateId;

    const nowIso = new Date().toISOString();
    const { data, error } = await db
      .from("personas")
      .insert({
        id,
        name: input.name,
        academy: input.academy,
        archetype: input.clientType,
        difficulty: "intermedio",
        attitude: input.personality,
        public_context: input.objective,
        opening_line: input.frequentPhrases[0] ?? input.objective,
        client_type: input.clientType,
        hostility_level: input.hostilityLevel,
        personality: input.personality,
        knowledge_level: input.knowledgeLevel,
        urgency: input.urgency,
        objective: input.objective,
        behavior: input.behavior,
        frequent_phrases: input.frequentPhrases,
        status: input.status,
        version: 1,
        parent_persona_id: null,
        source: "custom",
        updated_at: nowIso,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "No se pudo crear la Persona IA en Supabase.");
    }
    return mapRowToPersona(data as PersonaDbRow);
  },

  async update(id, input) {
    const db = await getDb();
    const nowIso = new Date().toISOString();
    const { data, error } = await db
      .from("personas")
      .update({
        name: input.name,
        academy: input.academy,
        archetype: input.clientType,
        attitude: input.personality,
        public_context: input.objective,
        opening_line: input.frequentPhrases[0] ?? input.objective,
        client_type: input.clientType,
        hostility_level: input.hostilityLevel,
        personality: input.personality,
        knowledge_level: input.knowledgeLevel,
        urgency: input.urgency,
        objective: input.objective,
        behavior: input.behavior,
        frequent_phrases: input.frequentPhrases,
        status: input.status,
        updated_at: nowIso,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapRowToPersona(data as PersonaDbRow) : null;
  },

  async toggleStatus(id) {
    const db = await getDb();
    const { data: current, error: fetchErr } = await db
      .from("personas")
      .select("id, status")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!current) return null;

    const nextStatus: PersonaStatus = current.status === "activo" ? "inactivo" : "activo";
    const { data, error } = await db
      .from("personas")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapRowToPersona(data as PersonaDbRow);
  },

  async duplicate(id) {
    const db = await getDb();
    const { data: existing, error: fetchErr } = await db
      .from("personas")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!existing) return null;

    const row = existing as PersonaDbRow;
    const copyId = `${row.id}-copia-${crypto.randomUUID().slice(0, 6)}`;
    const nowIso = new Date().toISOString();

    const { data, error } = await db
      .from("personas")
      .insert({
        id: copyId,
        name: `${row.name} (Copia)`,
        academy: row.academy,
        archetype: row.archetype ?? row.client_type ?? "",
        difficulty: "intermedio",
        attitude: row.attitude ?? row.personality ?? "",
        public_context: row.public_context ?? row.objective ?? "",
        opening_line: row.opening_line ?? row.objective ?? "",
        client_type: row.client_type ?? row.archetype ?? "",
        hostility_level: row.hostility_level ?? 3,
        personality: row.personality ?? "",
        knowledge_level: row.knowledge_level ?? "intermedio",
        urgency: row.urgency ?? "media",
        objective: row.objective ?? "",
        behavior: row.behavior ?? "",
        frequent_phrases: row.frequent_phrases ?? [],
        status: "activo",
        version: 1,
        parent_persona_id: row.id,
        source: "custom",
        updated_at: nowIso,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapRowToPersona(data as PersonaDbRow);
  },

  async version(id) {
    const db = await getDb();
    const { data: existing, error: fetchErr } = await db
      .from("personas")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!existing) return null;

    const row = existing as PersonaDbRow;
    const nextVersion = (row.version ?? 1) + 1;
    const rootId = row.parent_persona_id ?? row.id;
    let versionId = `${rootId}-v${nextVersion}`;

    const { data: collision } = await db
      .from("personas")
      .select("id")
      .eq("id", versionId)
      .maybeSingle();
    if (collision) {
      versionId = `${rootId}-v${nextVersion}-${crypto.randomUUID().slice(0, 4)}`;
    }

    const nowIso = new Date().toISOString();
    const { data, error } = await db
      .from("personas")
      .insert({
        id: versionId,
        name: row.name,
        academy: row.academy,
        archetype: row.archetype ?? row.client_type ?? "",
        difficulty: "intermedio",
        attitude: row.attitude ?? row.personality ?? "",
        public_context: row.public_context ?? row.objective ?? "",
        opening_line: row.opening_line ?? row.objective ?? "",
        client_type: row.client_type ?? row.archetype ?? "",
        hostility_level: row.hostility_level ?? 3,
        personality: row.personality ?? "",
        knowledge_level: row.knowledge_level ?? "intermedio",
        urgency: row.urgency ?? "media",
        objective: row.objective ?? "",
        behavior: row.behavior ?? "",
        frequent_phrases: row.frequent_phrases ?? [],
        status: "activo",
        version: nextVersion,
        parent_persona_id: rootId,
        source: "custom",
        updated_at: nowIso,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return mapRowToPersona(data as PersonaDbRow);
  },

  async delete(id) {
    const db = await getDb();
    const { error, count } = await db
      .from("personas")
      .delete({ count: "exact" })
      .eq("id", id);

    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  },
};

export function getPersonaRepository(): PersonaRepository {
  return supabasePersonaRepository;
}
