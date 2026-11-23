import type { LossReason, ObjectionKind } from "@/lib/domain/calls";

/**
 * Aggregates over the simulated month of analysed sales calls. The call list
 * shows a sample; these numbers stand for the whole month.
 */
export const ANALYZED_CALLS_MONTH = 1240;
export const INSIGHTS_PERIOD = "Últimos 30 días · 1,240 llamadas de venta analizadas (simuladas)";

export const LOSS_REASONS: readonly { reason: LossReason; count: number }[] = [
  { reason: "price", count: 302 },
  { reason: "think-about-it", count: 207 },
  { reason: "competitor-retention", count: 184 },
  { reason: "no-coverage", count: 121 },
  { reason: "not-decision-maker", count: 98 },
  { reason: "contract-lock", count: 87 },
  { reason: "bad-timing", count: 86 },
];

/** Share of calls where the objection appears, and conversion when it does. */
export const OBJECTIONS: readonly { kind: ObjectionKind; share: number; conversionWhenRaised: number }[] = [
  { kind: "price", share: 0.46, conversionWhenRaised: 0.09 },
  { kind: "think-about-it", share: 0.34, conversionWhenRaised: 0.06 },
  { kind: "competitor", share: 0.29, conversionWhenRaised: 0.11 },
  { kind: "installation", share: 0.18, conversionWhenRaised: 0.17 },
  { kind: "coverage", share: 0.14, conversionWhenRaised: 0.04 },
  { kind: "contract", share: 0.11, conversionWhenRaised: 0.08 },
];

/** Where in the call the customer is lost (share of lost calls). */
export const LOSS_MOMENTS: readonly { phase: string; window: string; share: number }[] = [
  { phase: "Apertura", window: "0:00–0:30", share: 0.12 },
  { phase: "Descubrimiento", window: "0:30–1:30", share: 0.08 },
  { phase: "Precio presentado", window: "1:30–2:30", share: 0.37 },
  { phase: "Manejo de objeciones", window: "2:30–4:00", share: 0.26 },
  { phase: "Cierre", window: "4:00+", share: 0.17 },
];

/** Top quartile of advisors by valuable sales vs the rest (simulated). */
export const TOP_PERFORMER_PATTERNS: readonly {
  metric: string;
  top: number;
  rest: number;
  format: "ratio" | "number" | "percent" | "seconds";
  insight: string;
}[] = [
  { metric: "Ratio habla / escucha", top: 0.88, rest: 1.41, format: "ratio", insight: "Los mejores escuchan más de lo que hablan." },
  { metric: "Preguntas de descubrimiento por llamada", top: 6.2, rest: 2.9, format: "number", insight: "Preguntan el doble antes de ofrecer un plan." },
  { metric: "Objeciones respondidas con pregunta primero", top: 0.64, rest: 0.21, format: "percent", insight: "Indagan la objeción antes de responder." },
  { metric: "Descuento ofrecido ante objeción de precio", top: 0.18, rest: 0.57, format: "percent", insight: "Responden con valor, no con descuento." },
  { metric: "Llamadas con siguiente paso concreto", top: 0.92, rest: 0.48, format: "percent", insight: "Nunca cuelgan sin fecha y canal." },
  { metric: "Duración media de la llamada", top: 280, rest: 130, format: "seconds", insight: "Invierten el tiempo en descubrir, no en el guion." },
];

/** Inconcert typification vs AI typification (simulated, same month). */
export const TYPIFICATION_AGREEMENT = {
  overall: 0.61,
  byCode: [
    { code: "Venta", agreement: 0.98, aiBreakdown: [] as { label: string; share: number }[] },
    {
      code: "Volver a llamar",
      agreement: 0.41,
      aiBreakdown: [
        { label: "Lo va a pensar", share: 0.31 },
        { label: "Precio alto", share: 0.27 },
        { label: "No es quien decide", share: 0.24 },
        { label: "Momento inoportuno", share: 0.18 },
      ],
    },
    {
      code: "No interesado",
      agreement: 0.36,
      aiBreakdown: [
        { label: "Precio alto", share: 0.44 },
        { label: "Tiene otro operador", share: 0.31 },
        { label: "Sin interés real", share: 0.25 },
      ],
    },
    { code: "Tiene otro operador", agreement: 0.79, aiBreakdown: [{ label: "Penalidad de permanencia", share: 0.42 }] },
    { code: "Sin cobertura", agreement: 0.94, aiBreakdown: [] },
  ],
};
