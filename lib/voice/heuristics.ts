import { RUBRIC, type CriterionScore, type RubricCriterionId } from "@/lib/domain/rubric";
import type { PracticeOutcome } from "@/lib/domain/trainer";

import type { VoiceTurn } from "./types";

/**
 * Keyword heuristics over the advisor's utterances. Two uses:
 * - the live rubric checklist (Balto-style) that ticks criteria during the call;
 * - the "evaluación preliminar" fallback when the post-call analysis is not
 *   available. Deliberately simple and transparent: it never claims to be the
 *   evaluator.
 */

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

/** Each criterion's signals; a signal counts once per call. */
const SIGNALS: Record<RubricCriterionId, readonly RegExp[]> = {
  opening: [
    /\b(buen[oa]s?( (dias|tardes|noches))?|hola|alo)\b/,
    /\b(soy|le saluda|le habla|te habla|te saluda|mi nombre es|me llamo)\b/,
    /\bwin\b/,
    /\b(le llamo|la llamo|lo llamo|te llamo|le llamamos|por su consulta|por tu consulta|formulario|promocion)\b/,
  ],
  discovery: [
    /\b(cuanto (paga|pagas|le cobran|te cobran)|proveedor|operador|con que (empresa|compania)|que internet tiene)\b/,
    /\b(cuantas personas|cuantos (son|viven|se conectan)|quienes? (usan?|viven)|en casa)\b/,
    /\b(como (lo|la) usan?|para que (lo|la) usan?|que (es lo que )?(mas )?valora|que mejoraria|que le molesta|trabaja desde casa|teletrabajo|juegos?|streaming|clases)\b/,
  ],
  coverage: [
    /\b(direccion|cobertura|zona|calle|avenida|jiron|urbanizacion|referencia|distrito)\b/,
    /\b(fibra (optica|hasta)|ftth|fibra directa|hasta su casa|hasta tu casa)\b/,
  ],
  offer: [
    /\b(\d+ ?(megas|mbps|mb|gigas?)|plan)\b/,
    /(\b\d+ soles\b|s\/ ?\d+|\bprecio\b|\bpromocion\b|\bal mes\b)/,
    /\b(simetric\w*|sin costo|gratis|wifi ?6|mesh|win tv|ahorr\w*|beneficio\w*)/,
  ],
  objections: [
    /\b(entiendo|comprendo|tiene (todo el )?sentido|es normal|es valido|buena pregunta|es posible|le entiendo|te entiendo)\b/,
    /\b(que le paso|que te paso|que le pasaba|que te pasaba|le explico|te explico|justamente|por eso)\b/,
  ],
  closing: [
    /\b(agend\w*|reserv\w*|separ\w*|programamos|lo registro|le parece si|te parece si|procedemos|confirmamos)\b/,
    /\b(manana|hoy|sabado|domingo|lunes|martes|miercoles|jueves|viernes)\b/,
    /\b(whatsapp|le llamo|lo llamo|la llamo|te llamo|le escribo|te escribo|le envio)\b/,
  ],
  empathy: [
    /\b(claro|por supuesto|no se preocupe|no te preocupes|con gusto|gracias|tiene razon|tienes razon|perfecto)\b/,
    /\b(senor|senora|don|dona|joven)\b/,
  ],
};

export type CriterionDetection = { hits: number; total: number; quote?: string };

export type DetectionMap = Record<RubricCriterionId, CriterionDetection>;

export function detectCriteria(advisorTexts: readonly string[]): DetectionMap {
  const result = {} as DetectionMap;
  for (const criterion of RUBRIC) {
    const signals = SIGNALS[criterion.id];
    let hits = 0;
    let quote: string | undefined;
    for (const signal of signals) {
      const match = advisorTexts.find((text) => signal.test(normalize(text)));
      if (match === undefined) continue;
      hits += 1;
      quote ??= match;
    }
    result[criterion.id] = { hits, total: signals.length, quote };
  }
  return result;
}

const MISSED_TIP: Record<RubricCriterionId, string> = {
  opening: "En lugar de entrar directo a la oferta, prueba «Buenas tardes, le habla [nombre], de WIN Internet; le llamo por su consulta, ¿tiene dos minutos?».",
  discovery: "En lugar de presentar el plan de inmediato, prueba «¿Quiénes usan internet en casa y para qué? ¿Cuánto paga hoy?».",
  coverage: "En lugar de hablar de la instalación sin datos, prueba «¿Me confirma su dirección para validar la fibra hasta su hogar?».",
  offer: "En lugar de listar megas, prueba conectar el plan con lo que descubriste: «Con 600 Mbps su hija trabaja sin cortes y usted paga menos que hoy».",
  objections: "En lugar de responder con descuento, prueba «Entiendo, ¿qué le preocupa exactamente?» y luego responde con un dato concreto.",
  closing: "En lugar de dejar la iniciativa al cliente, prueba «¿Le parece si agendamos la instalación el sábado en la mañana?».",
  empathy: "En lugar de hablar más que el cliente, prueba parafrasear: «Entonces lo que más le importa es…».",
};

const PARTIAL_TIP: Record<RubricCriterionId, string> = {
  opening: "Buen inicio. Completa la apertura: nombre, empresa, confirmar con quién hablas y el motivo en los primeros 20 segundos.",
  discovery: "Vas bien. Suma una pregunta abierta más sobre el uso y el gasto actual antes de ofrecer.",
  coverage: "Bien. Valida la dirección completa y explica la fibra hasta el hogar sin tecnicismos.",
  offer: "Bien presentado. Traduce cada característica a un beneficio para esta familia y deja el precio claro.",
  objections: "Buen manejo. Antes de responder, pregunta para entender la objeción y responde con valor o prueba.",
  closing: "Buen avance. Cierra con fecha, hora y canal concretos.",
  empathy: "Buen tono. Mantén la escucha activa y deja que el cliente hable más que tú.",
};

/** Heuristic 0–100 per criterion: 30 when absent, 50–85 by signal coverage. */
export function heuristicScores(turns: readonly VoiceTurn[]): CriterionScore[] {
  const advisorTexts = turns.filter((turn) => turn.role === "advisor").map((turn) => turn.text);
  const detection = detectCriteria(advisorTexts);
  const advisorWords = advisorTexts.join(" ").split(/\s+/).filter(Boolean).length;
  const personaWords = turns
    .filter((turn) => turn.role === "persona")
    .map((turn) => turn.text)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const talkRatio = personaWords === 0 ? 1 : advisorWords / personaWords;

  return RUBRIC.map((criterion) => {
    const { hits, total, quote } = detection[criterion.id];
    let score = hits === 0 ? 30 : Math.round(50 + 35 * (hits / total));
    if (criterion.id === "empathy" && talkRatio > 2.5) score -= 10;
    if (advisorTexts.length === 0) score = 0;
    return {
      criterionId: criterion.id,
      score: Math.max(0, Math.min(100, score)),
      evidence: quote ?? "Sin evidencia en la llamada.",
      suggestion: hits === 0 ? MISSED_TIP[criterion.id] : PARTIAL_TIP[criterion.id],
    };
  });
}

/** Reads the prospect's last words: a yes, a concrete next step, or a no. */
export function heuristicOutcome(turns: readonly VoiceTurn[]): PracticeOutcome {
  const lastWords = normalize(
    turns
      .filter((turn) => turn.role === "persona")
      .slice(-2)
      .map((turn) => turn.text)
      .join(" "),
  );
  if (/\b(agendal\w*|me convenciste|me convencio|acepto|trato hecho|dale|hagamoslo|esta bien,? agend)/.test(lastWords)) {
    return "accepted";
  }
  if (/\b(manana|llameme|llamame|a las|lo voy a pensar|lo pienso|consult\w*|mandeme|mandame)\b/.test(lastWords)) {
    return "follow-up";
  }
  return "rejected";
}
