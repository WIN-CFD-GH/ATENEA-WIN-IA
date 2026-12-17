import { COACH_LIMITS, type CoachErrorBody, type CoachMode, type CoachResponse, type CoachTurn } from "./types";

/**
 * Browser-side call to `POST /api/coach`. Never throws: callers get the tip or
 * a reason, so a failure can only ever turn into a quiet "no disponible".
 */

export type CoachFailureReason = "unavailable" | "upstream" | "invalid" | "network" | "aborted";

export type CoachResult = { ok: true; tip: CoachResponse; roundTripMs: number } | { ok: false; reason: CoachFailureReason };

/** The most recent turns that fit the route's limits (turn count, per-turn and total characters). */
export function fitCoachTurns(turns: readonly CoachTurn[]): CoachTurn[] {
  const fitted: CoachTurn[] = [];
  let chars = 0;
  for (let index = turns.length - 1; index >= 0 && fitted.length < COACH_LIMITS.maxTurns; index -= 1) {
    const turn = turns[index]!;
    const text = turn.text.trim().slice(0, COACH_LIMITS.maxTurnChars);
    if (text === "") continue;
    if (chars + text.length > COACH_LIMITS.maxChars) break;
    chars += text.length;
    fitted.unshift({ role: turn.role, text });
  }
  return fitted;
}

export async function requestCoachTip(
  personaId: string,
  turns: readonly CoachTurn[],
  signal?: AbortSignal,
  options?: { scenarioId?: string; academy?: string; mode?: CoachMode },
): Promise<CoachResult> {
  if (options?.mode === "exam") return { ok: false, reason: "invalid" };
  const fitted = fitCoachTurns(turns);
  if (fitted.length === 0) return { ok: false, reason: "invalid" };
  const started = performance.now();
  let response: Response;
  try {
    response = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        personaId,
        turns: fitted,
        ...(options?.scenarioId ? { scenarioId: options.scenarioId } : {}),
        ...(options?.academy ? { academy: options.academy } : {}),
        ...(options?.mode ? { mode: options.mode } : {}),
      }),
      cache: "no-store",
      signal,
    });
  } catch {
    return { ok: false, reason: signal?.aborted ? "aborted" : "network" };
  }
  const body = (await response.json().catch(() => null)) as
    | CoachResponse
    | CoachErrorBody
    | { configured?: boolean; reason?: string; message?: string }
    | null;
  if (signal?.aborted) return { ok: false, reason: "aborted" };
  if (body !== null && "configured" in body && body.configured === false) {
    return { ok: false, reason: "unavailable" };
  }
  if (response.ok && body !== null && "primary" in body) {
    return { ok: true, tip: body, roundTripMs: Math.round(performance.now() - started) };
  }
  if (response.status === 503) return { ok: false, reason: "unavailable" };
  if (response.status === 400) return { ok: false, reason: "invalid" };
  return { ok: false, reason: "upstream" };
}
