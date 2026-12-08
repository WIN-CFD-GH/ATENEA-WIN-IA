import { CoachError, coachConfigured, getCoachSignals, personaContext } from "@/lib/coach/server";
import { missingSteps, selectCards } from "@/lib/coach/select";
import { COACH_LIMITS, type CoachErrorBody, type CoachErrorCode, type CoachResponse } from "@/lib/coach/types";
import { checkCoachRequest } from "@/lib/coach/validate";
import { PERSONA_BY_ID } from "@/lib/mock/trainer";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

/** Raw body cap: the transcript limit plus room for JSON structure and escapes. */
const MAX_BODY_CHARS = COACH_LIMITS.maxChars * 2 + 8_000;

function errorResponse(status: number, error: CoachErrorCode, message: string): Response {
  return Response.json({ error, message } satisfies CoachErrorBody, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function unconfiguredResponse(): Response {
  return Response.json(
    { configured: false, reason: "coach_unavailable", message: "Coaching IA aún no configurado" },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * POST /api/coach `{ personaId, turns }` → `CoachResponse`.
 * Live coaching during a voice practice: classify the situation with OpenAI
 * Decisions, then pick an approved playbook card. The persona is looked up
 * here by id (public fields only); persona text is never taken from the client.
 * 400 invalid input or unknown persona · 200 configured=false when unconfigured · 502 upstream failure or timeout.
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
  const check = checkCoachRequest(body);
  if (!check.ok) return errorResponse(400, "invalid_request", check.message);

  const persona = Object.hasOwn(PERSONA_BY_ID, check.request.personaId) ? PERSONA_BY_ID[check.request.personaId] : undefined;
  if (persona === undefined) return errorResponse(400, "invalid_request", "La persona indicada no existe.");

  if (!coachConfigured()) return unconfiguredResponse();

  try {
    const result = await getCoachSignals({ turns: check.request.turns, persona: personaContext(persona) }, request.signal);
    const { primary, secondary } = selectCards(result.signals);
    const { signals } = result;
    const payload: CoachResponse = {
      primary,
      ...(secondary === undefined ? {} : { secondary }),
      signals: {
        objection: signals.objection,
        objectionConfidence: signals.objectionConfidence,
        stage: signals.stage,
        interest: signals.interest,
        missing: missingSteps(signals),
      },
      latencyMs: result.latencyMs,
      model: result.model,
    };
    return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof CoachError && error.failure === "unavailable") {
      return unconfiguredResponse();
    }
    const failure = error instanceof CoachError ? error.failure : "unexpected";
    const status = error instanceof CoachError ? error.status : undefined;
    // Status and failure kind only: never the key, the transcript or an upstream body.
    console.error(`[coach] decisions failed: ${failure}${status === undefined ? "" : ` (${status})`}`);
    const message = failure === "timeout" ? "El coaching tardó demasiado en responder." : "No se pudo obtener el coaching.";
    return errorResponse(502, "coach_upstream", message);
  }
}
