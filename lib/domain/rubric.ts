/**
 * The commercial rubric — defined ONCE and used by both the analysis of real
 * sales calls and the evaluation of practice sessions. "Same yardstick" is the
 * project's differentiator: a practice score and a real-call score are directly
 * comparable because they come from the same criteria, weights and evaluator.
 */
export type RubricCriterionId =
  | "opening"
  | "discovery"
  | "coverage"
  | "offer"
  | "objections"
  | "closing"
  | "empathy";

export type RubricCriterion = {
  id: RubricCriterionId;
  label: string;
  shortLabel: string;
  /** Weight in the 0–100 total; all weights add up to 100. */
  weight: number;
  description: string;
  /** What the evaluator looks for in the transcript. */
  lookFor: readonly string[];
};

export const RUBRIC_NAME = "Rúbrica comercial WIN (simulada) · v1";

export const RUBRIC: readonly RubricCriterion[] = [
  {
    id: "opening",
    label: "Apertura y presentación",
    shortLabel: "Apertura",
    weight: 10,
    description: "Saluda, se identifica, confirma con quién habla y el motivo del contacto.",
    lookFor: ["Nombre y empresa", "Confirma interlocutor", "Motivo claro en los primeros 20 s"],
  },
  {
    id: "discovery",
    label: "Descubrimiento de necesidades",
    shortLabel: "Descubrimiento",
    weight: 20,
    description: "Pregunta por uso, personas en casa, dispositivos, proveedor actual y dolor principal.",
    lookFor: ["Preguntas abiertas", "Proveedor actual y gasto", "Uso: teletrabajo, juegos, streaming"],
  },
  {
    id: "coverage",
    label: "Validación de cobertura y tecnología",
    shortLabel: "Cobertura",
    weight: 10,
    description: "Valida dirección, cobertura FTTH y explica la tecnología sin tecnicismos.",
    lookFor: ["Dirección completa", "Confirma FTTH", "Explica fibra hasta el hogar"],
  },
  {
    id: "offer",
    label: "Presentación de la oferta orientada a beneficio",
    shortLabel: "Oferta",
    weight: 15,
    description: "Recomienda un plan según lo descubierto y lo traduce a beneficios concretos.",
    lookFor: ["Plan acorde al uso", "Beneficio > característica", "Precio claro y promoción vigente"],
  },
  {
    id: "objections",
    label: "Manejo de objeciones",
    shortLabel: "Objeciones",
    weight: 20,
    description: "Reconoce la objeción, pregunta para entenderla y responde con valor, no solo con descuento.",
    lookFor: ["Reconoce y valida", "Pregunta antes de responder", "Respuesta con valor o prueba"],
  },
  {
    id: "closing",
    label: "Cierre y siguiente paso",
    shortLabel: "Cierre",
    weight: 15,
    description: "Pide la venta o acuerda un siguiente paso concreto con fecha y canal.",
    lookFor: ["Pide la venta", "Agenda instalación", "Si no cierra: fecha y canal de recontacto"],
  },
  {
    id: "empathy",
    label: "Tono y empatía",
    shortLabel: "Tono",
    weight: 10,
    description: "Escucha activa, ritmo adecuado, no interrumpe, adapta el lenguaje al cliente.",
    lookFor: ["Escucha más de lo que habla", "No interrumpe", "Parafrasea al cliente"],
  },
];

export const RUBRIC_BY_ID: Record<RubricCriterionId, RubricCriterion> = Object.fromEntries(
  RUBRIC.map((criterion) => [criterion.id, criterion]),
) as Record<RubricCriterionId, RubricCriterion>;

/** One criterion as the evaluator scored it, with the quote that justifies it. */
export type CriterionScore = {
  criterionId: RubricCriterionId;
  /** 0–100. */
  score: number;
  /** A verbatim quote from the transcript. */
  evidence: string;
  /** Concrete coaching: "en lugar de X, prueba Y". */
  suggestion: string;
};

export type ScoreMap = Record<RubricCriterionId, number>;

export function toScoreMap(scores: readonly CriterionScore[]): ScoreMap {
  const map = Object.fromEntries(RUBRIC.map((criterion) => [criterion.id, 0])) as ScoreMap;
  for (const item of scores) map[item.criterionId] = item.score;
  return map;
}

/** The weighted 0–100 total, the one number both pillars report. */
export function weightedScore(scores: ScoreMap | readonly CriterionScore[]): number {
  const map = Array.isArray(scores) ? toScoreMap(scores as readonly CriterionScore[]) : (scores as ScoreMap);
  const total = RUBRIC.reduce((sum, criterion) => sum + map[criterion.id] * criterion.weight, 0);
  return Math.round(total / 100);
}

export type ScoreBand = "Destacado" | "Competente" | "En desarrollo" | "Crítico";

export function scoreBand(score: number): ScoreBand {
  if (score >= 80) return "Destacado";
  if (score >= 65) return "Competente";
  if (score >= 50) return "En desarrollo";
  return "Crítico";
}

/** The criterion with the lowest score: what to train next. */
export function weakestCriterion(map: ScoreMap): RubricCriterionId {
  return RUBRIC.reduce((worst, criterion) => (map[criterion.id] < map[worst.id] ? criterion : worst), RUBRIC[0]!).id;
}

export function strongestCriterion(map: ScoreMap): RubricCriterionId {
  return RUBRIC.reduce((best, criterion) => (map[criterion.id] > map[best.id] ? criterion : best), RUBRIC[0]!).id;
}
