import type { RubricCriterionId } from "@/lib/domain/rubric";

/**
 * Live coaching contract. Client-safe: types, enums, labels and limits only.
 * The classifier (`./server.ts`) runs on the server behind `POST /api/coach`;
 * the playbook (`./playbook.ts`) and the selection rules (`./select.ts`) are pure.
 */

/** The objection the prospect is raising right now; `ninguna` when there is none. */
export const COACH_OBJECTIONS = [
  "precio",
  "competidor",
  "cobertura",
  "lo_voy_a_pensar",
  "velocidad",
  "soporte",
  "contrato_permanencia",
  "instalacion",
  "ninguna",
] as const;
export type CoachObjection = (typeof COACH_OBJECTIONS)[number];
export type ActiveObjection = Exclude<CoachObjection, "ninguna">;

export const COACH_OBJECTION_LABELS: Record<CoachObjection, string> = {
  precio: "Precio",
  competidor: "Competidor",
  cobertura: "Cobertura",
  lo_voy_a_pensar: "«Lo voy a pensar»",
  velocidad: "Velocidad",
  soporte: "Soporte",
  contrato_permanencia: "Contrato / permanencia",
  instalacion: "Instalación",
  ninguna: "Sin objeción",
};

export const COACH_STAGES = ["apertura", "descubrimiento", "oferta", "manejo_objeciones", "cierre"] as const;
export type CoachStage = (typeof COACH_STAGES)[number];

export const COACH_STAGE_LABELS: Record<CoachStage, string> = {
  apertura: "Apertura",
  descubrimiento: "Descubrimiento",
  oferta: "Oferta",
  manejo_objeciones: "Manejo de objeciones",
  cierre: "Cierre",
};

/** Rubric steps the advisor may still be missing; each is a Decisions predicate. */
export const COACH_MISSING_STEPS = [
  "opening_missing",
  "discovery_missing",
  "coverage_missing",
  "benefit_missing",
  "close_missing",
] as const;
export type CoachMissingStep = (typeof COACH_MISSING_STEPS)[number];

/** Prospect interest levels, low → high; the score is a 0–3 weighted average of their indices. */
export const COACH_INTEREST_LEVELS = ["frío", "tibio", "interesado", "listo para cerrar"] as const;
export const COACH_INTEREST_MAX = COACH_INTEREST_LEVELS.length - 1;

export type CoachCardKind = "objection" | "stage" | "missing" | "interest";

/** An approved WIN playbook card: what to do and one line the advisor can say. */
export type CoachCard = {
  id: string;
  kind: CoachCardKind;
  /** Short heading. */
  title: string;
  /** One sentence: what to do next. */
  tip: string;
  /** A natural phrase the advisor can say; never invents prices or promotions. */
  suggestedLine: string;
  rubricCriterionId: RubricCriterionId;
  /** Higher wins when several cards apply. */
  priority: number;
};

/** What the classifier returned, before any card is chosen. */
export type CoachSignals = {
  objection: CoachObjection;
  /** 0–1; 0 when the question was refused. */
  objectionConfidence: number;
  /** `null` when the question was refused. */
  stage: CoachStage | null;
  stageConfidence: number;
  /** 0–3 (`COACH_INTEREST_LEVELS` indices); `null` when refused. */
  interest: number | null;
  /** Probability that each step is still missing; 0 when refused. */
  missingProbabilities: Record<CoachMissingStep, number>;
  /** Probability that the prospect insists on an objection the advisor already answered once. */
  insistProbability: number;
};

export type CoachRole = "advisor" | "customer";

export type CoachTurn = { role: CoachRole; text: string };

export type CoachMode = "training" | "exam";

export type CoachSource = "ai" | "rules";

export type CoachAiStatus = "available" | "unconfigured" | "rate_limited" | "unavailable";

export type CoachContextSummary = {
  academy: string;
  academyLabel: string;
  scenarioName?: string;
  personaName?: string;
  difficulty?: string;
};

export type CoachRequest = {
  personaId: string;
  turns: CoachTurn[];
  scenarioId?: string;
  academy?: string;
  mode?: CoachMode;
};

export const COACH_LIMITS = {
  maxTurns: 40,
  maxChars: 12_000,
  maxTurnChars: 2_000,
  maxPersonaIdChars: 64,
} as const;

/** `POST /api/coach` success body. */
export type CoachResponse = {
  primary: CoachCard;
  secondary?: CoachCard;
  signals: {
    objection: CoachObjection;
    objectionConfidence: number;
    stage: CoachStage | null;
    interest: number | null;
    missing: CoachMissingStep[];
  };
  /** Time spent in the classifier call, measured on the server. */
  latencyMs: number;
  model: string;
  source?: CoachSource;
  aiStatus?: CoachAiStatus;
  aiNotice?: string;
  context?: CoachContextSummary;
};

export type CoachErrorCode = "invalid_request" | "coach_unavailable" | "coach_upstream";

export type CoachErrorBody = { error: CoachErrorCode; message: string };
