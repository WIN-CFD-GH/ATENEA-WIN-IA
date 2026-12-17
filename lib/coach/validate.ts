import { COACH_LIMITS, type CoachMode, type CoachRequest, type CoachTurn } from "./types";

/** Hand-written runtime guard for `POST /api/coach`. Persona ids are checked against the allowlist by the route. */

export type CoachRequestCheck = { ok: true; request: CoachRequest } | { ok: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (trimmed === "" || trimmed.length > maxLen) return undefined;
  return trimmed;
}

function optionalMode(value: unknown): CoachMode | undefined {
  return value === "exam" || value === "training" ? value : undefined;
}

export function checkCoachRequest(body: unknown): CoachRequestCheck {
  if (!isRecord(body)) return { ok: false, message: "Se esperaba un objeto JSON con «personaId» y «turns»." };
  const { personaId, turns, scenarioId, academy, mode } = body;
  if (typeof personaId !== "string" || personaId === "" || personaId.length > COACH_LIMITS.maxPersonaIdChars) {
    return { ok: false, message: "«personaId» debe ser un identificador de persona." };
  }
  if (!Array.isArray(turns) || turns.length === 0) return { ok: false, message: "«turns» debe ser una lista con al menos un turno." };
  if (turns.length > COACH_LIMITS.maxTurns) {
    return { ok: false, message: `Se aceptan como máximo ${COACH_LIMITS.maxTurns} turnos.` };
  }

  const clean: CoachTurn[] = [];
  let chars = 0;
  for (const turn of turns) {
    if (!isRecord(turn) || (turn.role !== "advisor" && turn.role !== "customer") || typeof turn.text !== "string") {
      return { ok: false, message: "Cada turno debe tener «role» (advisor | customer) y «text»." };
    }
    const text = turn.text.trim();
    if (text === "") continue;
    if (text.length > COACH_LIMITS.maxTurnChars) {
      return { ok: false, message: `Un turno supera los ${COACH_LIMITS.maxTurnChars} caracteres.` };
    }
    chars += text.length;
    clean.push({ role: turn.role, text });
  }
  if (clean.length === 0) return { ok: false, message: "Se necesita al menos un turno con texto." };
  if (chars > COACH_LIMITS.maxChars) {
    return { ok: false, message: `La transcripción supera los ${COACH_LIMITS.maxChars} caracteres.` };
  }
  return {
    ok: true,
    request: {
      personaId,
      turns: clean,
      scenarioId: optionalString(scenarioId, COACH_LIMITS.maxPersonaIdChars),
      academy: optionalString(academy, 48),
      mode: optionalMode(mode),
    },
  };
}

export type CoachLineRequestCheck = { ok: true; request: CoachRequest & { cardId: string } } | { ok: false; message: string };

/** `POST /api/coach/line`: the coach request plus the playbook card to adapt (checked against the playbook by the route). */
export function checkCoachLineRequest(body: unknown): CoachLineRequestCheck {
  const check = checkCoachRequest(body);
  if (!check.ok) return check;
  const cardId = (body as Record<string, unknown>).cardId;
  if (typeof cardId !== "string" || cardId === "" || cardId.length > COACH_LIMITS.maxPersonaIdChars) {
    return { ok: false, message: "«cardId» debe ser el identificador de una tarjeta del playbook." };
  }
  return { ok: true, request: { ...check.request, cardId } };
}
