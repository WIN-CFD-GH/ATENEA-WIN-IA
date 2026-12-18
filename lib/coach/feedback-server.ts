import "server-only";

import OpenAI, { APIError } from "openai";

import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import { getScenarioRepository } from "@/lib/repositories/scenario-repository";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

import {
  buildPersonalizedFeedback,
  type FeedbackEvaluationItem,
  type FeedbackSessionRecord,
  type FeedbackTranscriptTurn,
  type PersonalizedFeedbackReport,
} from "./personalized-feedback";
import { isOpenAiRateLimited, recordOpenAiRateLimit } from "./rules-engine";
import { coachConfigured } from "./server";

type RawSessionRow = {
  id: string;
  academy: string | null;
  mode: string | null;
  scenario_id: string | null;
  persona_id: string | null;
  date_label: string | null;
  duration_sec: number | null;
  outcome: string | null;
  overall_score: number | string | null;
  evaluation: unknown;
  transcripts: unknown;
  created_at: string | null;
};

export function mapSessionRowsToFeedbackRecords(rows: readonly RawSessionRow[]): FeedbackSessionRecord[] {
  return rows.map((row) => ({
    id: row.id,
    academy: row.academy ?? "comercial",
    mode: row.mode ?? "training",
    scenarioId: row.scenario_id,
    personaId: row.persona_id,
    dateLabel: row.date_label ?? "Reciente",
    durationSec: typeof row.duration_sec === "number" ? row.duration_sec : 0,
    outcome: row.outcome ?? "Completada",
    overallScore:
      row.overall_score !== null && Number.isFinite(Number(row.overall_score))
        ? Number(row.overall_score)
        : null,
    evaluation: Array.isArray(row.evaluation) ? (row.evaluation as FeedbackEvaluationItem[]) : [],
    transcripts: Array.isArray(row.transcripts) ? (row.transcripts as FeedbackTranscriptTurn[]) : [],
    createdAt: row.created_at ?? new Date().toISOString(),
  }));
}

async function maybeEnrichSynthesisWithGpt(report: PersonalizedFeedbackReport): Promise<PersonalizedFeedbackReport> {
  if (!report.hasHistory) return report;

  if (!coachConfigured()) {
    return {
      ...report,
      source: "rules",
      aiNotice: "Síntesis generada con reglas oficiales (OpenAI no configurado).",
    };
  }

  if (isOpenAiRateLimited()) {
    return {
      ...report,
      source: "rules",
      aiNotice: "Síntesis generada con reglas oficiales (OpenAI en espera por límite HTTP 429).",
    };
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return report;

  try {
    const client = new OpenAI({ apiKey, maxRetries: 0, timeout: 4_500 });
    const prompt = [
      `Academia: ${report.academy.toUpperCase()}`,
      `Sesiones analizadas: ${report.sessionCount}`,
      `Promedio: ${report.averageScore ?? "N/A"}/100 · Última: ${report.latestScore ?? "N/A"}/100`,
      `Fortalezas: ${report.strengths.map((s) => `${s.label} (${s.averageScore}/100)`).join(", ") || "Ninguna aún"}`,
      `Brechas: ${report.gaps.map((g) => `${g.label} (${g.averageScore}/100)`).join(", ") || "Ninguna"}`,
      `Tendencia: ${report.comparison.note}`,
      report.recommendedScenario ? `Escenario sugerido: ${report.recommendedScenario.name}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      max_tokens: 140,
      messages: [
        {
          role: "system",
          content:
            "Eres coach de calidad en WIN Internet (Perú). Redacta una síntesis breve (máximo 2 oraciones, español neutro) basada ÚNICAMENTE en los datos entregados. No inventes criterios, cifras ni recomendaciones fuera de los datos.",
        },
        { role: "user", content: prompt },
      ],
    });

    const text = completion.choices[0]?.message?.content?.trim();
    if (text) {
      return { ...report, synthesis: text, source: "ai" };
    }
    return report;
  } catch (error) {
    if (error instanceof APIError && error.status === 429) {
      recordOpenAiRateLimit();
      return {
        ...report,
        source: "rules",
        aiNotice: "Síntesis generada con reglas oficiales (límite de cuota OpenAI HTTP 429).",
      };
    }
    return {
      ...report,
      source: "rules",
      aiNotice: "Síntesis generada con reglas oficiales (OpenAI no disponible temporalmente).",
    };
  }
}

export async function generateAdvisorFeedbackForAuthUser(params: {
  authUserId: string;
  academy?: AcademySlug;
  useAiSynthesis?: boolean;
}): Promise<{
  reportsByAcademy: Partial<Record<AcademySlug, PersonalizedFeedbackReport>>;
  enabledAcademies: AcademySlug[];
  primaryAcademy: AcademySlug;
}> {
  const db = supabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  const [{ data: profile }, { data: rawSessions }, allScenarios] = await Promise.all([
    db
      .from("users")
      .select("academia_principal, academias_habilitadas")
      .eq("auth_user_id", params.authUserId)
      .maybeSingle(),
    db
      .from("practice_sessions")
      .select(
        "id, academy, mode, scenario_id, persona_id, date_label, duration_sec, outcome, overall_score, evaluation, transcripts, created_at",
      )
      .or(`auth_user_id.eq.${params.authUserId},user_id.eq.${params.authUserId}`)
      .order("created_at", { ascending: false })
      .limit(50),
    getScenarioRepository().list().catch(() => []),
  ]);

  const primaryAcademy = normalizeAcademySlug(profile?.academia_principal) ?? "comercial";
  const rawEnabled = Array.isArray(profile?.academias_habilitadas)
    ? profile.academias_habilitadas
        .map((a) => normalizeAcademySlug(a))
        .filter((a): a is AcademySlug => a !== null)
    : [];
  const enabledAcademies: AcademySlug[] =
    rawEnabled.length > 0 ? Array.from(new Set(rawEnabled)) : [primaryAcademy];

  const targetAcademies = params.academy && enabledAcademies.includes(params.academy)
    ? [params.academy]
    : enabledAcademies;

  const sessions = mapSessionRowsToFeedbackRecords((rawSessions ?? []) as RawSessionRow[]);
  const activeScenarios = allScenarios.filter((s) => s.status === "activo");

  const reportsByAcademy: Partial<Record<AcademySlug, PersonalizedFeedbackReport>> = {};
  for (const ac of targetAcademies) {
    const baseReport = buildPersonalizedFeedback(sessions, activeScenarios, ac);
    reportsByAcademy[ac] = params.useAiSynthesis
      ? await maybeEnrichSynthesisWithGpt(baseReport)
      : baseReport;
  }

  return { reportsByAcademy, enabledAcademies, primaryAcademy };
}

export async function getAuthenticatedFeedbackForCurrentUser(academy?: AcademySlug) {
  if (!supabaseConfigured() && !supabaseAdminConfigured()) {
    return null;
  }
  const serverClient = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await serverClient.auth.getUser();
  if (error || !user) return null;

  return generateAdvisorFeedbackForAuthUser({
    authUserId: user.id,
    academy,
    useAiSynthesis: true,
  });
}
