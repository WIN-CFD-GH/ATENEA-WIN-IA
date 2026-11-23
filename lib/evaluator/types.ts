import { INTEREST_LABELS, LOSS_REASON_LABELS, type InterestLevel, type LossReason } from "@/lib/domain/calls";
import type { CriterionScore } from "@/lib/domain/rubric";

/**
 * The shared AI evaluator's contract. Client-safe: types, enums, labels and
 * limits only. The evaluator itself (`./server.ts`) runs on the server and is
 * reached through `POST /api/evaluate` by real calls and practice sessions alike.
 */

export type EvaluatorRole = "advisor" | "customer";

export type EvaluatorTurn = { role: EvaluatorRole; text: string };

export type EvaluationContext = {
  kind: "real" | "practice";
  /** The simulated customer's name, for practice sessions. */
  personaName?: string;
  /** Acquisition channel label, e.g. "Google Search". */
  channel?: string;
  /** Plan under discussion, when known beforehand. */
  plan?: string;
};

export type EvaluationRequest = { turns: EvaluatorTurn[]; context: EvaluationContext };

export const EVALUATION_LIMITS = {
  maxTurns: 200,
  maxChars: 40_000,
  maxTurnChars: 4_000,
  maxContextChars: 120,
} as const;

export const EVALUATOR_OUTCOMES = ["sale", "no-sale", "next-step"] as const;
export type EvaluatorOutcome = (typeof EVALUATOR_OUTCOMES)[number];

export const EVALUATOR_OUTCOME_LABELS: Record<EvaluatorOutcome, string> = {
  sale: "Venta",
  "no-sale": "No venta",
  "next-step": "Siguiente paso agendado",
};

export const EVALUATOR_OBJECTIONS = [
  "price",
  "coverage",
  "competitor",
  "think-about-it",
  "speed",
  "contract",
  "other",
] as const;
export type EvaluatorObjectionKind = (typeof EVALUATOR_OBJECTIONS)[number];

export const EVALUATOR_OBJECTION_LABELS: Record<EvaluatorObjectionKind, string> = {
  price: "Precio",
  coverage: "Cobertura",
  competitor: "Competidor",
  "think-about-it": "“Lo voy a pensar”",
  speed: "Velocidad",
  contract: "Contrato / permanencia",
  other: "Otra",
};

/** The domain's loss reasons plus a catch-all. */
export const EVALUATOR_LOSS_REASONS = [...(Object.keys(LOSS_REASON_LABELS) as LossReason[]), "other"] as const;
export type EvaluatorLossReason = LossReason | "other";

export const EVALUATOR_LOSS_REASON_LABELS: Record<EvaluatorLossReason, string> = { ...LOSS_REASON_LABELS, other: "Otro motivo" };

export const EVALUATOR_INTEREST_LEVELS = Object.keys(INTEREST_LABELS) as InterestLevel[];

/** Shown instead of a quote the evaluator could not back with the transcript. */
export const NO_VERIFIED_QUOTE = "Sin cita verificable en la transcripción.";

/** A rubric score as the evaluator produced it; `evidence` is a verified verbatim quote or `NO_VERIFIED_QUOTE`. */
export type EvaluatedCriterion = CriterionScore & { evidenceVerified: boolean };

export type EvaluatedObjection = { kind: EvaluatorObjectionKind; quote: string | null };

export type TranscriptEvaluation = {
  /** The OpenRouter model that produced the evaluation. */
  model: string;
  /** One entry per rubric criterion, in `RUBRIC` order. */
  criteria: EvaluatedCriterion[];
  /** `weightedScore` over `criteria`. */
  total: number;
  outcome: EvaluatorOutcome;
  outcomeQuote: string | null;
  lossReason: EvaluatorLossReason | null;
  objections: EvaluatedObjection[];
  competitorMentioned: string | null;
  interestLevel: InterestLevel;
  /** At most three lines, Spanish. */
  summary: string;
  /** Quotes the model returned that were not found in the transcript (dropped). */
  droppedQuotes: number;
  latencyMs: number;
};

export type EvaluationErrorCode = "invalid_request" | "evaluator_unavailable" | "evaluator_upstream";

export type EvaluationErrorBody = { error: EvaluationErrorCode; message: string };

/** "Evaluador IA (OpenRouter · anthropic/claude-…)". */
export function evaluatorSourceLabel(model: string): string {
  return `Evaluador IA (OpenRouter · ${model})`;
}
