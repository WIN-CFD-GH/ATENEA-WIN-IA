import { resolveComercialCoachContext } from "@/lib/coach/context-resolver";
import { lineConfigured, lineModel, streamAdaptedLine } from "@/lib/coach/line";
import { PLAYBOOK_BY_ID } from "@/lib/coach/playbook";
import { isOpenAiRateLimited, recordOpenAiRateLimit } from "@/lib/coach/rules-engine";
import { CoachError } from "@/lib/coach/server";
import { COACH_LIMITS, type CoachErrorBody, type CoachErrorCode } from "@/lib/coach/types";
import { checkCoachLineRequest } from "@/lib/coach/validate";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const MAX_BODY_CHARS = COACH_LIMITS.maxChars * 2 + 8_000;

function errorResponse(status: number, error: CoachErrorCode | "exam_mode_restricted", message: string): Response {
  return Response.json({ error: error as CoachErrorCode, message } satisfies CoachErrorBody, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/coach/line `{ personaId, cardId, turns, scenarioId?, academy?, mode? }` → `text/plain` stream.
 * En Modo Examen devuelve 403. Si OpenAI está limitado (HTTP 429) o sin configurar, responde 204
 * para que el cliente conserve la frase oficial del playbook sin errores 503.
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
  const check = checkCoachLineRequest(body);
  if (!check.ok) return errorResponse(400, "invalid_request", check.message);

  if (check.request.mode === "exam") {
    return errorResponse(403, "exam_mode_restricted", "El coaching está deshabilitado durante el Modo Examen.");
  }

  const { personaId, cardId, turns, scenarioId, academy } = check.request;
  const resolved = await resolveComercialCoachContext({ personaId, scenarioId, academy });
  if (!resolved.ok) {
    return errorResponse(400, "invalid_request", resolved.message);
  }
  const card = Object.hasOwn(PLAYBOOK_BY_ID, cardId) ? PLAYBOOK_BY_ID[cardId] : undefined;
  if (card === undefined) return errorResponse(400, "invalid_request", "La tarjeta indicada no existe.");

  if (!lineConfigured() || isOpenAiRateLimited()) {
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const stream = await streamAdaptedLine({ card, persona: resolved.persona, turns }, request.signal);
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Coach-Line-Model": lineModel(),
      },
    });
  } catch (error) {
    const failure = error instanceof CoachError ? error.failure : "unexpected";
    const status = error instanceof CoachError ? error.status : undefined;
    if (status === 429) recordOpenAiRateLimit();
    console.error(`[coach/line] rewrite skipped: ${failure}${status === undefined ? "" : ` (${status})`}`);
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }
}
