import { atcScenarioContext, getAtcCoachSignals } from "@/lib/coach/atc-server";
import { missingAtcSteps, selectAtcCards } from "@/lib/coach/atc-select";
import type { AtcCoachResponse } from "@/lib/coach/atc-types";
import { CoachError, coachConfigured } from "@/lib/coach/server";
import { COACH_LIMITS, type CoachErrorBody, type CoachErrorCode } from "@/lib/coach/types";
import { checkCoachRequest } from "@/lib/coach/validate";
import { ATC_SCENARIO_BY_ID } from "@/lib/mock/atc-trainer";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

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
 * POST /api/coach/atc `{ scenarioId, turns }` → `AtcCoachResponse`.
 * Coaching en vivo para Simulador ATC basado en la Pauta de Calidad ATC.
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

  const rawRecord = typeof body === "object" && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  const check = checkCoachRequest(rawRecord === null ? body : { personaId: rawRecord.scenarioId, turns: rawRecord.turns });
  if (!check.ok) return errorResponse(400, "invalid_request", check.message.replace("personaId", "scenarioId"));

  const scenario = Object.hasOwn(ATC_SCENARIO_BY_ID, check.request.personaId)
    ? ATC_SCENARIO_BY_ID[check.request.personaId]
    : undefined;
  if (scenario === undefined) return errorResponse(400, "invalid_request", "El escenario ATC indicado no existe.");

  if (!coachConfigured()) return unconfiguredResponse();

  try {
    const result = await getAtcCoachSignals({ turns: check.request.turns, scenario: atcScenarioContext(scenario) }, request.signal);
    const { primary, secondary } = selectAtcCards(result.signals);
    const { signals } = result;
    const payload: AtcCoachResponse = {
      primary,
      ...(secondary === undefined ? {} : { secondary }),
      signals: {
        situation: signals.situation,
        situationConfidence: signals.situationConfidence,
        stage: signals.stage,
        hostility: signals.hostility,
        missing: missingAtcSteps(signals),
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
    console.error(`[coach/atc] decisions failed: ${failure}${status === undefined ? "" : ` (${status})`}`);
    const message = failure === "timeout" ? "El coaching tardó demasiado en responder." : "No se pudo obtener el coaching.";
    return errorResponse(502, "coach_upstream", message);
  }
}
