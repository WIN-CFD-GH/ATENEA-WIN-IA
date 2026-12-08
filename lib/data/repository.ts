import "server-only";

import type { Advisor, AdvisorTeam } from "@/lib/domain/advisors";
import type { AtcCriterionScore } from "@/lib/domain/atc-rubric";
import type { AtcOutcome, AtcPracticeSession, AtcScenario, AtcScenarioHiddenInfo } from "@/lib/domain/atc-trainer";
import type { CallAnalysis, SalesCall, Turn } from "@/lib/domain/calls";
import type { Channel } from "@/lib/domain/catalog";
import type {
  AcademyId,
  CertificationRecord,
  CertificationStatus,
  LearningModule,
  LearningPath,
} from "@/lib/domain/learning-paths";
import type { CriterionScore, RubricCriterionId } from "@/lib/domain/rubric";
import type {
  Difficulty,
  HiddenInfo,
  Improvement,
  Persona,
  PracticeOutcome,
  PracticeSession,
  PracticeTurn,
} from "@/lib/domain/trainer";
import { ADVISOR_BY_ID, ADVISORS } from "@/lib/mock/advisors";
import { ATC_CALL_BY_ID, ATC_CALLS, type AtcCall } from "@/lib/mock/atc-calls";
import {
  ATC_PRACTICE_SESSIONS,
  ATC_SCENARIO_BY_ID,
  ATC_SCENARIOS,
  ATC_SESSION_BY_ID,
} from "@/lib/mock/atc-trainer";
import { CALL_BY_ID, CALLS } from "@/lib/mock/calls";
import { ADVISOR_CERTIFICATIONS, LEARNING_PATHS } from "@/lib/mock/learning-paths";
import {
  PERSONA_BY_ID,
  PERSONAS,
  PRACTICE_SESSION_BY_ID,
  PRACTICE_SESSIONS,
} from "@/lib/mock/trainer";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

async function getSupabaseReadClient() {
  if (supabaseAdminConfigured()) {
    return createSupabaseAdminClient();
  }
  if (supabaseConfigured()) {
    return createSupabaseServerClient();
  }
  return null;
}

// ---------------------------------------------------------------------------
// Personas (Comercial Roleplay)
// ---------------------------------------------------------------------------

type PersonaDbRow = {
  id: string;
  name: string;
  archetype: string;
  age: number | null;
  district: string | null;
  difficulty: string;
  attitude: string;
  public_context: string;
  opening_line: string;
  hidden: Partial<HiddenInfo> | null;
  focus_criteria: string[] | null;
  source_call_id: string | null;
};

function mapDbRowToPersona(row: PersonaDbRow): Persona {
  const hidden = row.hidden ?? {};
  return {
    id: row.id,
    name: row.name,
    archetype: row.archetype || "Prospecto residencial",
    age: row.age ?? 35,
    district: row.district ?? "Lima",
    difficulty: (row.difficulty as Difficulty) || "Intermedia",
    attitude: row.attitude || "",
    publicContext: row.public_context || "",
    openingLine: row.opening_line || "",
    hidden: {
      budget: typeof hidden.budget === "number" ? hidden.budget : 100,
      currentProvider: hidden.currentProvider ?? "Ninguno",
      currentPlan: hidden.currentPlan ?? "",
      objections: Array.isArray(hidden.objections) ? hidden.objections : [],
      acceptanceCondition: hidden.acceptanceCondition ?? "",
    },
    focusCriteria: (row.focus_criteria ?? []) as RubricCriterionId[],
    ...(row.source_call_id ? { sourceCallId: row.source_call_id } : {}),
  };
}

export async function getPersonas(): Promise<Persona[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) return [...PERSONAS];

  const { data, error } = await supabase
    .from("personas")
    .select(
      "id, name, archetype, age, district, difficulty, attitude, public_context, opening_line, hidden, focus_criteria, source_call_id",
    )
    .eq("academy", "comercial")
    .eq("status", "activo")
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) {
    return [...PERSONAS];
  }
  return (data as PersonaDbRow[]).map(mapDbRowToPersona);
}

export async function getPersonaById(id: string): Promise<Persona | null> {
  const supabase = await getSupabaseReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("personas")
      .select(
        "id, name, archetype, age, district, difficulty, attitude, public_context, opening_line, hidden, focus_criteria, source_call_id",
      )
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapDbRowToPersona(data as PersonaDbRow);
    }
  }
  return PERSONA_BY_ID[id] ?? null;
}

// ---------------------------------------------------------------------------
// Scenarios (ATC Simulator)
// ---------------------------------------------------------------------------

type ScenarioDbRow = {
  id: string;
  name: string;
  description: string;
  suggested_level: string | null;
  protocol_ref: string | null;
  requires_identity_validation: boolean;
  requires_token: boolean;
  customer_name: string | null;
  customer_age: number | null;
  attitude: string | null;
  public_context: string | null;
  opening_line: string | null;
  hidden: Partial<AtcScenarioHiddenInfo> | null;
  focus_criteria: string[] | null;
};

function mapDbRowToAtcScenario(row: ScenarioDbRow): AtcScenario {
  const fallback = ATC_SCENARIO_BY_ID[row.id];
  const hidden = row.hidden ?? {};
  return {
    id: row.id,
    title: row.name,
    description: row.description || fallback?.description || "",
    suggestedLevel: row.suggested_level ?? fallback?.suggestedLevel ?? "Nivel 1–3",
    protocolRef: row.protocol_ref ?? fallback?.protocolRef ?? "Protocolo ATC",
    requiresIdentityValidation: row.requires_identity_validation ?? false,
    requiresToken: row.requires_token ?? false,
    customerName: row.customer_name ?? fallback?.customerName ?? "Cliente WIN",
    customerAge: row.customer_age ?? fallback?.customerAge ?? 35,
    attitude: row.attitude ?? fallback?.attitude ?? "",
    publicContext: row.public_context ?? fallback?.publicContext ?? "",
    openingLine: row.opening_line ?? fallback?.openingLine ?? "",
    hidden: {
      isOwner: hidden.isOwner ?? true,
      dni: hidden.dni ?? "",
      address: hidden.address ?? "",
      district: hidden.district ?? "",
      plan: hidden.plan ?? "",
      lastBillAmount: hidden.lastBillAmount ?? "",
      sva: hidden.sva ?? "",
      recentSuspension: hidden.recentSuspension ?? "",
      tokenCode: hidden.tokenCode ?? "",
      reasonDetail: hidden.reasonDetail ?? "",
      acceptanceCondition: hidden.acceptanceCondition ?? "",
    },
    focusCriteria: (row.focus_criteria ?? fallback?.focusCriteria ?? []) as AtcScenario["focusCriteria"],
  };
}

export async function getAtcScenarios(): Promise<AtcScenario[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) return [...ATC_SCENARIOS];

  const { data, error } = await supabase
    .from("scenarios")
    .select(
      "id, name, description, suggested_level, protocol_ref, requires_identity_validation, requires_token, customer_name, customer_age, attitude, public_context, opening_line, hidden, focus_criteria",
    )
    .eq("academy", "atc")
    .eq("status", "activo")
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) {
    return [...ATC_SCENARIOS];
  }
  return (data as ScenarioDbRow[]).map(mapDbRowToAtcScenario);
}

export async function getAtcScenarioById(id: string): Promise<AtcScenario | null> {
  const supabase = await getSupabaseReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("scenarios")
      .select(
        "id, name, description, suggested_level, protocol_ref, requires_identity_validation, requires_token, customer_name, customer_age, attitude, public_context, opening_line, hidden, focus_criteria",
      )
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapDbRowToAtcScenario(data as ScenarioDbRow);
    }
  }
  return ATC_SCENARIO_BY_ID[id] ?? null;
}

// ---------------------------------------------------------------------------
// Calls (Real Calls — Comercial & ATC)
// ---------------------------------------------------------------------------

type CallDbRow = {
  id: string;
  rubric_type: string;
  lead_id: string | null;
  advisor_id: string;
  customer_name: string;
  district: string | null;
  channel: string | null;
  campaign_id: string | null;
  scenario_id: string | null;
  scenario_title: string | null;
  date_label: string;
  duration_sec: number;
  transcript_kind: string;
  hostility_reached: number | null;
  outcome: string;
  summary: string;
  transcripts: unknown;
  scores: unknown;
};

function mapDbRowToSalesCall(row: CallDbRow): SalesCall {
  return {
    id: row.id,
    ...(row.lead_id ? { leadId: row.lead_id } : {}),
    advisorId: row.advisor_id,
    customerName: row.customer_name,
    district: row.district ?? "Lima",
    channel: (row.channel as Channel) || "Calling Inbound",
    campaignId: row.campaign_id ?? "",
    dateLabel: row.date_label,
    durationSec: row.duration_sec,
    transcriptKind: row.transcript_kind === "excerpt" ? "excerpt" : "full",
    turns: (Array.isArray(row.transcripts) ? row.transcripts : []) as Turn[],
    analysis: row.scores as CallAnalysis,
  };
}

function mapDbRowToAtcCall(row: CallDbRow): AtcCall {
  const hostility = Math.min(5, Math.max(1, row.hostility_reached ?? 1)) as AtcCall["hostilityReached"];
  return {
    id: row.id,
    advisorId: row.advisor_id,
    customerName: row.customer_name,
    scenarioId: row.scenario_id ?? "",
    scenarioTitle: row.scenario_title ?? "Atención al Cliente",
    dateLabel: row.date_label,
    durationSec: row.duration_sec,
    hostilityReached: hostility,
    outcome: (row.outcome as AtcOutcome) || "resolved",
    summary: row.summary,
    evaluation: (Array.isArray(row.scores) ? row.scores : []) as AtcCriterionScore[],
    transcript: (Array.isArray(row.transcripts) ? row.transcripts : []) as PracticeTurn[],
  };
}

export async function getSalesCalls(): Promise<SalesCall[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) return [...CALLS];

  const { data, error } = await supabase
    .from("calls")
    .select("*")
    .eq("rubric_type", "comercial")
    .order("analyzed_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return [...CALLS];
  }
  return (data as CallDbRow[]).map(mapDbRowToSalesCall);
}

export async function getSalesCallById(id: string): Promise<SalesCall | null> {
  const supabase = await getSupabaseReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("calls")
      .select("*")
      .eq("id", id)
      .eq("rubric_type", "comercial")
      .maybeSingle();

    if (!error && data) {
      return mapDbRowToSalesCall(data as CallDbRow);
    }
  }
  return CALL_BY_ID[id] ?? null;
}

export async function getAtcCalls(): Promise<AtcCall[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) return [...ATC_CALLS];

  const { data, error } = await supabase
    .from("calls")
    .select("*")
    .eq("rubric_type", "atc")
    .order("analyzed_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return [...ATC_CALLS];
  }
  return (data as CallDbRow[]).map(mapDbRowToAtcCall);
}

export async function getAtcCallById(id: string): Promise<AtcCall | null> {
  const supabase = await getSupabaseReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("calls")
      .select("*")
      .eq("id", id)
      .eq("rubric_type", "atc")
      .maybeSingle();

    if (!error && data) {
      return mapDbRowToAtcCall(data as CallDbRow);
    }
  }
  return ATC_CALL_BY_ID[id] ?? null;
}

// ---------------------------------------------------------------------------
// Practice Sessions (Comercial & ATC)
// ---------------------------------------------------------------------------

type PracticeSessionDbRow = {
  id: string;
  academy: string;
  advisor_id: string;
  persona_id: string | null;
  scenario_id: string | null;
  date_label: string;
  duration_sec: number;
  outcome: string;
  transcripts: unknown;
  evaluation: unknown;
  improvements: unknown;
};

function mapDbRowToPracticeSession(row: PracticeSessionDbRow): PracticeSession {
  return {
    id: row.id,
    personaId: row.persona_id ?? "",
    advisorId: row.advisor_id,
    dateLabel: row.date_label,
    durationSec: row.duration_sec,
    outcome: (row.outcome as PracticeOutcome) || "follow-up",
    evaluation: (Array.isArray(row.evaluation) ? row.evaluation : []) as CriterionScore[],
    improvements: (Array.isArray(row.improvements) ? row.improvements : []) as Improvement[],
    transcript: (Array.isArray(row.transcripts) ? row.transcripts : []) as PracticeTurn[],
  };
}

function mapDbRowToAtcPracticeSession(row: PracticeSessionDbRow): AtcPracticeSession {
  return {
    id: row.id,
    scenarioId: row.scenario_id ?? "",
    advisorId: row.advisor_id,
    dateLabel: row.date_label,
    durationSec: row.duration_sec,
    outcome: (row.outcome as AtcOutcome) || "unresolved",
    evaluation: (Array.isArray(row.evaluation) ? row.evaluation : []) as AtcCriterionScore[],
    improvements: (Array.isArray(row.improvements) ? row.improvements : []) as Improvement[],
    transcript: (Array.isArray(row.transcripts) ? row.transcripts : []) as PracticeTurn[],
  };
}

export async function getPracticeSessions(advisorId?: string): Promise<PracticeSession[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) {
    return advisorId
      ? PRACTICE_SESSIONS.filter((s) => s.advisorId === advisorId)
      : [...PRACTICE_SESSIONS];
  }

  let query = supabase
    .from("practice_sessions")
    .select("*")
    .eq("academy", "comercial")
    .order("created_at", { ascending: false });

  if (advisorId) {
    query = query.eq("advisor_id", advisorId);
  }

  const { data, error } = await query;
  if (error || !data || data.length === 0) {
    return advisorId
      ? PRACTICE_SESSIONS.filter((s) => s.advisorId === advisorId)
      : [...PRACTICE_SESSIONS];
  }
  return (data as PracticeSessionDbRow[]).map(mapDbRowToPracticeSession);
}

export async function getPracticeSessionById(id: string): Promise<PracticeSession | null> {
  const supabase = await getSupabaseReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("practice_sessions")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapDbRowToPracticeSession(data as PracticeSessionDbRow);
    }
  }
  return PRACTICE_SESSION_BY_ID[id] ?? null;
}

export async function getAtcPracticeSessions(advisorId?: string): Promise<AtcPracticeSession[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) {
    return advisorId
      ? ATC_PRACTICE_SESSIONS.filter((s) => s.advisorId === advisorId)
      : [...ATC_PRACTICE_SESSIONS];
  }

  let query = supabase
    .from("practice_sessions")
    .select("*")
    .eq("academy", "atc")
    .order("created_at", { ascending: false });

  if (advisorId) {
    query = query.eq("advisor_id", advisorId);
  }

  const { data, error } = await query;
  if (error || !data || data.length === 0) {
    return advisorId
      ? ATC_PRACTICE_SESSIONS.filter((s) => s.advisorId === advisorId)
      : [...ATC_PRACTICE_SESSIONS];
  }
  return (data as PracticeSessionDbRow[]).map(mapDbRowToAtcPracticeSession);
}

export async function getAtcPracticeSessionById(id: string): Promise<AtcPracticeSession | null> {
  const supabase = await getSupabaseReadClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("practice_sessions")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return mapDbRowToAtcPracticeSession(data as PracticeSessionDbRow);
    }
  }
  return ATC_SESSION_BY_ID[id] ?? null;
}

// ---------------------------------------------------------------------------
// Advisors (from profiles + mock metrics fallback)
// ---------------------------------------------------------------------------

type ProfileDbRow = {
  id: string;
  full_name: string;
  advisor_id: string | null;
  team: string | null;
  tenure_months: number;
};

function makeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return fullName.slice(0, 2).toUpperCase() || "AS";
}

export async function getAdvisors(): Promise<Advisor[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) return [...ADVISORS];

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, advisor_id, team, tenure_months")
    .eq("role", "asesor")
    .order("full_name", { ascending: true });

  if (error || !data || data.length === 0) {
    return [...ADVISORS];
  }

  return (data as ProfileDbRow[]).map((row) => {
    const key = row.advisor_id ?? row.id;
    const mockMatch = ADVISOR_BY_ID[key];
    if (mockMatch) {
      return {
        ...mockMatch,
        name: row.full_name || mockMatch.name,
        team: (row.team as AdvisorTeam) || mockMatch.team,
        tenureMonths: row.tenure_months ?? mockMatch.tenureMonths,
      };
    }
    return {
      id: key,
      name: row.full_name || "Asesor",
      initials: makeInitials(row.full_name || "Asesor"),
      team: (row.team as AdvisorTeam) || "Calling Inbound",
      tenureMonths: row.tenure_months ?? 0,
      realScores: {
        saludo: 0,
        descubrimiento: 0,
        "calificacion-rfm": 0,
        "presentacion-win": 0,
        "manejo-objeciones": 0,
        cierre: 0,
        cumplimiento: 0,
      },
      practiceScores: {
        saludo: 0,
        descubrimiento: 0,
        "calificacion-rfm": 0,
        "presentacion-win": 0,
        "manejo-objeciones": 0,
        cierre: 0,
        cumplimiento: 0,
      },
      trend: [],
      callsAnalyzed: 0,
      conversion: 0,
      valuableSalesShare: 0,
      practiceSessions: 0,
      talkListenRatio: 1,
      discoveryQuestions: 0,
    };
  });
}

export async function getAdvisorById(id: string): Promise<Advisor | null> {
  const advisors = await getAdvisors();
  return advisors.find((a) => a.id === id) ?? ADVISOR_BY_ID[id] ?? null;
}

// ---------------------------------------------------------------------------
// Learning Paths & Certifications
// ---------------------------------------------------------------------------

type LearningPathDbRow = {
  id: string;
  academy: string;
  academy_label: string;
  level: string;
  title: string;
  description: string;
  modules: unknown;
};

export async function getLearningPaths(): Promise<LearningPath[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) return [...LEARNING_PATHS];

  const { data, error } = await supabase
    .from("learning_paths")
    .select("id, academy, academy_label, level, title, description, modules")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) {
    return [...LEARNING_PATHS];
  }

  return (data as LearningPathDbRow[]).map((row) => ({
    id: row.id,
    academy: row.academy as AcademyId,
    academyLabel: row.academy_label,
    level: row.level,
    title: row.title,
    description: row.description,
    modules: (Array.isArray(row.modules) ? row.modules : []) as LearningModule[],
  }));
}

type CertificationDbRow = {
  id: string;
  name: string;
  academy: string;
  academy_label: string;
  level: string;
  issued_date: string | null;
  status: string;
  score: number | null;
  advisor_id: string;
  advisor_name: string | null;
};

export async function getCertifications(advisorId?: string): Promise<CertificationRecord[]> {
  const supabase = await getSupabaseReadClient();
  if (!supabase) {
    return advisorId
      ? ADVISOR_CERTIFICATIONS.filter((c) => !c.advisorId || c.advisorId === advisorId)
      : [...ADVISOR_CERTIFICATIONS];
  }

  let query = supabase
    .from("certifications")
    .select(
      "id, name, academy, academy_label, level, issued_date, status, score, advisor_id, advisor_name",
    )
    .order("created_at", { ascending: false });

  if (advisorId) {
    query = query.eq("advisor_id", advisorId);
  }

  const { data, error } = await query;
  if (error || !data || data.length === 0) {
    return advisorId
      ? ADVISOR_CERTIFICATIONS.filter((c) => !c.advisorId || c.advisorId === advisorId)
      : [...ADVISOR_CERTIFICATIONS];
  }

  return (data as CertificationDbRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    academy: row.academy as AcademyId,
    academyLabel: row.academy_label,
    level: row.level,
    date: row.issued_date ?? "Pendiente",
    status: row.status as CertificationStatus,
    ...(typeof row.score === "number" ? { score: row.score } : {}),
    advisorId: row.advisor_id,
    ...(row.advisor_name ? { advisorName: row.advisor_name } : {}),
  }));
}
