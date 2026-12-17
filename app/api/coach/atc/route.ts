import { getAtcCoachSignals } from "@/lib/coach/atc-server";
import { missingAtcSteps, selectAtcCards } from "@/lib/coach/atc-select";
import type { AtcCoachResponse, AtcCoachSignals } from "@/lib/coach/atc-types";
import { resolveAtcCoachContext } from "@/lib/coach/context-resolver";
import { classifyAtcByRules, isOpenAiRateLimited, recordOpenAiRateLimit } from "@/lib/coach/rules-engine";
import { CoachError, coachConfigured } from "@/lib/coach/server";
import { COACH_LIMITS, type CoachAiStatus, type CoachErrorBody, type CoachErrorCode } from "@/lib/coach/types";
import { checkCoachRequest } from "@/lib/coach/validate";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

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
 * POST /api/coach/atc `{ scenarioId, turns, personaId?, academy?, mode? }` → `AtcCoachResponse`.
 * Coaching en vivo para Simulador ATC basado en la Pauta de Calidad ATC y contexto Supabase.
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
  const check = checkCoachRequest(
    rawRecord === null
      ? body
      : {
          personaId: rawRecord.scenarioId,
          turns: rawRecord.turns,
          scenarioId: rawRecord.personaId,
          academy: rawRecord.academy,
          mode: rawRecord.mode,
        },
  );
  if (!check.ok) return errorResponse(400, "invalid_request", check.message.replace("personaId", "scenarioId"));

  if (check.request.mode === "exam") {
    return errorResponse(403, "exam_mode_restricted", "El coaching está deshabilitado durante el Modo Examen.");
  }

  const resolved = await resolveAtcCoachContext({
    scenarioId: check.request.personaId,
    personaId: check.request.scenarioId,
    academy: check.request.academy,
  });

  if (!resolved.ok) {
    if (resolved.reason === "academy_in_preparation") {
      return academyInPreparationResponse(resolved.message);
    }
    return errorResponse(400, "invalid_request", resolved.message);
  }

  let signals: AtcCoachSignals;
  let latencyMs = 0;
  let model = "rules-engine-atc-v1";
  let source: "ai" | "rules" = "rules";
  let aiStatus: CoachAiStatus = "unconfigured";
  let aiNotice: string | undefined;

  if (!coachConfigured()) {
    const started = Date.now();
    signals = classifyAtcByRules(check.request.turns, resolved.scenario, {
      dbScenario: resolved.dbScenario,
      dbPersona: resolved.dbPersona,
    });
    latencyMs = Math.max(1, Date.now() - started);
    aiStatus = "unconfigured";
    aiNotice = "Coaching IA aún no configurado. Operando con reglas de Pauta ATC.";
  } else if (isOpenAiRateLimited()) {
    const started = Date.now();
    signals = classifyAtcByRules(check.request.turns, resolved.scenario, {
      dbScenario: resolved.dbScenario,
      dbPersona: resolved.dbPersona,
    });
    latencyMs = Math.max(1, Date.now() - started);
    aiStatus = "rate_limited";
    aiNotice = "Coaching IA en espera por límite de cuota (HTTP 429). Operando con Pauta ATC.";
  } else {
    try {
      const result = await getAtcCoachSignals({ turns: check.request.turns, scenario: resolved.scenario }, request.signal);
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
        aiNotice = "Coaching IA en espera por límite de cuota (HTTP 429). Operando con Pauta ATC.";
      } else if (failure === "unavailable") {
        aiStatus = "unconfigured";
        aiNotice = "Coaching IA aún no configurado. Operando con reglas de Pauta ATC.";
      } else {
        aiStatus = "unavailable";
        aiNotice = "Coaching IA temporalmente no disponible. Operando con Pauta ATC.";
      }
      console.error(`[coach/atc] decisions fallback to rules: ${failure}${status === undefined ? "" : ` (${status})`}`);
      const started = Date.now();
      signals = classifyAtcByRules(check.request.turns, resolved.scenario, {
        dbScenario: resolved.dbScenario,
        dbPersona: resolved.dbPersona,
      });
      latencyMs = Math.max(1, Date.now() - started);
      model = "rules-engine-atc-v1";
      source = "rules";
    }
  }

  const { primary, secondary } = selectAtcCards(signals);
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
    latencyMs,
    model,
    source,
    aiStatus,
    ...(aiNotice ? { aiNotice } : {}),
    context: resolved.summary,
  };
  return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
}
