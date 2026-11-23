import type { Turn } from "@/lib/domain/calls";
import { RUBRIC, type CriterionScore, type RubricCriterionId } from "@/lib/domain/rubric";

/**
 * Coaching lines per criterion and band, used to complete the rubric of calls
 * that only have an excerpt transcript. Evidence is always a real quote from the
 * call's own turns.
 */
const SUGGESTIONS: Record<RubricCriterionId, { high: string; mid: string; low: string }> = {
  opening: {
    high: "Mantén la apertura: nombre, empresa y motivo en menos de 15 segundos.",
    mid: "En lugar de “le llamo por el formulario”, prueba “le llamo porque consultó por fibra en su zona hace un momento”.",
    low: "Preséntate con nombre y empresa y confirma con quién hablas antes de ofrecer nada.",
  },
  discovery: {
    high: "Sigue preguntando por uso y proveedor actual antes de recomendar el plan.",
    mid: "Agrega una pregunta sobre cuántas personas se conectan a la vez y en qué horario.",
    low: "En lugar de ofrecer el plan de inmediato, prueba “¿cómo usan internet en casa y qué es lo que más le molesta hoy?”.",
  },
  coverage: {
    high: "Buena validación: confirma dirección y explica FTTH en una frase.",
    mid: "Confirma la dirección completa antes de hablar de fechas de instalación.",
    low: "Valida la cobertura FTTH al inicio; evita prometer instalación sin confirmar la dirección.",
  },
  offer: {
    high: "Sigue traduciendo velocidad a beneficios concretos del cliente.",
    mid: "En lugar de “son 600 megas”, prueba “sus dos videollamadas y el juego de su hijo a la vez sin cortes”.",
    low: "Recomienda un solo plan según lo que descubriste y explica por qué le conviene.",
  },
  objections: {
    high: "Buen manejo: reconoces, preguntas y respondes con valor.",
    mid: "Antes de responder la objeción, pregunta “¿comparado con qué le parece caro?”.",
    low: "En lugar de ofrecer descuento de inmediato, prueba reconocer la objeción y comparar costo por mega con lo que paga hoy.",
  },
  closing: {
    high: "Buen cierre: pides la venta y confirmas fecha de instalación.",
    mid: "Propón dos fechas concretas de instalación en lugar de preguntar “¿qué le parece?”.",
    low: "Si no cierra, acuerda fecha, hora y canal de recontacto antes de colgar.",
  },
  empathy: {
    high: "Buen ritmo y escucha; sigue parafraseando lo que dice el cliente.",
    mid: "Deja terminar al cliente antes de responder; parafrasea su problema en una frase.",
    low: "Habla menos y escucha más: tu ratio de habla supera 1.5 veces al cliente.",
  },
};

function band(score: number): "high" | "mid" | "low" {
  if (score >= 78) return "high";
  if (score >= 60) return "mid";
  return "low";
}

/** [opening, discovery, coverage, offer, objections, closing, empathy] */
export type Scores7 = readonly [number, number, number, number, number, number, number];

/**
 * A rubric for an excerpt call: each criterion takes its score from `scores`
 * and its evidence from the turn at `evidenceTurn[i]`.
 */
export function excerptRubric(turns: readonly Turn[], scores: Scores7, evidenceTurn: Scores7): CriterionScore[] {
  return RUBRIC.map((criterion, index) => {
    const score = scores[index] ?? 0;
    const turn = turns[evidenceTurn[index] ?? 0] ?? turns[0]!;
    return {
      criterionId: criterion.id,
      score,
      evidence: turn.text,
      suggestion: SUGGESTIONS[criterion.id][band(score)],
    };
  });
}
