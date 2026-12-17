import { EvaluatorError, evaluateTranscript, evaluatorConfigured } from "@/lib/evaluator/server";
import { EVALUATION_LIMITS, type EvaluationErrorBody, type EvaluationErrorCode } from "@/lib/evaluator/types";
import { checkRequest } from "@/lib/evaluator/validate";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Raw body cap: the transcript limit plus generous room for JSON structure. */
const MAX_BODY_CHARS = EVALUATION_LIMITS.maxChars * 2 + 20_000;

function errorResponse(status: number, error: EvaluationErrorCode, message: string): Response {
  return Response.json({ error, message } satisfies EvaluationErrorBody, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/evaluate `{ turns, context }` → `TranscriptEvaluation`.
 * The one evaluator behind real-call analysis and practice reports.
 * 400 invalid input · 503 evaluator not configured · 502 upstream failure.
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
  const check = checkRequest(body);
  if (!check.ok) return errorResponse(400, "invalid_request", check.message);

  if (!evaluatorConfigured()) {
    return errorResponse(503, "evaluator_unavailable", "El evaluador IA no está configurado en este entorno.");
  }

  try {
    const evaluation = await evaluateTranscript(check.request);
    return Response.json(evaluation, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof EvaluatorError && error.failure === "unavailable") {
      return errorResponse(503, "evaluator_unavailable", "El evaluador IA no está configurado en este entorno.");
    }
    const failure = error instanceof EvaluatorError ? error.failure : "unexpected";
    const status = error instanceof EvaluatorError ? error.status : undefined;
    // Status and failure kind only: never the key, the request or an upstream body.
    console.error(`[evaluate] evaluator failed: ${failure}${status === undefined ? "" : ` (${status})`}`);
    const message =
      status === 429
        ? "Límite de consumo o cuota de OpenAI alcanzado (HTTP 429). Verifica la facturación de OPENAI_API_KEY."
        : status === 401 || status === 403
          ? "La clave OPENAI_API_KEY no es válida o no tiene permisos."
          : failure === "timeout"
            ? "El evaluador IA tardó demasiado en responder."
            : "No se pudo obtener la evaluación del evaluador IA.";
    return errorResponse(status === 429 ? 429 : 502, "evaluator_upstream", message);
  }
}
