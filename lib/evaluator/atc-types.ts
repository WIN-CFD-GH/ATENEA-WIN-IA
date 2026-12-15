import type { AtcCriterionScore } from "@/lib/domain/atc-rubric";
import type { AtcOutcome } from "@/lib/domain/atc-trainer";

import type { EvaluatorTurn } from "./types";

export type AtcEvaluationContext = {
  scenarioId: string;
  scenarioTitle: string;
  customerName: string;
  /** Segundos transcurridos desde la conexión hasta el inicio del saludo del asesor (si se midió en vivo). */
  greetingStartSec?: number | null;
};

export type AtcEvaluationRequest = {
  turns: EvaluatorTurn[];
  context: AtcEvaluationContext;
};

export type EvaluatedAtcCriterion = AtcCriterionScore & { evidenceVerified: boolean };

export type AtcTranscriptEvaluation = {
  model: string;
  criteria: EvaluatedAtcCriterion[];
  total: number;
  outcome: AtcOutcome;
  summary: string;
  droppedQuotes: number;
  latencyMs: number;
};
