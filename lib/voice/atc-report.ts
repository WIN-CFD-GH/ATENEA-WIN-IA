import { ATC_RUBRIC, ATC_RUBRIC_BY_ID, type AtcCriterionScore } from "@/lib/domain/atc-rubric";
import type { AtcOutcome } from "@/lib/domain/atc-trainer";
import type { Improvement } from "@/lib/domain/trainer";
import type { AtcTranscriptEvaluation } from "@/lib/evaluator/atc-types";
import { NO_VERIFIED_QUOTE } from "@/lib/evaluator/types";

import { heuristicAtcOutcome, heuristicAtcScores } from "./atc-heuristics";
import { ATC_OUTCOME_VALUES, OUTCOME_FIELD, evidenceField, scoreField, suggestionField } from "./evaluation-fields";
import type { PracticeSource } from "./report";
import type { VoiceAnalysis, VoiceTurn } from "./types";

export type AtcPracticeEvaluation = {
  source: PracticeSource;
  model?: string;
  scores: AtcCriterionScore[];
  outcome: AtcOutcome;
  improvements: Improvement[];
  summary?: string;
};

const NO_EVIDENCE = "Sin evidencia en la llamada.";

function toImprovement(score: AtcCriterionScore): Improvement {
  const match = /^en lugar de\s+(.+?),\s*prueba\s+(.+)$/i.exec(score.suggestion.trim());
  if (match?.[1] !== undefined && match[2] !== undefined) {
    return { instead: match[1].trim(), tryThis: match[2].trim() };
  }
  const label = ATC_RUBRIC_BY_ID[score.criterionId].shortLabel;
  const instead =
    score.evidence === NO_EVIDENCE || score.evidence === NO_VERIFIED_QUOTE ? `Omitir «${label}»` : `“${score.evidence}”`;
  return { instead, tryThis: score.suggestion };
}

export function atcImprovementsFrom(scores: readonly AtcCriterionScore[]): Improvement[] {
  return [...scores].sort((a, b) => a.score - b.score).slice(0, 3).map(toImprovement);
}

export function preliminaryAtcEvaluation(turns: readonly VoiceTurn[]): AtcPracticeEvaluation {
  const scores = heuristicAtcScores(turns);
  return {
    source: "preliminary",
    scores,
    outcome: heuristicAtcOutcome(turns),
    improvements: atcImprovementsFrom(scores),
  };
}

export function evaluationFromAtcEvaluator(evaluation: AtcTranscriptEvaluation): AtcPracticeEvaluation {
  const scores: AtcCriterionScore[] = evaluation.criteria.map((c) => ({
    criterionId: c.criterionId,
    score: c.score,
    evidence: c.evidence,
    suggestion: c.suggestion,
  }));
  return {
    source: "ai",
    model: evaluation.model,
    scores,
    outcome: evaluation.outcome,
    improvements: atcImprovementsFrom(scores),
    summary: evaluation.summary,
  };
}

function asScore(value: unknown): number | undefined {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value) : Number.NaN;
  return Number.isFinite(n) ? Math.round(Math.max(0, Math.min(100, n))) : undefined;
}

function asText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

export function evaluationFromAtcAnalysis(
  analysis: VoiceAnalysis | null,
  turns: readonly VoiceTurn[],
): AtcPracticeEvaluation | undefined {
  if (analysis === null) return undefined;
  const fallback = new Map(heuristicAtcScores(turns).map((item) => [item.criterionId, item]));
  let found = 0;
  const scores = ATC_RUBRIC.map((criterion): AtcCriterionScore => {
    const score = asScore(analysis.data[scoreField(criterion.id)]?.value);
    const backup = fallback.get(criterion.id)!;
    if (score === undefined) return backup;
    found += 1;
    const evidence = asText(analysis.data[evidenceField(criterion.id)]?.value);
    const suggestion = asText(analysis.data[suggestionField(criterion.id)]?.value);
    return {
      criterionId: criterion.id,
      score,
      evidence: evidence ?? backup.evidence,
      suggestion: suggestion ?? analysis.criteria[criterion.id]?.rationale ?? backup.suggestion,
    };
  });
  if (found === 0) return undefined;

  const rawOutcome = asText(analysis.data[OUTCOME_FIELD]?.value);
  const outcome = ATC_OUTCOME_VALUES.find((v) => v === rawOutcome) ?? heuristicAtcOutcome(turns);
  return {
    source: "elevenlabs",
    scores,
    outcome,
    improvements: atcImprovementsFrom(scores),
    summary: analysis.summary === "" ? undefined : analysis.summary,
  };
}

export async function requestAtcEvaluation(
  turns: readonly VoiceTurn[],
  scenarioId: string,
  greetingStartSec?: number | null,
): Promise<{ ok: true; evaluation: AtcTranscriptEvaluation } | { ok: false; message: string }> {
  try {
    const response = await fetch("/api/evaluate/atc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        turns: turns.map((t) => ({ role: t.role === "advisor" ? "advisor" : "customer", text: t.text })),
        context: {
          scenarioId,
          ...(typeof greetingStartSec === "number" && Number.isFinite(greetingStartSec)
            ? { greetingStartSec }
            : {}),
        },
      }),
    });
    if (!response.ok) return { ok: false, message: `HTTP ${response.status}` };
    const evaluation = (await response.json()) as AtcTranscriptEvaluation;
    return { ok: true, evaluation };
  } catch {
    return { ok: false, message: "Error de red al evaluar la llamada ATC." };
  }
}
