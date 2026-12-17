import type { AtcCriterionId } from "@/lib/domain/atc-rubric";

import type { CoachAiStatus, CoachContextSummary, CoachErrorBody, CoachMode, CoachSource, CoachTurn } from "./types";

/**
 * Contrato del Modo Coaching en vivo para Simulador ATC (llamada entrante).
 */

export const ATC_COACH_SITUATIONS = [
  "cliente_dificil",
  "queja_reclamo",
  "validacion_identidad",
  "tiempo_espera",
  "speech_normado",
  "autogestion_mi_win",
  "cierre_encuesta",
  "ninguna",
] as const;
export type AtcCoachSituation = (typeof ATC_COACH_SITUATIONS)[number];
export type ActiveAtcSituation = Exclude<AtcCoachSituation, "ninguna">;

export const ATC_COACH_SITUATION_LABELS: Record<AtcCoachSituation, string> = {
  cliente_dificil: "Cliente molesto / hostil",
  queja_reclamo: "Queja o Libro de Reclamaciones",
  validacion_identidad: "Validación de identidad / token",
  tiempo_espera: "Control de tiempo de espera",
  speech_normado: "Speech normado y código CRM",
  autogestion_mi_win: "Fomentar App Mi WIN / Portal",
  cierre_encuesta: "Aseguramiento y encuesta",
  ninguna: "Flujo normal",
};

export const ATC_COACH_STAGES = [
  "saludo",
  "sondeo_validacion",
  "gestion_solucion",
  "aseguramiento_cierre",
] as const;
export type AtcCoachStage = (typeof ATC_COACH_STAGES)[number];

export const ATC_COACH_STAGE_LABELS: Record<AtcCoachStage, string> = {
  saludo: "Saludo (< 4 s)",
  sondeo_validacion: "Sondeo y validación",
  gestion_solucion: "Gestión y speech",
  aseguramiento_cierre: "Cierre y encuesta",
};

export const ATC_COACH_MISSING_STEPS = [
  "greeting_missing",
  "empathy_missing",
  "validation_missing",
  "code_missing",
  "survey_missing",
] as const;
export type AtcCoachMissingStep = (typeof ATC_COACH_MISSING_STEPS)[number];

export const ATC_HOSTILITY_LABELS = [
  "Nivel 1 · Colaborativo",
  "Nivel 2 · Exigente",
  "Nivel 3 · Molesto",
  "Nivel 4 · Hostil",
  "Nivel 5 · Crítico",
] as const;

export type AtcCoachCardKind = "situation" | "stage" | "missing" | "hostility";

export type AtcCoachCard = {
  id: string;
  kind: AtcCoachCardKind;
  title: string;
  tip: string;
  suggestedLine: string;
  criterionId: AtcCriterionId;
  priority: number;
};

export type AtcCoachSignals = {
  situation: AtcCoachSituation;
  situationConfidence: number;
  stage: AtcCoachStage | null;
  stageConfidence: number;
  /** 0–4 (`ATC_HOSTILITY_LABELS` indices); `null` when refused. */
  hostility: number | null;
  missingProbabilities: Record<AtcCoachMissingStep, number>;
};

export type AtcCoachRequest = {
  scenarioId: string;
  turns: CoachTurn[];
  personaId?: string;
  academy?: string;
  mode?: CoachMode;
};

export type AtcCoachResponse = {
  primary: AtcCoachCard;
  secondary?: AtcCoachCard;
  signals: {
    situation: AtcCoachSituation;
    situationConfidence: number;
    stage: AtcCoachStage | null;
    hostility: number | null;
    missing: AtcCoachMissingStep[];
  };
  latencyMs: number;
  model: string;
  source?: CoachSource;
  aiStatus?: CoachAiStatus;
  aiNotice?: string;
  context?: CoachContextSummary;
};

export type { CoachErrorBody, CoachTurn };
