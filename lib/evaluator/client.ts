import type { EvaluationErrorBody, EvaluationRequest, TranscriptEvaluation } from "./types";

/**
 * Browser-side call to `POST /api/evaluate`. Never throws: callers get either
 * the evaluation or a reason they can turn into a fallback or a message.
 */

export type EvaluationFailureReason = "unavailable" | "upstream" | "invalid" | "network" | "aborted";

export type EvaluationResponse =
  | { ok: true; evaluation: TranscriptEvaluation }
  | { ok: false; reason: EvaluationFailureReason; message: string };

const FAILURE_COPY: Record<Exclude<EvaluationFailureReason, "aborted">, string> = {
  unavailable: "El evaluador IA no está configurado en este entorno.",
  upstream: "El evaluador IA no respondió. Intenta de nuevo en unos segundos.",
  invalid: "La transcripción no es válida para evaluar.",
  network: "No hay conexión con el servidor de la demo.",
};

export async function requestEvaluation(request: EvaluationRequest, signal?: AbortSignal): Promise<EvaluationResponse> {
  let response: Response;
  try {
    response = await fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      cache: "no-store",
      signal,
    });
  } catch {
    if (signal?.aborted) return { ok: false, reason: "aborted", message: "" };
    return { ok: false, reason: "network", message: FAILURE_COPY.network };
  }
  const body = (await response.json().catch(() => null)) as TranscriptEvaluation | EvaluationErrorBody | null;
  if (response.ok && body !== null && "criteria" in body) return { ok: true, evaluation: body };
  const message = body !== null && "message" in body ? body.message : undefined;
  if (response.status === 503) return { ok: false, reason: "unavailable", message: message ?? FAILURE_COPY.unavailable };
  if (response.status === 400) return { ok: false, reason: "invalid", message: message ?? FAILURE_COPY.invalid };
  return { ok: false, reason: "upstream", message: message ?? FAILURE_COPY.upstream };
}
