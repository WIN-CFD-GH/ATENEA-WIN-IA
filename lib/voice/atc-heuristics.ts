import { ATC_RUBRIC, type AtcCriterionId, type AtcCriterionScore } from "@/lib/domain/atc-rubric";
import type { AtcOutcome } from "@/lib/domain/atc-trainer";

import { normalize } from "./heuristics";
import type { VoiceTurn } from "./types";

/**
 * Heurística sobre intervenciones del asesor ATC:
 * - checklist en vivo durante la llamada;
 * - evaluación preliminar de respaldo si el evaluador IA / ElevenLabs no responde.
 */

const SIGNALS: Record<AtcCriterionId, readonly RegExp[]> = {
  greeting: [
    /\b(bienvenido|bienvenida|gracias por llamar|hola winner)\b/,
    /\bwin\b/,
    /\b(mi nombre es|te saluda|le saluda)\b/,
    /\b(con quien tengo el gusto|con quien tengo el agrado|cual es su nombre|cual es tu nombre)\b/,
  ],
  empathy: [
    /\b(comprendo|entiendo|lamento|disculpa|disculpe|con gusto|estoy aqui para ayudarte|para ayudarle)\b/,
    /\b(no te preocupes|no se preocupe|claro|por supuesto|gracias)\b/,
  ],
  professionalism: [
    /\b(perfecto|efectivamente|por supuesto|con mucho gusto|le confirmo|te confirmo)\b/,
    /\b(senor|senora|estimado|estimada)\b/,
  ],
  hold_times: [
    /\b(permiteme|permitame|brindame|brindeme|un momento|unos instantes|para revisar|para validar)\b/,
    /\b(gracias por (tu|su) espera|disculpa la demora|disculpe la demora)\b/,
  ],
  identification: [
    /\b(cuentame|cuenteme|en que te puedo ayudar|como te puedo ayudar|cual es tu consulta|inconveniente|detalle)\b/,
    /\b(servicio|recibo|plan|traslado|suspension|cambio|baja)\b/,
  ],
  validation: [
    /\b(por seguridad|validacion|titular|identidad)\b/,
    /\b(dni|documento de identidad|nombres? y apellidos?|direccion|correo|telefono)\b/,
    /\b(codigo de (6|seis) digitos|codigo de verificacion|codigo de seguridad|token)\b/,
  ],
  knowledge_speech: [
    /\b(plazo|horas|dias|48 horas|24 horas|15 dias|60 dias|s\/\s*1|nota de credito|fidelizaciones|osiptel)\b/,
    /\b(codigo de solicitud|codigo de atencion|numero de ticket|crm|sar)\b/,
  ],
  closing_survey: [
    /\b(fue clara|quedo clara|alguna duda sobre la informacion|te quedo claro)\b/,
    /\b(app mi win|mi portal|miportal\.win\.pe)\b/,
    /\b(encuesta|satisfaccion|califiques tu experiencia|gusto atenderte|excelente (dia|tarde|noche))\b/,
  ],
};

export type AtcCriterionDetection = { hits: number; total: number; quote?: string };
export type AtcDetectionMap = Record<AtcCriterionId, AtcCriterionDetection>;

export function detectAtcCriteria(advisorTexts: readonly string[]): AtcDetectionMap {
  const result = {} as AtcDetectionMap;
  for (const criterion of ATC_RUBRIC) {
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

const MISSED_TIP: Record<AtcCriterionId, string> = {
  greeting: "En lugar de iniciar sin protocolo, prueba «Bienvenido(a) a WIN, te saluda [Nombre y Apellido]. ¿Con quién tengo el gusto?».",
  empathy: "En lugar de ir directo al trámite, prueba «Comprendo tu malestar y estoy aquí para ayudarte a resolverlo».",
  professionalism: "En lugar de usar tecnicismos (ONT/CTO), prueba explicarlo con palabras simples y tono seguro.",
  hold_times: "En lugar de guardar silencio al buscar datos, prueba «Por favor, bríndame unos instantes para revisar tu cuenta» y agradece al retomar.",
  identification: "En lugar de asumir el motivo, prueba «Cuéntame con detalle, ¿en qué te puedo ayudar el día de hoy?».",
  validation: "En lugar de entregar datos sin validar, prueba «Por seguridad, confírmame tus nombres completos, DNI y dirección de instalación».",
  knowledge_speech: "En lugar de omitir plazos o código, prueba indicar el SLA exacto y «Tu código de solicitud es el CRM-XXXXX».",
  closing_survey: "En lugar de colgar con pregunta abierta, prueba «¿La información brindada fue clara? Te transfiero a una breve encuesta de satisfacción».",
};

const PARTIAL_TIP: Record<AtcCriterionId, string> = {
  greeting: "Buen saludo. Recuerda iniciar el saludo dentro de los primeros 4 s (sin importar su duración total), incluir marca WIN, nombre y apellido, preguntar el nombre del cliente y usarlo.",
  empathy: "Buena disposición. Refuerza frases de empatía sin inducir a reclamo o baja.",
  professionalism: "Buen tono. Evita muletillas y verifica no contradecirte.",
  hold_times: "Bien manejado. Comunica y justifica cada espera antes de validar, y agradece al retomar. Una espera necesaria y bien gestionada menor a 60 s es correcta.",
  identification: "Buen sondeo. Parafrasea cuando la consulta sea extensa para confirmar entendimiento.",
  validation: "Validación iniciada. Completa las preguntas obligatorias o el token de 6 dígitos según la gestión.",
  knowledge_speech: "Bien explicado. Confirma plazos/SLA exactos y entrega el código de solicitud CRM.",
  closing_survey: "Buen cierre. Verifica comprensión con pregunta cerrada, fomenta App Mi WIN y deriva a encuesta.",
};

export function heuristicAtcScores(turns: readonly VoiceTurn[]): AtcCriterionScore[] {
  const advisorTexts = turns.filter((turn) => turn.role === "advisor").map((turn) => turn.text);
  const detection = detectAtcCriteria(advisorTexts);

  return ATC_RUBRIC.map((criterion) => {
    const { hits, total, quote } = detection[criterion.id];
    let score = hits === 0 ? 30 : Math.round(50 + 35 * (hits / total));
    if (advisorTexts.length === 0) score = 0;
    return {
      criterionId: criterion.id,
      score: Math.max(0, Math.min(100, score)),
      evidence: quote ?? "Sin evidencia en la llamada.",
      suggestion: hits === 0 ? MISSED_TIP[criterion.id] : PARTIAL_TIP[criterion.id],
    };
  });
}

export function heuristicAtcOutcome(turns: readonly VoiceTurn[]): AtcOutcome {
  const advisorAll = normalize(turns.filter((t) => t.role === "advisor").map((t) => t.text).join(" "));
  if (/\b(encuesta|satisfaccion|califiques tu experiencia)\b/.test(advisorAll)) return "resolved";
  if (/\b(transferir|derivar|fidelizaciones|atencion tecnologica)\b/.test(advisorAll)) return "transferred";
  return "unresolved";
}
