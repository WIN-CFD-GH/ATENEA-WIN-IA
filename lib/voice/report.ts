import { RUBRIC, RUBRIC_BY_ID, type CriterionScore } from "@/lib/domain/rubric";
import type { Improvement, PracticeOutcome } from "@/lib/domain/trainer";
import { NO_VERIFIED_QUOTE, type EvaluatorOutcome, type TranscriptEvaluation } from "@/lib/evaluator/types";

import { OUTCOME_FIELD, OUTCOME_VALUES, evidenceField, scoreField, suggestionField } from "./evaluation-fields";
import { heuristicOutcome, heuristicScores } from "./heuristics";
import type { VoiceAnalysis, VoiceTurn } from "./types";

/**
 * Turns a finished voice call into the same shape a seeded practice session
 * has: rubric scores (with quote and coaching line), outcome and improvements.
 * Fallback chain, best first:
 * - "ai": the shared OpenRouter evaluator (`/api/evaluate`), the same one that
 *   analyses real calls; it scores the captured transcript right after hang-up;
 * - "elevenlabs": the ElevenLabs post-call analysis configured with the rubric;
 * - "preliminary": the keyword heuristic.
 */
export type PracticeSource = "ai" | "elevenlabs" | "preliminary";

export type PracticeEvaluation = {
  source: PracticeSource;
  /** The OpenRouter model, when `source` is "ai". */
  model?: string;
  scores: CriterionScore[];
  outcome: PracticeOutcome;
  improvements: Improvement[];
  summary?: string;
};

const NO_EVIDENCE = "Sin evidencia en la llamada.";

function asScore(value: unknown): number | undefined {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value) : Number.NaN;
  return Number.isFinite(number) ? Math.round(Math.max(0, Math.min(100, number))) : undefined;
}

function asText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function stripQuotes(text: string): string {
  return text.replace(/^["“«]+|["”»]+$/g, "").trim();
}

/** "En lugar de X, prueba Y" → { instead, tryThis }. */
function toImprovement(score: CriterionScore): Improvement {
  const match = /^en lugar de\s+(.+?),\s*prueba\s+(.+)$/i.exec(score.suggestion.trim());
  if (match?.[1] !== undefined && match[2] !== undefined) {
    return { instead: match[1].trim(), tryThis: match[2].trim() };
  }
  const label = RUBRIC_BY_ID[score.criterionId].shortLabel;
  const instead = score.evidence === NO_EVIDENCE || score.evidence === NO_VERIFIED_QUOTE ?`Omitir «${label}»` : `“${score.evidence}”`;
  return { instead, tryThis: score.suggestion };
}

/** The three weakest criteria become "Qué cambiar". */
export function improvementsFrom(scores: readonly CriterionScore[]): Improvement[] {
  return [...scores]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map(toImprovement);
}

export function preliminaryEvaluation(turns: readonly VoiceTurn[]): PracticeEvaluation {
  const scores = heuristicScores(turns);
  return { source: "preliminary", scores, outcome: heuristicOutcome(turns), improvements: improvementsFrom(scores) };
}

/**
 * Maps the post-call analysis onto the rubric. Returns `undefined` when the
 * analysis carries no rubric scores at all (the caller falls back); single
 * missing criteria are filled from the heuristic so the scorecard is complete.
 */
export function evaluationFromAnalysis(
  analysis: VoiceAnalysis | null,
  turns: readonly VoiceTurn[],
): PracticeEvaluation | undefined {
  if (analysis === null) return undefined;
  const fallback = new Map(heuristicScores(turns).map((item) => [item.criterionId, item]));
  let found = 0;
  const scores = RUBRIC.map((criterion): CriterionScore => {
    const score = asScore(analysis.data[scoreField(criterion.id)]?.value);
    const backup = fallback.get(criterion.id)!;
    if (score === undefined) return backup;
    found += 1;
    const evidence = asText(analysis.data[evidenceField(criterion.id)]?.value);
    const suggestion = asText(analysis.data[suggestionField(criterion.id)]?.value);
    return {
      criterionId: criterion.id,
      score,
      evidence: evidence === undefined ? backup.evidence : stripQuotes(evidence),
      suggestion: suggestion ?? analysis.criteria[criterion.id]?.rationale ?? backup.suggestion,
    };
  });
  if (found === 0) return undefined;

  const rawOutcome = asText(analysis.data[OUTCOME_FIELD]?.value);
  const outcome = OUTCOME_VALUES.find((value) => value === rawOutcome) ?? heuristicOutcome(turns);
  return {
    source: "elevenlabs",
    scores,
    outcome,
    improvements: improvementsFrom(scores),
    summary: analysis.summary === "" ? undefined : analysis.summary,
  };
}

const PRACTICE_OUTCOME_BY_EVALUATOR: Record<EvaluatorOutcome, PracticeOutcome> = {
  sale: "accepted",
  "next-step": "follow-up",
  "no-sale": "rejected",
};

/** Maps the shared evaluator's result onto the practice report. */
export function evaluationFromEvaluator(evaluation: TranscriptEvaluation): PracticeEvaluation {
  const scores: CriterionScore[] = evaluation.criteria.map(({ criterionId, score, evidence, suggestion }) => ({
    criterionId,
    score,
    evidence,
    suggestion,
  }));
  return {
    source: "ai",
    model: evaluation.model,
    scores,
    outcome: PRACTICE_OUTCOME_BY_EVALUATOR[evaluation.outcome],
    improvements: improvementsFrom(scores),
    summary: evaluation.summary,
  };
}
