import { evaluateAtcTranscript } from "@/lib/evaluator/atc-server";
import { EvaluatorError, evaluatorConfigured } from "@/lib/evaluator/server";
import { EVALUATION_LIMITS, type EvaluationErrorBody, type EvaluationErrorCode, type EvaluatorTurn } from "@/lib/evaluator/types";
import { ATC_SCENARIO_BY_ID } from "@/lib/mock/atc-trainer";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BODY_CHARS = EVALUATION_LIMITS.maxChars * 2 + 20_000;

function errorResponse(status: number, error: EvaluationErrorCode, message: string): Response {
  return Response.json({ error, message } satisfies EvaluationErrorBody, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/evaluate/atc `{ turns, context: { scenarioId } }` → `AtcTranscriptEvaluation`.
 */
export async function POST(request: Request): Promise<Response> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_CHARS * 4) return errorResponse(400, "invalid_request", "La solicitud es demasiado grande.");

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return errorResponse(400, "invalid_request", "La solicitud es demasiado grande.");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return errorResponse(400, "invalid_request", "El cuerpo debe ser JSON válido.");
  }

  const record = typeof body === "object" && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  if (record === null || !Array.isArray(record.turns) || typeof record.context !== "object" || record.context === null) {
    return errorResponse(400, "invalid_request", "Se esperaba «turns» y «context.scenarioId».");
  }

  const scenarioId = (record.context as Record<string, unknown>).scenarioId;
  const scenario = typeof scenarioId === "string" && Object.hasOwn(ATC_SCENARIO_BY_ID, scenarioId)
    ? ATC_SCENARIO_BY_ID[scenarioId]
    : undefined;
  if (scenario === undefined) return errorResponse(400, "invalid_request", "Escenario ATC inválido.");

  const turns: EvaluatorTurn[] = [];
  for (const item of record.turns) {
    if (typeof item !== "object" || item === null) continue;
    const t = item as Record<string, unknown>;
    if ((t.role === "advisor" || t.role === "customer") && typeof t.text === "string" && t.text.trim() !== "") {
      turns.push({ role: t.role, text: t.text.trim().slice(0, EVALUATION_LIMITS.maxTurnChars) });
    }
  }
  if (turns.length === 0) return errorResponse(400, "invalid_request", "Se necesita al menos un turno con texto.");

  if (!evaluatorConfigured()) {
    return errorResponse(503, "evaluator_unavailable", "El evaluador IA no está configurado en este entorno.");
  }

  const rawGreetingStart = (record.context as Record<string, unknown>).greetingStartSec;
  const greetingStartSec =
    typeof rawGreetingStart === "number" && Number.isFinite(rawGreetingStart) && rawGreetingStart >= 0
      ? Number(rawGreetingStart.toFixed(1))
      : null;

  try {
    const evaluation = await evaluateAtcTranscript({
      turns,
      context: {
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        customerName: scenario.customerName,
        greetingStartSec,
      },
    });
    return Response.json(evaluation, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof EvaluatorError && error.failure === "unavailable") {
      return errorResponse(503, "evaluator_unavailable", "El evaluador IA no está configurado en este entorno.");
    }
    const failure = error instanceof EvaluatorError ? error.failure : "unexpected";
    const status = error instanceof EvaluatorError ? error.status : undefined;
    console.error(`[evaluate/atc] evaluator failed: ${failure}${status === undefined ? "" : ` (${status})`}`);
    const message =
      status === 429
        ? "Límite de consumo o cuota de OpenAI alcanzado (HTTP 429). Verifica la facturación de OPENAI_API_KEY."
        : status === 401 || status === 403
          ? "La clave OPENAI_API_KEY no es válida o no tiene permisos."
          : failure === "timeout"
            ? "El evaluador IA tardó demasiado en responder."
            : "No se pudo obtener la evaluación ATC.";
    return errorResponse(status === 429 ? 429 : 502, "evaluator_upstream", message);
  }
}
