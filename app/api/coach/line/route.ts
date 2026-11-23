import { lineConfigured, lineModel, streamAdaptedLine } from "@/lib/coach/line";
import { PLAYBOOK_BY_ID } from "@/lib/coach/playbook";
import { CoachError, personaContext } from "@/lib/coach/server";
import { COACH_LIMITS, type CoachErrorBody, type CoachErrorCode } from "@/lib/coach/types";
import { checkCoachLineRequest } from "@/lib/coach/validate";
import { PERSONA_BY_ID } from "@/lib/mock/trainer";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const MAX_BODY_CHARS = COACH_LIMITS.maxChars * 2 + 8_000;

function errorResponse(status: number, error: CoachErrorCode, message: string): Response {
  return Response.json({ error, message } satisfies CoachErrorBody, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * POST /api/coach/line `{ personaId, cardId, turns }` → `text/plain` stream:
 * the playbook card's suggested line rewritten with the prospect's own words.
 * Card and persona are looked up here by id (public persona fields only).
 * 400 invalid input or unknown ids · 503 not configured · 502 upstream failure or timeout.
 * A failure after the first byte errors the stream; the client keeps the playbook line.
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

  const { personaId, cardId, turns } = check.request;
  const persona = Object.hasOwn(PERSONA_BY_ID, personaId) ? PERSONA_BY_ID[personaId] : undefined;
  if (persona === undefined) return errorResponse(400, "invalid_request", "La persona indicada no existe.");
  const card = Object.hasOwn(PLAYBOOK_BY_ID, cardId) ? PLAYBOOK_BY_ID[cardId] : undefined;
  if (card === undefined) return errorResponse(400, "invalid_request", "La tarjeta indicada no existe.");

  if (!lineConfigured()) return errorResponse(503, "coach_unavailable", "La frase adaptada no está configurada en este entorno.");

  try {
    const stream = await streamAdaptedLine({ card, persona: personaContext(persona), turns }, request.signal);
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Coach-Line-Model": lineModel(),
      },
    });
  } catch (error) {
    if (error instanceof CoachError && error.failure === "unavailable") {
      return errorResponse(503, "coach_unavailable", "La frase adaptada no está configurada en este entorno.");
    }
    const failure = error instanceof CoachError ? error.failure : "unexpected";
    const status = error instanceof CoachError ? error.status : undefined;
    // Status and failure kind only: never the key, the transcript or an upstream body.
    console.error(`[coach/line] rewrite failed: ${failure}${status === undefined ? "" : ` (${status})`}`);
    return errorResponse(502, "coach_upstream", "No se pudo adaptar la frase.");
  }
}
