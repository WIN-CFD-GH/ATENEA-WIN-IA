import { LOSS_REASON_LABELS, OBJECTION_LABELS, type SalesCall } from "./calls";
import { RUBRIC, toScoreMap, type RubricCriterionId } from "./rubric";
import type { Difficulty, Persona } from "./trainer";

/**
 * "Generar escenario desde llamada perdida" (simulated). Turns a lost real call
 * into a practice persona: what the customer objected becomes the hidden
 * objections, the loss reason becomes the archetype, the call's weakest rubric
 * criteria become what the persona trains. Deterministic: same call, same draft.
 */
export function draftPersonaFromCall(call: SalesCall): Persona {
  const { analysis } = call;
  const scores = toScoreMap(analysis.rubric);
  const focus = [...RUBRIC]
    .sort((a, b) => scores[a.id] - scores[b.id])
    .slice(0, 2)
    .map((criterion) => criterion.id as RubricCriterionId);

  const customerTurns = call.turns.filter((turn) => turn.speaker === "customer");
  const objectionQuotes = customerTurns
    .filter((turn) => (turn.tags ?? []).some((tag) => tag === "price-objection" || tag === "competitor" || tag === "think-about-it" || tag === "coverage"))
    .map((turn) => turn.text);
  const objections = objectionQuotes.length > 0 ? objectionQuotes : analysis.objections.map((kind) => OBJECTION_LABELS[kind]);

  const paid = customerTurns.map((turn) => /pago (?:como )?(\d+)/i.exec(turn.text)?.[1]).find((value) => value !== undefined);
  const budget = paid === undefined ? 90 : Number(paid);

  const objectionCount = analysis.objections.length;
  const difficulty: Difficulty = objectionCount >= 3 ? "Avanzada" : objectionCount === 2 ? "Intermedia" : "Básica";
  const firstName = call.customerName.split(" ")[0] ?? call.customerName;
  const reason = analysis.lossReason === undefined ? "No venta" : LOSS_REASON_LABELS[analysis.lossReason.value];

  return {
    id: `draft-${call.id}`,
    name: `${firstName} (escenario)`,
    archetype: `${reason} · generado desde ${call.id}`,
    age: 40,
    district: call.district,
    difficulty,
    attitude: analysis.summary,
    publicContext: `Lead de ${call.district}. Interés ${analysis.interest.value === "high" ? "alto" : analysis.interest.value === "medium" ? "medio" : "bajo"} en ${analysis.planOffered.value}.`,
    openingLine: customerTurns[0]?.text ?? "Aló, ¿quién habla?",
    hidden: {
      budget,
      currentProvider: analysis.competitor?.value ?? "Ninguno",
      currentPlan: analysis.competitor === undefined ? "No mencionado en la llamada" : `Servicio actual con ${analysis.competitor.value}`,
      objections: objections.slice(0, 3),
      acceptanceCondition: analysis.nextBestAction,
    },
    focusCriteria: focus,
    sourceCallId: call.id,
  };
}
