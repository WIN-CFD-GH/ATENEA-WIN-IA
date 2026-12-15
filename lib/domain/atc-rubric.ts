/**
 * Rúbrica de calidad ATC (Atención al Cliente WIN), derivada de
 * `conocimiento/atc/calidad/PAUTA_CALIDAD_ATC_V01.xlsx` para los criterios
 * observables en la llamada de voz (pesos normalizados al 100%).
 *
 * El registro/tipificación en CRM (fuera de la llamada) queda excluido de la
 * calificación de audio.
 */
export type AtcCriterionId =
  | "greeting"
  | "empathy"
  | "professionalism"
  | "hold_times"
  | "identification"
  | "validation"
  | "knowledge_speech"
  | "closing_survey";

export type AtcRubricCriterion = {
  id: AtcCriterionId;
  label: string;
  shortLabel: string;
  /** Peso en el total 0–100; la suma es 100. */
  weight: number;
  description: string;
  lookFor: readonly string[];
};

export const ATC_RUBRIC_NAME = "Pauta de Calidad ATC WIN · v1";

export const ATC_RUBRIC: readonly AtcRubricCriterion[] = [
  {
    id: "greeting",
    label: "Saludo, inicio < 4s y personalización",
    shortLabel: "Saludo",
    weight: 8,
    description:
      "Inicia el saludo dentro de los primeros 4 segundos desde que se establece la llamada (los 4 s aplican al inicio del saludo, no a su duración total), saluda cordialmente con el protocolo WIN, se presenta con nombre y apellido, pregunta el nombre del cliente y personaliza la llamada.",
    lookFor: [
      "Inicia el saludo antes de 4 s (sin penalizar si el saludo completo dura más)",
      "Saludo WIN + nombre y apellido propio",
      "Pregunta nombre del cliente y lo usa",
    ],
  },
  {
    id: "empathy",
    label: "Empatía y contención",
    shortLabel: "Empatía",
    weight: 18,
    description:
      "Permite que el cliente explique su necesidad, usa frases de amabilidad y disposición de ayuda, y contiene sin inducir a reclamo, baja ni ajuste.",
    lookFor: [
      "Escucha activa sin interrumpir",
      "Frases de empatía y disposición",
      "Contención sin inducir a baja o reclamo",
    ],
  },
  {
    id: "professionalism",
    label: "Profesionalismo, seguridad y lenguaje",
    shortLabel: "Lenguaje",
    weight: 12,
    description:
      "Mantiene tono cordial y actitud positiva, se expresa con seguridad sin contradicciones, evita tecnicismos (ONT, CTO, Patch Cord) y muletillas.",
    lookFor: [
      "Tono seguro y cordial",
      "Sin tecnicismos ni muletillas",
      "Sin contradicciones",
    ],
  },
  {
    id: "hold_times",
    label: "Tiempos de espera y fluidez",
    shortLabel: "Esperas",
    weight: 12,
    description:
      "Mantiene interacción fluida, evita esperas injustificadas o silencios sin aviso, comunica y justifica el motivo antes de poner en espera y agradece al retomar. Una espera necesaria y correctamente gestionada menor a 60 segundos NO se penaliza.",
    lookFor: [
      "Comunica y justifica antes de poner en espera",
      "Agradece la espera al retomar",
      "Diferencia espera necesaria de espera injustificada (no penaliza esperas < 60 s)",
    ],
  },
  {
    id: "identification",
    label: "Identificación del requerimiento",
    shortLabel: "Sondeo",
    weight: 10,
    description:
      "Realiza preguntas de sondeo precisas para comprender la consulta o problema y aplica parafraseo para confirmar entendimiento.",
    lookFor: [
      "Sondeo preciso del motivo",
      "Parafrasea consultas extensas",
      "Identifica consultas adicionales",
    ],
  },
  {
    id: "validation",
    label: "Validación de identidad y confidencialidad",
    shortLabel: "Validación",
    weight: 14,
    description:
      "Distingue titular vs. tercero, aplica las preguntas de seguridad o token de 6 dígitos cuando corresponde y no entrega datos confidenciales sin validar.",
    lookFor: [
      "Distingue titular vs. tercero",
      "Preguntas de validación o token 6 dígitos",
      "Resguarda confidencialidad",
    ],
  },
  {
    id: "knowledge_speech",
    label: "Conocimiento del servicio, flujos y speech normados",
    shortLabel: "Protocolo",
    weight: 16,
    description:
      "Brinda información exacta (plazos, SLA, costos, cobertura), aplica los speech normados vigentes y entrega el código de solicitud/CRM cuando corresponde.",
    lookFor: [
      "Plazos, SLA y tarifas correctas",
      "Speech normados según casuística",
      "Entrega código de solicitud / CRM",
    ],
  },
  {
    id: "closing_survey",
    label: "Aseguramiento, autogestión y derivación a encuesta",
    shortLabel: "Cierre y encuesta",
    weight: 10,
    description:
      "Verifica comprensión con pregunta cerrada, fomenta el uso de App Mi WIN / Mi Portal WIN cuando aplica, se despide agradeciendo y deriva a encuesta de satisfacción.",
    lookFor: [
      "Pregunta cerrada de comprensión",
      "Fomenta App Mi WIN / Mi Portal",
      "Despedida cordial y deriva a encuesta",
    ],
  },
];

export const ATC_RUBRIC_BY_ID: Record<AtcCriterionId, AtcRubricCriterion> = Object.fromEntries(
  ATC_RUBRIC.map((criterion) => [criterion.id, criterion]),
) as Record<AtcCriterionId, AtcRubricCriterion>;

export type AtcCriterionScore = {
  criterionId: AtcCriterionId;
  /** 0–100. */
  score: number;
  evidence: string;
  suggestion: string;
};

export type AtcScoreMap = Record<AtcCriterionId, number>;

export function toAtcScoreMap(scores: readonly AtcCriterionScore[]): AtcScoreMap {
  const map = Object.fromEntries(ATC_RUBRIC.map((criterion) => [criterion.id, 0])) as AtcScoreMap;
  for (const item of scores) map[item.criterionId] = item.score;
  return map;
}

export function atcWeightedScore(scores: AtcScoreMap | readonly AtcCriterionScore[]): number {
  const map = Array.isArray(scores) ? toAtcScoreMap(scores as readonly AtcCriterionScore[]) : (scores as AtcScoreMap);
  const total = ATC_RUBRIC.reduce((sum, criterion) => sum + map[criterion.id] * criterion.weight, 0);
  return Math.round(total / 100);
}
