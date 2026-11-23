import type { Competitor } from "./catalog";
import type { CriterionScore, RubricCriterionId } from "./rubric";

/**
 * The roleplay trainer's model. A persona is a simulated customer with a public
 * face (what the advisor sees before practising) and hidden information (what
 * the simulated customer knows and only reveals in the report). A practice
 * session is scored with the SAME rubric as real calls (`./rubric`).
 *
 * The live voice session (T6) plugs in here: it consumes a `Persona` and must
 * produce a `PracticeSession`.
 */
export type Difficulty = "Básica" | "Intermedia" | "Avanzada";

export type HiddenInfo = {
  /** Monthly budget the customer will not exceed (S/). */
  budget: number;
  currentProvider: Competitor | "Ninguno";
  currentPlan: string;
  /** Objections the persona will raise, in order. */
  objections: readonly string[];
  /** What the advisor must do or offer for the persona to accept. */
  acceptanceCondition: string;
};

export type Persona = {
  id: string;
  name: string;
  archetype: string;
  age: number;
  district: string;
  difficulty: Difficulty;
  attitude: string;
  /** What the advisor can see before the session. */
  publicContext: string;
  /** The first line the simulated customer says. */
  openingLine: string;
  hidden: HiddenInfo;
  /** The rubric criteria this persona is designed to train. */
  focusCriteria: readonly RubricCriterionId[];
  /** Set when the persona was generated from a lost real call. */
  sourceCallId?: string;
};

export type PracticeSpeaker = "advisor" | "persona";

export type PracticeTurn = { at: number; speaker: PracticeSpeaker; text: string };

export type PracticeOutcome = "accepted" | "rejected" | "follow-up";

export const PRACTICE_OUTCOME_LABELS: Record<PracticeOutcome, string> = {
  accepted: "Cliente aceptó",
  rejected: "Cliente rechazó",
  "follow-up": "Quedó en recontacto",
};

export type Improvement = { instead: string; tryThis: string };

export type PracticeSession = {
  id: string;
  personaId: string;
  advisorId: string;
  dateLabel: string;
  durationSec: number;
  outcome: PracticeOutcome;
  /** Same shape as a real call's rubric: criterion, score, quote, suggestion. */
  evaluation: readonly CriterionScore[];
  improvements: readonly Improvement[];
  transcript: readonly PracticeTurn[];
};
