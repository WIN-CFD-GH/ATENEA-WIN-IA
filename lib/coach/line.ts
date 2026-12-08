import "server-only";

import type { Plan } from "@/lib/domain/catalog";
import { PLANS } from "@/lib/mock/catalog";
import { openRouterReferer } from "@/lib/openrouter";

import { CoachError, type CoachPersonaContext } from "./server";
import type { CoachCard, CoachTurn } from "./types";

/**
 * Adaptive suggested line (progressive enhancement over the playbook card):
 * a fast, non-reasoning LLM on OpenRouter rewrites the chosen card's line
 * with the prospect's own words, streamed as plain text. The card itself is
 * still selected by Decisions; this only rephrases it within strict rules.
 *
 * Server-only: `OPENROUTER_API_KEY` never reaches the browser and is never
 * logged. Only the persona's public fields and the demo catalog are sent.
 */

/**
 * Default model; override with `COACH_LINE_MODEL`. Picked by measured time to
 * first token against `google/gemini-3.5-flash-lite` (see README).
 */
export const DEFAULT_LINE_MODEL = "openai/gpt-5.4-nano";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
/** Whole upstream budget, first token to last: a line that arrives later is no longer useful. */
const DEADLINE_MS = 3_000;
const MAX_OUTPUT_TOKENS = 80;
const TEMPERATURE = 0.5;
/** Turns the rewrite sees; it only needs what the customer just said. */
const CONTEXT_TURNS = 6;

export function lineModel(): string {
  const override = process.env.COACH_LINE_MODEL?.trim();
  return override === undefined || override === "" ? DEFAULT_LINE_MODEL : override;
}

/** No reasoning: OpenAI models accept `none`; Gemini's lowest setting is `minimal`. */
export function lineReasoningEffort(model: string): string {
  return model.startsWith("openai/") ? "none" : "minimal";
}

export function lineConfigured(): boolean {
  return (process.env.OPENROUTER_API_KEY?.trim() ?? "") !== "";
}

function planFact(plan: Plan): string {
  return `- ${plan.name}: ${plan.mbps} Mbps, S/ ${plan.promoPrice} al mes los primeros ${plan.promoMonths} meses y luego S/ ${plan.price}; ${plan.extras}.`;
}

export function lineSystemPrompt(): string {
  return [
    "Eres coach de ventas de WIN Internet (fibra óptica hasta el hogar, Perú) durante una llamada de práctica.",
    "Reescribe la frase sugerida de la tarjeta para que el asesor la diga en su siguiente turno.",
    "Reglas:",
    "- Una sola intervención del asesor, máximo 25 palabras, español peruano neutro y natural, trato de usted.",
    "- Sigue la indicación de la tarjeta y termina como ella: con una pregunta o con un paso concreto.",
    "- Retoma de forma explícita lo que el cliente dijo en su último turno, parafraseado con naturalidad y sin citarlo entre comillas; no repitas la frase base sin adaptarla.",
    "- Solo puedes mencionar planes, velocidades o precios del catálogo de la demo, tal como aparecen; si no hacen falta, no menciones ninguno.",
    "- No prometas nada que no esté en el catálogo: ni instalación gratis, ni descuentos, ni cobertura, ni plazos.",
    "- No hables mal de otros operadores.",
    "- Si la frase base contiene [tu nombre], mantenlo tal cual.",
    "- Responde solo con la frase: sin comillas, sin etiquetas, sin explicación.",
  ].join("\n");
}

export function lineUserPrompt(card: CoachCard, persona: CoachPersonaContext, turns: readonly CoachTurn[]): string {
  return [
    `Tarjeta: ${card.title}`,
    `Indicación: ${card.tip}`,
    `Frase base: ${card.suggestedLine}`,
    "",
    `Cliente (perfil público): ${persona.name}, ${persona.archetype}. Actitud: ${persona.attitude} Contexto: ${persona.publicContext}`,
    "",
    "Catálogo de la demo (precios simulados):",
    ...PLANS.map(planFact),
    "",
    "Últimos turnos (del más antiguo al más reciente):",
    ...turns.slice(-CONTEXT_TURNS).map((turn) => `${turn.role === "advisor" ? "Asesor" : "Cliente"}: ${turn.text}`),
    "",
    "Frase adaptada:",
  ].join("\n");
}

type StreamChunk = {
  choices?: { delta?: { content?: unknown }; finish_reason?: unknown }[];
  error?: unknown;
};

const LEADING_NOISE = /^[\s"“”«»'‘’]+/;

/**
 * Opens the upstream stream and returns a plain-text `ReadableStream` of the
 * line. Throws `CoachError` before streaming starts (missing key, upstream
 * status, timeout); a failure mid-stream errors the stream so the client
 * keeps the playbook line instead of a truncated rewrite.
 */
export async function streamAdaptedLine(
  { card, persona, turns }: { card: CoachCard; persona: CoachPersonaContext; turns: readonly CoachTurn[] },
  clientSignal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (apiKey === undefined || apiKey === "") throw new CoachError("unavailable", "OPENROUTER_API_KEY is not configured");
  const model = lineModel();
  const signal = AbortSignal.any([clientSignal, AbortSignal.timeout(DEADLINE_MS)]);

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      signal,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": openRouterReferer(),
        "X-Title": "GW-G4 Demo",
      },
      body: JSON.stringify({
        model,
        stream: true,
        temperature: TEMPERATURE,
        max_tokens: MAX_OUTPUT_TOKENS,
        messages: [
          { role: "system", content: lineSystemPrompt() },
          { role: "user", content: lineUserPrompt(card, persona, turns) },
        ],
        reasoning: { effort: lineReasoningEffort(model), exclude: true },
      }),
    });
  } catch {
    if (signal.aborted) throw new CoachError("timeout", "Line rewrite timed out or was aborted");
    throw new CoachError("upstream", "Network error reaching OpenRouter");
  }
  if (!response.ok || response.body === null) {
    // The upstream body is discarded on purpose: only the status travels on.
    await response.body?.cancel().catch(() => undefined);
    throw new CoachError("upstream", `OpenRouter responded ${response.status}`, response.status);
  }

  const upstream = response.body.pipeThrough(new TextDecoderStream()).getReader();
  const encoder = new TextEncoder();
  let buffer = "";
  let started = false;

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        for (;;) {
          const { value, done } = await upstream.read();
          if (done) {
            controller.close();
            return;
          }
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          let emitted = false;
          for (const raw of lines) {
            const line = raw.trim();
            if (!line.startsWith("data:")) continue; // SSE comments such as ": OPENROUTER PROCESSING"
            const data = line.slice(5).trim();
            if (data === "[DONE]") {
              controller.close();
              await upstream.cancel().catch(() => undefined);
              return;
            }
            const chunk = JSON.parse(data) as StreamChunk;
            if (chunk.error !== undefined) throw new CoachError("upstream", "OpenRouter stream error");
            const choice = chunk.choices?.[0];
            // Cut off by the token cap: a truncated line is worse than the playbook one.
            if (choice?.finish_reason === "length") throw new CoachError("invalid_response", "Line truncated");
            let text = typeof choice?.delta?.content === "string" ? choice.delta.content : "";
            if (!started) {
              text = text.replace(LEADING_NOISE, "");
              if (text === "") continue;
              started = true;
            }
            controller.enqueue(encoder.encode(text));
            emitted = true;
          }
          if (emitted) return;
        }
      } catch (error) {
        await upstream.cancel().catch(() => undefined);
        controller.error(error instanceof CoachError ? error : new CoachError("upstream", "Line stream failed"));
      }
    },
    async cancel() {
      await upstream.cancel().catch(() => undefined);
    },
  });
}
