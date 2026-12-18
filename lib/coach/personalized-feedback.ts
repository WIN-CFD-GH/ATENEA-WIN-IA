import type { AcademySlug } from "@/lib/domain/academies";
import type { AdminScenario } from "@/lib/domain/admin-scenarios";
import { normalizeAcademySlug } from "@/lib/domain/academies";
import { ATC_RUBRIC, ATC_RUBRIC_BY_ID } from "@/lib/domain/atc-rubric";
import { RUBRIC, RUBRIC_BY_ID } from "@/lib/domain/rubric";

export type FeedbackEvaluationItem = {
  criterionId?: string;
  score?: number;
  evidence?: string;
  suggestion?: string;
};

export type FeedbackTranscriptTurn = {
  at?: number;
  speaker?: string;
  role?: string;
  text?: string;
};

export type FeedbackSessionRecord = {
  id: string;
  academy: string;
  mode: string;
  scenarioId: string | null;
  personaId: string | null;
  dateLabel: string;
  durationSec: number;
  outcome: string;
  overallScore: number | null;
  evaluation: FeedbackEvaluationItem[];
  transcripts: FeedbackTranscriptTurn[];
  createdAt: string;
};

export type FeedbackFinding = {
  criterionId: string;
  label: string;
  shortLabel: string;
  averageScore: number;
  latestScore: number;
  occurrences: number;
  recurrentGap: boolean;
  evidence: string | null;
  recommendation: string;
};

export type HistoricalComparison = {
  hasTrend: boolean;
  previousScore: number | null;
  latestScore: number | null;
  delta: number | null;
  previousDateLabel: string | null;
  latestDateLabel: string | null;
  improvedCriteria: { criterionId: string; label: string; delta: number }[];
  recurrentCriteria: { criterionId: string; label: string; avgScore: number; count: number }[];
  note: string;
};

export type RecommendedScenario = {
  id: string;
  name: string;
  academy: AcademySlug;
  difficulty: string;
  objective: string;
  reason: string;
  href: string;
};

export type PersonalizedFeedbackReport = {
  academy: AcademySlug;
  hasHistory: boolean;
  sessionCount: number;
  averageScore: number | null;
  latestScore: number | null;
  strengths: FeedbackFinding[];
  gaps: FeedbackFinding[];
  comparison: HistoricalComparison;
  recommendedScenario: RecommendedScenario | null;
  synthesis: string;
  source: "rules" | "ai";
  aiNotice?: string;
};

function getCriterionMeta(academy: AcademySlug, criterionId: string): { label: string; shortLabel: string; description: string } {
  if (academy === "atc") {
    const item = Object.hasOwn(ATC_RUBRIC_BY_ID, criterionId)
      ? ATC_RUBRIC_BY_ID[criterionId as keyof typeof ATC_RUBRIC_BY_ID]
      : undefined;
    if (item) {
      return { label: item.label, shortLabel: item.shortLabel, description: item.description };
    }
  }
  if (academy === "comercial") {
    const item = Object.hasOwn(RUBRIC_BY_ID, criterionId)
      ? RUBRIC_BY_ID[criterionId as keyof typeof RUBRIC_BY_ID]
      : undefined;
    if (item) {
      return { label: item.label, shortLabel: item.shortLabel, description: item.description };
    }
  }
  return { label: criterionId, shortLabel: criterionId, description: "Criterio oficial de evaluación." };
}

function defaultCriterionOrder(academy: AcademySlug): string[] {
  if (academy === "atc") return ATC_RUBRIC.map((c) => c.id);
  if (academy === "comercial") return RUBRIC.map((c) => c.id);
  return [];
}

function pickTranscriptQuote(session: FeedbackSessionRecord): string | null {
  const advisorTurn = session.transcripts.find(
    (t) => (t.speaker === "advisor" || t.role === "advisor") && typeof t.text === "string" && t.text.trim().length > 0,
  );
  return advisorTurn?.text?.trim() ?? null;
}

const GAP_SCENARIO_KEYWORDS: Record<string, RegExp> = {
  // ATC
  greeting: /saludo|consulta|facturacion|saldo/,
  identification: /identidad|titular|baja|traslado|cambio|portabilidad|suspension|validacion/,
  empathy: /reclamo|molesto|hostil|critico|baja|queja/,
  knowledge_speech: /facturacion|saldo|cambio|plan|portabilidad|soporte/,
  wait_time: /soporte|traslado|facturacion|cambio/,
  closing_survey: /consulta|facturacion|encuesta/,
  // Comercial
  opening: /precio|indeciso|inicial/,
  discovery: /indeciso|informado|remoto|hogar/,
  coverage: /remoto|cobertura|traslado/,
  offer: /informado|competencia|velocidad/,
  objections: /precio|competencia|desconfiado|indeciso/,
  closing: /apurado|indeciso|precio/,
};

function difficultyLabel(diff: AdminScenario["difficulty"]): string {
  switch (diff) {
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

function scenarioHref(academy: AcademySlug, scenarioId: string): string {
  if (academy === "atc") return `/entrenador-atc/sesion/${encodeURIComponent(scenarioId)}`;
  if (academy === "comercial") return `/entrenador`;
  return "/";
}

function recommendScenarioForGap(
  academy: AcademySlug,
  primaryGap: FeedbackFinding | undefined,
  activeScenarios: readonly AdminScenario[],
): RecommendedScenario | null {
  const candidates = activeScenarios.filter((s) => s.academy === academy && s.status === "activo");
  if (candidates.length === 0) return null;

  let chosen = candidates[0]!;
  if (primaryGap) {
    const pattern = GAP_SCENARIO_KEYWORDS[primaryGap.criterionId];
    if (pattern) {
      const matched = candidates.find((s) =>
        pattern.test(`${s.id} ${s.name} ${s.managementType} ${s.objective}`.toLowerCase()),
      );
      if (matched) chosen = matched;
    }
  }

  return {
    id: chosen.id,
    name: chosen.name,
    academy,
    difficulty: difficultyLabel(chosen.difficulty),
    objective: chosen.objective,
    reason: primaryGap
      ? `Refuerza «${primaryGap.label}» (${primaryGap.averageScore}/100) con este escenario autorizado de ${academy.toUpperCase()}.`
      : `Escenario activo recomendado para consolidar tu desempeño en ${academy.toUpperCase()}.`,
    href: scenarioHref(academy, chosen.id),
  };
}

/**
 * Construye retroalimentación personalizada determinista a partir de sesiones reales
 * en Supabase (`practice_sessions`) y escenarios activos (`public.scenarios`).
 */
export function buildPersonalizedFeedback(
  rawSessions: readonly FeedbackSessionRecord[],
  activeScenarios: readonly AdminScenario[],
  academyInput: AcademySlug,
): PersonalizedFeedbackReport {
  const academy = academyInput;
  const sessions = [...rawSessions]
    .filter((s) => (normalizeAcademySlug(s.academy) ?? "comercial") === academy)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (sessions.length === 0) {
    return {
      academy,
      hasHistory: false,
      sessionCount: 0,
      averageScore: null,
      latestScore: null,
      strengths: [],
      gaps: [],
      comparison: {
        hasTrend: false,
        previousScore: null,
        latestScore: null,
        delta: null,
        previousDateLabel: null,
        latestDateLabel: null,
        improvedCriteria: [],
        recurrentCriteria: [],
        note: "Aún no tienes prácticas registradas en esta academia para calcular evolución.",
      },
      recommendedScenario: recommendScenarioForGap(academy, undefined, activeScenarios),
      synthesis: "Completa tu primera práctica para recibir fortalezas, brechas y recomendaciones basadas en tu desempeño real.",
      source: "rules",
    };
  }

  const scored = sessions.filter((s) => s.overallScore !== null && Number.isFinite(Number(s.overallScore)));
  const averageScore =
    scored.length > 0
      ? Math.round(scored.reduce((acc, s) => acc + Number(s.overallScore ?? 0), 0) / scored.length)
      : null;
  const latest = sessions[0]!;
  const previous = sessions.length >= 2 ? sessions[1]! : null;
  const latestScore = latest.overallScore !== null ? Math.round(Number(latest.overallScore)) : null;
  const previousScore = previous && previous.overallScore !== null ? Math.round(Number(previous.overallScore)) : null;

  const criterionStats = new Map<
    string,
    {
      scores: number[];
      latestScore: number;
      previousScore: number | null;
      lowCount: number;
      evidence: string | null;
      suggestion: string | null;
    }
  >();

  for (const [sessionIndex, session] of sessions.entries()) {
    for (const item of session.evaluation) {
      if (!item.criterionId || typeof item.score !== "number" || !Number.isFinite(item.score)) continue;
      const existing = criterionStats.get(item.criterionId) ?? {
        scores: [],
        latestScore: item.score,
        previousScore: null,
        lowCount: 0,
        evidence: null,
        suggestion: null,
      };
      existing.scores.push(item.score);
      if (sessionIndex === 0) existing.latestScore = item.score;
      if (sessionIndex === 1) existing.previousScore = item.score;
      if (item.score < 70) existing.lowCount += 1;
      if (!existing.evidence && typeof item.evidence === "string" && item.evidence.trim().length > 0) {
        existing.evidence = item.evidence.trim();
      }
      if (!existing.suggestion && typeof item.suggestion === "string" && item.suggestion.trim().length > 0) {
        existing.suggestion = item.suggestion.trim();
      }
      criterionStats.set(item.criterionId, existing);
    }
  }

  const fallbackQuote = pickTranscriptQuote(latest);
  const findings: FeedbackFinding[] = [];

  for (const [criterionId, stat] of criterionStats.entries()) {
    const meta = getCriterionMeta(academy, criterionId);
    const avg = Math.round(stat.scores.reduce((a, b) => a + b, 0) / stat.scores.length);
    findings.push({
      criterionId,
      label: meta.label,
      shortLabel: meta.shortLabel,
      averageScore: avg,
      latestScore: Math.round(stat.latestScore),
      occurrences: stat.scores.length,
      recurrentGap: stat.lowCount >= 2,
      evidence: stat.evidence ?? fallbackQuote,
      recommendation: stat.suggestion ?? meta.description,
    });
  }

  // Ordenar por criterio oficial cuando haya empates
  const officialOrder = defaultCriterionOrder(academy);
  const orderIndex = (id: string) => {
    const idx = officialOrder.indexOf(id);
    return idx === -1 ? 999 : idx;
  };

  const strengths = [...findings]
    .filter((f) => f.averageScore >= 70)
    .sort((a, b) => b.averageScore - a.averageScore || orderIndex(a.criterionId) - orderIndex(b.criterionId))
    .slice(0, 3);

  const gaps = [...findings]
    .filter((f) => f.averageScore < 80)
    .sort((a, b) => a.averageScore - b.averageScore || orderIndex(a.criterionId) - orderIndex(b.criterionId))
    .slice(0, 3);

  // Si todos los criterios superan 80, mostrar el criterio con menor margen como oportunidad de perfeccionamiento
  if (gaps.length === 0 && findings.length > 0) {
    const lowest = [...findings].sort((a, b) => a.averageScore - b.averageScore)[0];
    if (lowest) gaps.push(lowest);
  }

  const improvedCriteria: HistoricalComparison["improvedCriteria"] = [];
  const recurrentCriteria: HistoricalComparison["recurrentCriteria"] = [];

  for (const [criterionId, stat] of criterionStats.entries()) {
    const meta = getCriterionMeta(academy, criterionId);
    if (stat.previousScore !== null && stat.latestScore - stat.previousScore >= 5) {
      improvedCriteria.push({
        criterionId,
        label: meta.label,
        delta: Math.round(stat.latestScore - stat.previousScore),
      });
    }
    if (stat.lowCount >= 2) {
      const avg = Math.round(stat.scores.reduce((a, b) => a + b, 0) / stat.scores.length);
      recurrentCriteria.push({
        criterionId,
        label: meta.label,
        avgScore: avg,
        count: stat.lowCount,
      });
    }
  }

  const delta = latestScore !== null && previousScore !== null ? latestScore - previousScore : null;
  const hasTrend = sessions.length >= 2 && delta !== null;

  const comparison: HistoricalComparison = {
    hasTrend,
    previousScore,
    latestScore,
    delta,
    previousDateLabel: previous?.dateLabel ?? null,
    latestDateLabel: latest.dateLabel,
    improvedCriteria: improvedCriteria.sort((a, b) => b.delta - a.delta).slice(0, 3),
    recurrentCriteria: recurrentCriteria.sort((a, b) => a.avgScore - b.avgScore).slice(0, 3),
    note: hasTrend
      ? delta > 0
        ? `Mejora de +${delta} puntos respecto a tu práctica anterior (${previous?.dateLabel ?? "previa"}).`
        : delta < 0
          ? `Variación de ${delta} puntos respecto a tu práctica anterior (${previous?.dateLabel ?? "previa"}).`
          : `Puntaje estable respecto a tu práctica anterior (${previous?.dateLabel ?? "previa"}).`
      : "Se necesitan al menos 2 prácticas registradas en esta academia para comparar evolución.",
  };

  const recommendedScenario = recommendScenarioForGap(academy, gaps[0], activeScenarios);

  const topStrength = strengths[0];
  const topGap = gaps[0];
  const synthesisParts: string[] = [];
  if (topStrength) {
    synthesisParts.push(`Destacas en ${topStrength.label} (${topStrength.averageScore}/100).`);
  }
  if (topGap) {
    synthesisParts.push(`Tu principal oportunidad de mejora es ${topGap.label} (${topGap.averageScore}/100).`);
  }
  if (hasTrend && delta !== null) {
    synthesisParts.push(comparison.note);
  }

  return {
    academy,
    hasHistory: true,
    sessionCount: sessions.length,
    averageScore,
    latestScore,
    strengths,
    gaps,
    comparison,
    recommendedScenario,
    synthesis: synthesisParts.join(" ") || "Revisa el detalle por criterio para continuar mejorando.",
    source: "rules",
  };
}
