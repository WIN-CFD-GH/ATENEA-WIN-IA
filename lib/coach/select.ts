import { INTEREST_CARDS, MISSING_STEP_CARDS, OBJECTION_CARDS, STAGE_CARDS } from "./playbook";
import { COACH_MISSING_STEPS, type CoachCard, type CoachMissingStep, type CoachSignals, type CoachStage } from "./types";

/**
 * Pure selection rules: typed classifier answers → one primary playbook card
 * and at most one secondary. No I/O, no randomness: the same signals always
 * give the same cards.
 *
 * Order: an active objection the classifier is confident about; else the
 * highest-priority card among interest cues and the rubric gaps that matter at
 * the current stage; else the stage card.
 */

/** An objection below this choice confidence is not acted on. */
export const OBJECTION_MIN_CONFIDENCE = 0.55;
/** A rubric step counts as missing at or above this probability. */
export const MISSING_MIN_PROBABILITY = 0.6;
/** Above this, the prospect is insisting on an objection already answered once. */
export const INSIST_MIN_PROBABILITY = 0.6;
/** Interest (0–3) at or above which the advisor should ask for the sale. */
export const HIGH_INTEREST_MIN = 2.3;
/** Interest (0–3) at or below which the advisor should reconnect with the need. */
export const LOW_INTEREST_MAX = 0.8;

/** Stages where each gap is worth flagging; a gap outside them would be premature or moot. */
export const MISSING_STEP_STAGES: Record<CoachMissingStep, readonly CoachStage[]> = {
  opening_missing: ["apertura", "descubrimiento"],
  discovery_missing: ["apertura", "descubrimiento", "oferta", "manejo_objeciones"],
  coverage_missing: ["oferta", "manejo_objeciones", "cierre"],
  benefit_missing: ["oferta", "manejo_objeciones"],
  close_missing: ["oferta", "manejo_objeciones", "cierre"],
};

export type CoachSelection = { primary: CoachCard; secondary?: CoachCard };

/** The steps the classifier considers still missing, in `COACH_MISSING_STEPS` order. */
export function missingSteps(signals: CoachSignals): CoachMissingStep[] {
  return COACH_MISSING_STEPS.filter((step) => signals.missingProbabilities[step] >= MISSING_MIN_PROBABILITY);
}

function objectionCard(signals: CoachSignals): CoachCard | undefined {
  if (signals.objection === "ninguna" || signals.objectionConfidence < OBJECTION_MIN_CONFIDENCE) return undefined;
  const cards = OBJECTION_CARDS[signals.objection];
  return signals.insistProbability >= INSIST_MIN_PROBABILITY ? cards.insist : cards.first;
}

function appliesAt(step: CoachMissingStep, stage: CoachStage | null): boolean {
  return stage === null || MISSING_STEP_STAGES[step].includes(stage);
}

/** Interest cues and stage-relevant gaps, highest priority first (ties keep declaration order). */
function rankedCandidates(signals: CoachSignals): CoachCard[] {
  const candidates: CoachCard[] = [];
  const { interest, stage } = signals;
  const missing = missingSteps(signals);
  if (interest !== null && interest >= HIGH_INTEREST_MIN && stage !== "apertura") candidates.push(INTEREST_CARDS.high);
  for (const step of missing) {
    // With the sale already being asked for, the generic trial-close gap adds nothing.
    if (step === "close_missing" && candidates.includes(INTEREST_CARDS.high)) continue;
    if (appliesAt(step, stage)) candidates.push(MISSING_STEP_CARDS[step]);
  }
  if (interest !== null && interest <= LOW_INTEREST_MAX && stage !== "apertura") candidates.push(INTEREST_CARDS.low);
  return candidates.sort((a, b) => b.priority - a.priority);
}

export function selectCards(signals: CoachSignals): CoachSelection {
  const ordered: CoachCard[] = [];
  const objection = objectionCard(signals);
  if (objection !== undefined) ordered.push(objection);
  ordered.push(...rankedCandidates(signals));
  ordered.push(STAGE_CARDS[signals.stage ?? "descubrimiento"]);

  const unique = ordered.filter((card, index) => ordered.findIndex((other) => other.id === card.id) === index);
  const [primary, secondary] = unique as [CoachCard, ...CoachCard[]];
  // A stage card is only useful as the main tip; as a secondary it repeats the obvious.
  return secondary === undefined || secondary.kind === "stage" ? { primary } : { primary, secondary };
}
