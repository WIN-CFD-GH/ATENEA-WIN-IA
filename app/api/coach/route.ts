import { resolveComercialCoachContext } from "@/lib/coach/context-resolver";
import { classifyComercialByRules, isOpenAiRateLimited, recordOpenAiRateLimit } from "@/lib/coach/rules-engine";
import { CoachError, coachConfigured, getCoachSignals } from "@/lib/coach/server";
import { missingSteps, selectCards } from "@/lib/coach/select";
import {
  COACH_LIMITS,
  type CoachAiStatus,
  type CoachErrorBody,
  type CoachErrorCode,
  type CoachResponse,
  type CoachSignals,
} from "@/lib/coach/types";
import { checkCoachRequest } from "@/lib/coach/validate";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

/** Raw body cap: the transcript limit plus room for JSON structure and escapes. */
const MAX_BODY_CHARS = COACH_LIMITS.maxChars * 2 + 8_000;

function errorResponse(status: number, error: CoachErrorCode | "exam_mode_restricted", message: string): Response {
  return Response.json({ error: error as CoachErrorCode, message } satisfies CoachErrorBody, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function academyInPreparationResponse(message: string): Response {
  return Response.json(
    { configured: false, reason: "academy_in_preparation", message },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * POST /api/coach `{ personaId, turns, scenarioId?, academy?, mode? }` → `CoachResponse`.
 * Coaching contextual en vivo para Comercial:
 * - Bloquea Modo Examen (`mode === "exam"`).
 * - Consulta `public.personas` y `public.scenarios` en Supabase.
 * - Si OpenAI no está configurado o devuelve HTTP 429, usa el motor determinista de reglas oficiales.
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

  if (check.request.mode === "exam") {
    return errorResponse(403, "exam_mode_restricted", "El coaching está deshabilitado durante el Modo Examen.");
  }

  const resolved = await resolveComercialCoachContext({
    personaId: check.request.personaId,
    scenarioId: check.request.scenarioId,
    academy: check.request.academy,
  });

  if (!resolved.ok) {
    if (resolved.reason === "academy_in_preparation") {
      return academyInPreparationResponse(resolved.message);
    }
    return errorResponse(400, "invalid_request", resolved.message);
  }

  let signals: CoachSignals;
  let latencyMs = 0;
  let model = "rules-engine-v1";
  let source: "ai" | "rules" = "rules";
  let aiStatus: CoachAiStatus = "unconfigured";
  let aiNotice: string | undefined;

  if (!coachConfigured()) {
    const started = Date.now();
    signals = classifyComercialByRules(check.request.turns, resolved.persona, resolved.scenario);
    latencyMs = Math.max(1, Date.now() - started);
    aiStatus = "unconfigured";
    aiNotice = "Coaching IA aún no configurado. Operando con motor de reglas oficiales.";
  } else if (isOpenAiRateLimited()) {
    const started = Date.now();
    signals = classifyComercialByRules(check.request.turns, resolved.persona, resolved.scenario);
    latencyMs = Math.max(1, Date.now() - started);
    aiStatus = "rate_limited";
    aiNotice = "Coaching IA en espera por límite de cuota (HTTP 429). Operando con reglas oficiales.";
  } else {
    try {
      const result = await getCoachSignals({ turns: check.request.turns, persona: resolved.persona }, request.signal);
      signals = result.signals;
      latencyMs = result.latencyMs;
      model = result.model;
      source = "ai";
      aiStatus = "available";
    } catch (error) {
      const failure = error instanceof CoachError ? error.failure : "unexpected";
      const status = error instanceof CoachError ? error.status : undefined;
      if (status === 429) {
        recordOpenAiRateLimit();
        aiStatus = "rate_limited";
        aiNotice = "Coaching IA en espera por límite de cuota (HTTP 429). Operando con reglas oficiales.";
      } else if (failure === "unavailable") {
        aiStatus = "unconfigured";
        aiNotice = "Coaching IA aún no configurado. Operando con motor de reglas oficiales.";
      } else {
        aiStatus = "unavailable";
        aiNotice = "Coaching IA temporalmente no disponible. Operando con reglas oficiales.";
      }
      console.error(`[coach] decisions fallback to rules: ${failure}${status === undefined ? "" : ` (${status})`}`);
      const started = Date.now();
      signals = classifyComercialByRules(check.request.turns, resolved.persona, resolved.scenario);
      latencyMs = Math.max(1, Date.now() - started);
      model = "rules-engine-v1";
      source = "rules";
    }
  }

  const { primary, secondary } = selectCards(signals);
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
    latencyMs,
    model,
    source,
    aiStatus,
    ...(aiNotice ? { aiNotice } : {}),
    context: resolved.summary,
  };
  return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
}
