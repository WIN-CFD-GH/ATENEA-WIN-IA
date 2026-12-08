import {
  ATC_HIGH_HOSTILITY_CARD,
  ATC_MISSING_CARDS,
  ATC_SITUATION_CARDS,
  ATC_STAGE_CARDS,
} from "./atc-playbook";
import {
  ATC_COACH_MISSING_STEPS,
  type AtcCoachCard,
  type AtcCoachMissingStep,
  type AtcCoachSignals,
  type AtcCoachStage,
} from "./atc-types";

export const ATC_SITUATION_MIN_CONFIDENCE = 0.55;
export const ATC_MISSING_MIN_PROBABILITY = 0.6;
export const ATC_HIGH_HOSTILITY_MIN = 2.5; // Nivel 4-5 (índices 0..4)

const MISSING_AT_STAGE: Record<AtcCoachMissingStep, readonly AtcCoachStage[]> = {
  greeting_missing: ["saludo", "sondeo_validacion"],
  empathy_missing: ["sondeo_validacion", "gestion_solucion"],
  validation_missing: ["sondeo_validacion", "gestion_solucion"],
  code_missing: ["gestion_solucion", "aseguramiento_cierre"],
  survey_missing: ["aseguramiento_cierre"],
};

export function missingAtcSteps(signals: AtcCoachSignals): AtcCoachMissingStep[] {
  return ATC_COACH_MISSING_STEPS.filter(
    (step) => signals.missingProbabilities[step] >= ATC_MISSING_MIN_PROBABILITY,
  );
}

export function selectAtcCards(signals: AtcCoachSignals): { primary: AtcCoachCard; secondary?: AtcCoachCard } {
  const ordered: AtcCoachCard[] = [];

  if (signals.hostility !== null && signals.hostility >= ATC_HIGH_HOSTILITY_MIN) {
    ordered.push(ATC_HIGH_HOSTILITY_CARD);
  }

  if (signals.situation !== "ninguna" && signals.situationConfidence >= ATC_SITUATION_MIN_CONFIDENCE) {
    ordered.push(ATC_SITUATION_CARDS[signals.situation]);
  }

  const stage = signals.stage;
  const missing = missingAtcSteps(signals)
    .filter((step) => stage === null || MISSING_AT_STAGE[step].includes(stage))
    .map((step) => ATC_MISSING_CARDS[step])
    .sort((a, b) => b.priority - a.priority);

  ordered.push(...missing);
  ordered.push(ATC_STAGE_CARDS[stage ?? "sondeo_validacion"]);

  const unique = ordered.filter((card, idx) => ordered.findIndex((other) => other.id === card.id) === idx);
  const [primary, secondary] = unique as [AtcCoachCard, ...AtcCoachCard[]];
  return secondary === undefined || secondary.kind === "stage" ? { primary } : { primary, secondary };
}
